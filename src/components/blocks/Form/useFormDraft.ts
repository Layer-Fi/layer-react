import { useCallback, useEffect, useMemo } from 'react'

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

/** Sends one item at a time; while one is in flight only the newest waiting item is kept. */
const createLatestWinsQueue = <T>(send: (item: T) => Promise<unknown>) => {
  let pending: T | null = null
  let isDraining = false

  const drain = async () => {
    isDraining = true

    while (pending !== null) {
      const item = pending
      pending = null

      try {
        await send(item)
      }
      catch {
        // Best effort; the next push sends again.
      }
    }

    isDraining = false
  }

  return {
    push: (item: T) => {
      pending = item
      if (!isDraining) void drain()
    },
    clear: () => {
      pending = null
    },
  }
}

/** Touch, blur and validation also update the store; only a new values object counts as a change. */
const subscribeToValues = <TValues>(store: DraftableFormStore<TValues>, listener: (values: TValues) => void) => {
  let lastValues = store.state.values

  const subscription = store.subscribe(() => {
    const { values } = store.state
    if (values === lastValues) return

    lastValues = values
    listener(values)
  })

  return () => subscription.unsubscribe()
}

/**
 * Saves a form's values whenever one changes: debounced, one request at a time with the newest
 * draft winning, and dropped once a submit starts. A host about to leave the form calls `flush`,
 * which sends a pending draft right away instead of after the debounce.
 */
export const useFormDraft = <TValues, TDraft>({ form, isEnabled, toDraft, save }: UseFormDraftProps<TValues, TDraft>) => {
  const optionsRef = useLatestRef({ isEnabled, toDraft, save })
  const queue = useMemo(() => createLatestWinsQueue<TDraft>(draft => optionsRef.current.save(draft)), [optionsRef])

  const scheduleSave = useDebounce((values: TValues) => {
    const { isEnabled: isSavingEnabled, toDraft: valuesToDraft } = optionsRef.current
    if (!isSavingEnabled || form.store.state.isSubmitting) return

    const draft = valuesToDraft(values)
    if (draft === null) queue.clear()
    else queue.push(draft)
  })

  useEffect(() => subscribeToValues(form.store, scheduleSave), [form, scheduleSave])

  // A save that was never flushed stays unsent; one already queued still goes out.
  useEffect(() => () => scheduleSave.cancel(), [scheduleSave])

  const flush = useCallback(() => {
    scheduleSave.flush()
  }, [scheduleSave])

  return useMemo(() => ({ flush }), [flush])
}
