import { useCallback, useEffect, useMemo, useRef } from 'react'
import { revalidateLogic, useStore } from '@tanstack/react-form'
import { isEqual } from 'lodash-es'
import { useTranslation } from 'react-i18next'

import { BusinessTaskStatus } from '@schemas/features/bookkeeping/businessTasks/baseBusinessTask'
import { type AskFormPage } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { AskFormNextKind } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormNext'
import { type UnifiedAskFormSubmissionResult } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/unifiedAskFormSubmissionResult'
import { type UnifiedAskFormTask } from '@schemas/features/bookkeeping/businessTasks/unifiedAskFormTask'
import { useLayerContext } from '@providers/global/LayerContext/LayerContext'
import { useDebounce } from '@hooks/utils/debouncing/useDebounce'
import { usePutUnifiedAskFormDraft } from '@api/businesses/[business-id]/unified-tasks/[task-id]/draft/put'
import { usePostUnifiedAskFormResponse } from '@api/businesses/[business-id]/unified-tasks/[task-id]/response/post'
import { useAppForm } from '@blocks/Form/useForm'
import { useTaskAlreadyAnsweredError } from '@features/bookkeeping/UnifiedAskForm/useTaskAlreadyAnsweredError'
import { toAnswers } from '@features/bookkeeping/UnifiedAskForm/utils/answers'
import { isRowComplete } from '@features/bookkeeping/UnifiedAskForm/utils/completion'
import { syncSheetRows, toFormValues, type UnifiedAskFormValues } from '@features/bookkeeping/UnifiedAskForm/utils/formValues'
import { isSheetStep } from '@features/bookkeeping/UnifiedAskForm/utils/steps'

export type UnifiedAskFormSubmitMeta = {
  pagesOnPath: ReadonlyArray<AskFormPage>
  onSubmitted?: () => void
}

const NO_SUBMIT_PATH: UnifiedAskFormSubmitMeta = { pagesOnPath: [] }

type UseUnifiedAskFormProps = {
  task: UnifiedAskFormTask
  onSaved: (saved: UnifiedAskFormSubmissionResult) => void
}

export const useUnifiedAskForm = ({ task, onSaved }: UseUnifiedAskFormProps) => {
  const { t } = useTranslation()
  const { addToast } = useLayerContext()
  const { trigger: submitResponse } = usePostUnifiedAskFormResponse()
  const { trigger: saveDraft } = usePutUnifiedAskFormDraft()
  const { handleTaskAlreadyAnsweredError } = useTaskAlreadyAnsweredError()

  const { entryPageId, pages } = task.form
  const transactionIds = useMemo(() => task.transactions.map(({ id }) => id), [task.transactions])
  const draftPages = useMemo(() => (
    task.status === BusinessTaskStatus.Todo && pages.find(({ id }) => id === entryPageId)?.next.kind !== AskFormNextKind.Server
      ? pages.filter(page => page.steps.some(isSheetStep))
      : []
  ), [entryPageId, pages, task.status])
  const defaultValues = useMemo<UnifiedAskFormValues>(
    () => toFormValues(pages, task.answers ?? {}, transactionIds),
    [pages, task.answers, transactionIds],
  )
  const initialDraft = useMemo(() => toAnswers(draftPages, defaultValues, transactionIds, isRowComplete), [draftPages, defaultValues, transactionIds])
  const savedDraft = useRef(initialDraft)
  const draftWrite = useRef(Promise.resolve(true))

  const writeDraft = useCallback((values: UnifiedAskFormValues) => {
    if (draftPages.length === 0) return Promise.resolve(true)
    const answers = toAnswers(draftPages, values, transactionIds, isRowComplete)

    // Each PUT replaces the whole draft. Wait for the previous write and skip superseded snapshots.
    const write = draftWrite.current.then(async () => {
      if (draftWrite.current === write && !isEqual(answers, savedDraft.current)) {
        await saveDraft({ taskId: task.id, answers })
        savedDraft.current = answers
      }
      return true
    }).catch(() => false)
    draftWrite.current = write
    return write
  }, [draftPages, saveDraft, task.id, transactionIds])
  const saveDraftAnswers = useDebounce(() => {
    if (!form.state.isSubmitting) void writeDraft(form.state.values)
  })

  useEffect(() => () => saveDraftAnswers.cancel(), [saveDraftAnswers])

  const form = useAppForm<UnifiedAskFormValues, UnifiedAskFormSubmitMeta>({
    defaultValues,
    onSubmitMeta: NO_SUBMIT_PATH,
    validationLogic: revalidateLogic(),
    // A field's own debounced listener is dropped when it unmounts, as a row editor does right after a pick.
    listeners: { onChange: saveDraftAnswers },
    onSubmit: async ({ value, meta: { pagesOnPath, onSubmitted } }) => {
      saveDraftAnswers.cancel()
      try {
        await draftWrite.current
        const saved = await submitResponse({
          taskId: task.id,
          answers: toAnswers(pagesOnPath, value, transactionIds),
        })

        form.reset(value)
        onSubmitted?.()
        onSaved(saved)
      }
      catch (error) {
        if (handleTaskAlreadyAnsweredError(error)) return

        void writeDraft(value)
        addToast({
          content: t('bookkeeping:UnifiedAskForm.useUnifiedAskForm.error.submit_answer', 'We couldn’t save that answer. Please try again.'),
          type: 'error',
        })
      }
    },
  })

  const isSubmitting = useStore(form.store, state => state.isSubmitting)
  const flushDraft = useCallback(async () => {
    if (form.state.isSubmitting) return false
    saveDraftAnswers.cancel()
    const saved = await writeDraft(form.state.values)
    if (!saved) {
      addToast({
        content: t('bookkeeping:UnifiedAskForm.useUnifiedAskForm.error.save_draft', 'We couldn’t save your progress. Please try again.'),
        type: 'error',
      })
    }
    return saved
  }, [addToast, form, saveDraftAnswers, t, writeDraft])

  // A refetch that links or unlinks transactions changes which sheet rows the API requires.
  useEffect(() => {
    const synced = syncSheetRows(pages, form.state.values, task.answers ?? {}, transactionIds)
    if (synced) form.setFieldValue('pages', synced.pages, { dontUpdateMeta: true })
  }, [form, pages, task.answers, transactionIds])

  return useMemo(() => ({ form, isSubmitting, flushDraft }), [form, isSubmitting, flushDraft])
}

export type UnifiedAskFormApi = ReturnType<typeof useUnifiedAskForm>['form']
