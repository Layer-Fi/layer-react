import { useCallback, useEffect, useMemo, useRef } from 'react'
import { isEqual } from 'lodash-es'

import { useDebounce } from '@hooks/utils/debouncing/useDebounce'
import { useLatestRef } from '@hooks/utils/react/useLatestRef'

type DraftableFormStore<TValues> = {
  state: { values: TValues, isSubmitting: boolean }
  subscribe: (listener: () => void) => { unsubscribe: () => void }
}

type UseFormDraftProps<TValues, TDraft> = {
  form: { store: DraftableFormStore<TValues> }
  isEnabled: boolean
  /** The part of the values worth keeping, or `null` while there is nothing to keep yet. */
  toDraft: (values: TValues) => TDraft | null
  save: (draft: TDraft) => Promise<unknown>
}

/**
 * Saves a form's values as they change: debounced, only when the draft differs from the one last
 * sent, one request at a time with the newest draft winning, and dropped once a submit starts.
 * The draft the form opened with counts as already sent. `flush` saves a pending draft right away
 * and resolves once every queued save has settled, for a host about to leave the form.
 */
export const useFormDraft = <TValues, TDraft>({ form, isEnabled, toDraft, save }: UseFormDraftProps<TValues, TDraft>) => {
  const isEnabledRef = useLatestRef(isEnabled)
  const toDraftRef = useLatestRef(toDraft)
  const saveRef = useLatestRef(save)

  const lastSent = useRef<TDraft | null>(toDraft(form.store.state.values))
  const pending = useRef<TDraft | null>(null)
  const inFlight = useRef<Promise<void> | null>(null)

  const sendPending = useCallback(function send(): Promise<void> {
    const draft = pending.current
    if (draft === null) return Promise.resolve()

    const previous = lastSent.current
    pending.current = null
    lastSent.current = draft

    const write = saveRef.current(draft)
      .catch(() => {
        lastSent.current = previous
      })
      .then(() => {
        inFlight.current = null
        return send()
      })
    inFlight.current = write

    return write
  }, [saveRef])

  const scheduleSave = useDebounce((values: TValues) => {
    if (!isEnabledRef.current) return

    const draft = toDraftRef.current(values)
    if (draft === null || isEqual(draft, lastSent.current)) {
      pending.current = null
      return
    }

    pending.current = draft
    if (!inFlight.current) void sendPending()
  })

  useEffect(() => {
    const subscription = form.store.subscribe(() => {
      const { values, isSubmitting } = form.store.state

      if (isSubmitting) {
        scheduleSave.cancel()
        pending.current = null
        return
      }

      scheduleSave(values)
    })

    return () => subscription.unsubscribe()
  }, [form, scheduleSave])

  // A save started after unmount would run against SWR state the provider may already have torn down.
  useEffect(() => () => {
    scheduleSave.cancel()
    pending.current = null
  }, [scheduleSave])

  const flush = useCallback(() => {
    scheduleSave.flush()
    return inFlight.current ?? Promise.resolve()
  }, [scheduleSave])

  return useMemo(() => ({ flush }), [flush])
}
