import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useAppForm } from '@blocks/Form/useForm'
import { useFormDraft } from '@blocks/Form/useFormDraft'

type Values = { name: string, note: string }
type Draft = { name: string }

const toDraft = ({ name }: Values): Draft | null => (name.trim() ? { name } : null)

const keepSubmitting = () => new Promise<void>(() => {})

const useDraftedForm = ({ save, isEnabled = true }: { save: (draft: Draft) => Promise<unknown>, isEnabled?: boolean }) => {
  const form = useAppForm<Values>({
    defaultValues: { name: 'Ada', note: '' },
    onSubmit: keepSubmitting,
  })
  const { schedule, flush } = useFormDraft({ form, isEnabled, toDraft, save })

  return { form, schedule, flush }
}

const renderDraftedForm = (options: Parameters<typeof useDraftedForm>[0]) => renderHook(() => useDraftedForm(options))

const settle = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

const deferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((r) => {
    resolve = r
  })
  return { promise, resolve }
}

describe('useFormDraft', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('sends one draft for a burst of changes, and none until something changes', async () => {
    const save = vi.fn(() => Promise.resolve())
    const { result } = renderDraftedForm({ save })

    await settle(1000)
    expect(save).not.toHaveBeenCalled()

    act(() => {
      result.current.form.setFieldValue('name', 'Ad')
      result.current.form.setFieldValue('name', 'Ada L')
    })
    await settle(1000)
    expect(save).toHaveBeenCalledTimes(1)
    expect(save).toHaveBeenCalledWith({ name: 'Ada L' })

    act(() => result.current.form.setFieldMeta('name', meta => ({ ...meta, isTouched: true, isBlurred: true })))
    await settle(1000)
    expect(save).toHaveBeenCalledTimes(1)
  })

  it('sends a draft when scheduled for state outside the values, but only once the customer changed something', async () => {
    const save = vi.fn(() => Promise.resolve())
    const { result } = renderDraftedForm({ save })

    act(() => result.current.schedule())
    await settle(1000)
    expect(save).not.toHaveBeenCalled()

    act(() => result.current.form.setFieldValue('name', 'Ada L'))
    await settle(1000)
    act(() => result.current.schedule())
    await settle(1000)
    expect(save).toHaveBeenCalledTimes(2)
    expect(save).toHaveBeenLastCalledWith({ name: 'Ada L' })
  })

  it('sends the newest draft after the one in flight returns and skips the ones in between', async () => {
    const first = deferred<void>()
    const save = vi.fn<(draft: Draft) => Promise<void>>().mockReturnValueOnce(first.promise).mockResolvedValue(undefined)
    const { result } = renderDraftedForm({ save })

    act(() => result.current.form.setFieldValue('name', 'Ada L'))
    await settle(1000)
    expect(save).toHaveBeenCalledTimes(1)

    act(() => result.current.form.setFieldValue('name', 'Ada Lo'))
    await settle(1000)
    act(() => result.current.form.setFieldValue('name', 'Ada Lov'))
    await settle(1000)
    expect(save).toHaveBeenCalledTimes(1)

    await act(async () => {
      first.resolve()
      await first.promise
    })
    expect(save).toHaveBeenCalledTimes(2)
    expect(save).toHaveBeenLastCalledWith({ name: 'Ada Lov' })
  })

  it('drops a pending draft once the form starts submitting', async () => {
    const save = vi.fn(() => Promise.resolve())
    const { result } = renderDraftedForm({ save })

    act(() => result.current.form.setFieldValue('name', 'Ada L'))
    await act(async () => {
      void result.current.form.handleSubmit()
      await Promise.resolve()
    })
    await settle(1000)

    expect(save).not.toHaveBeenCalled()
  })

  it('does not draft a change the submit itself makes, such as a reset', async () => {
    const save = vi.fn(() => Promise.resolve())
    const { result } = renderHook(() => {
      const form = useAppForm<Values>({
        defaultValues: { name: 'Ada', note: '' },
        onSubmit: ({ formApi }) => formApi.reset({ name: 'Ada L', note: '' }),
      })
      useFormDraft({ form, isEnabled: true, toDraft, save })
      return form
    })

    await act(() => result.current.handleSubmit())
    await settle(1000)

    expect(save).not.toHaveBeenCalled()
  })

  it('flushes a pending draft right away, after the one in flight if there is one', async () => {
    const first = deferred<void>()
    const save = vi.fn<(draft: Draft) => Promise<void>>().mockReturnValueOnce(first.promise).mockResolvedValue(undefined)
    const { result } = renderDraftedForm({ save })

    act(() => result.current.form.setFieldValue('name', 'Ada L'))
    act(() => result.current.flush())
    expect(save).toHaveBeenCalledTimes(1)
    expect(save).toHaveBeenCalledWith({ name: 'Ada L' })

    act(() => result.current.form.setFieldValue('name', 'Ada Lov'))
    act(() => result.current.flush())
    expect(save).toHaveBeenCalledTimes(1)

    await act(async () => {
      first.resolve()
      await first.promise
    })
    expect(save).toHaveBeenCalledTimes(2)
    expect(save).toHaveBeenLastCalledWith({ name: 'Ada Lov' })
  })

  it('drops a draft that was never flushed when the form unmounts', () => {
    const save = vi.fn(() => Promise.resolve())
    const { result, unmount } = renderDraftedForm({ save })

    act(() => result.current.form.setFieldValue('name', 'Ada L'))
    unmount()

    expect(save).not.toHaveBeenCalled()
  })

  it('sends again after a failed save once something changes', async () => {
    const save = vi.fn<(draft: Draft) => Promise<void>>().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined)
    const { result } = renderDraftedForm({ save })

    act(() => result.current.form.setFieldValue('name', 'Ada L'))
    await settle(1000)
    act(() => result.current.form.setFieldValue('name', 'Ada Lo'))
    await settle(1000)

    expect(save).toHaveBeenCalledTimes(2)
    expect(save).toHaveBeenLastCalledWith({ name: 'Ada Lo' })
  })

  it('saves nothing while disabled or while there is nothing to keep', async () => {
    const save = vi.fn(() => Promise.resolve())
    const disabled = renderDraftedForm({ save, isEnabled: false })
    act(() => disabled.result.current.form.setFieldValue('name', 'Ada L'))
    await settle(1000)
    expect(save).not.toHaveBeenCalled()

    const enabled = renderDraftedForm({ save })
    act(() => enabled.result.current.form.setFieldValue('name', '   '))
    await settle(1000)
    expect(save).not.toHaveBeenCalled()
  })
})
