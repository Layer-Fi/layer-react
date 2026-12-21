import { useCallback, useEffect, useMemo, useRef } from 'react'

import { useDebounce } from '@hooks/utils/debouncing/useDebounce'
import { useLatestRef } from '@hooks/utils/react/useLatestRef'

type DraftableFormStore<TValues> = {
  state: { values: TValues, isDirty: boolean, isSubmitting: boolean }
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

/** Calls `listener` when `select` picks a new value out of the store; other store updates are ignored. */
const subscribeTo = <TState, TSelected>(
  store: { state: TState, subscribe: (listener: () => void) => { unsubscribe: () => void } },
  select: (state: TState) => TSelected,
  listener: (selected: TSelected) => void,
) => {
  let last = select(store.state)

  const subscription = store.subscribe(() => {
    const next = select(store.state)
    if (next === last) return

    last = next
    listener(next)
  })

  return () => subscription.unsubscribe()
}

/**
 * Saves the form's values as the customer edits them: debounced, one request at a time with the
 * newest draft winning, never while a submit runs, and never for values the customer did not change
 * (a reset or a refetch of an untouched form). A host whose draft also holds state outside the values
 * calls `schedule` when that state changes, which counts as a change even when no value did. A host
 * about to leave the form calls `flush`, which sends a
 * pending draft right away instead of after the debounce.
 */
export const useFormDraft = <TValues, TDraft>({ form, isEnabled, toDraft, save }: UseFormDraftProps<TValues, TDraft>) => {
  const optionsRef = useLatestRef({ isEnabled, toDraft, save })
  const queue = useMemo(() => createLatestWinsQueue<TDraft>(draft => optionsRef.current.save(draft)), [optionsRef])

  const hasScheduledChangeRef = useRef(false)

  const scheduleSave = useDebounce((values: TValues) => {
    const { isEnabled: isSavingEnabled, toDraft: valuesToDraft } = optionsRef.current
    const { isDirty, isSubmitting } = form.store.state
    const hasChange = isDirty || hasScheduledChangeRef.current
    hasScheduledChangeRef.current = false
    if (!isSavingEnabled || !hasChange || isSubmitting) return

    const draft = valuesToDraft(values)
    if (draft === null) queue.clear()
    else queue.push(draft)
  })

  // Touch, blur and validation also update the store; only a new values object is a change.
  useEffect(() => subscribeTo(form.store, state => state.values, scheduleSave), [form, scheduleSave])

  // A save that was never flushed stays unsent; one already queued still goes out.
  useEffect(() => () => scheduleSave.cancel(), [scheduleSave])

  const schedule = useCallback(() => {
    hasScheduledChangeRef.current = true
    scheduleSave(form.store.state.values)
  }, [form, scheduleSave])

  const flush = useCallback(() => {
    scheduleSave.flush()
  }, [scheduleSave])

  return useMemo(() => ({ schedule, flush }), [schedule, flush])
}
