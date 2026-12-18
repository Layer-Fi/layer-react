import { useEffect, useMemo } from 'react'
import { revalidateLogic, useStore } from '@tanstack/react-form'
import { useTranslation } from 'react-i18next'

import { type AskFormPage } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { type UnifiedAskFormSubmissionResult } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/unifiedAskFormSubmissionResult'
import { type UnifiedAskFormTask } from '@schemas/features/bookkeeping/businessTasks/unifiedAskFormTask'
import { useLayerContext } from '@providers/global/LayerContext/LayerContext'
import { usePostUnifiedAskFormResponse } from '@api/businesses/[business-id]/unified-tasks/[task-id]/response/post'
import { useAppForm } from '@blocks/Form/useForm'
import { useTaskAlreadyAnsweredError } from '@features/bookkeeping/UnifiedAskForm/useTaskAlreadyAnsweredError'
import { toAnswers } from '@features/bookkeeping/UnifiedAskForm/utils/answers'
import { syncSheetRows, toFormValues, type UnifiedAskFormValues } from '@features/bookkeeping/UnifiedAskForm/utils/formValues'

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
  const { handleTaskAlreadyAnsweredError } = useTaskAlreadyAnsweredError()

  const { pages } = task.form
  const transactionIds = useMemo(() => task.transactions.map(({ id }) => id), [task.transactions])

  const savedAnswers = useMemo(() => ({ ...task.answers, ...task.draft?.answers }), [task.answers, task.draft])

  const defaultValues = useMemo<UnifiedAskFormValues>(
    () => toFormValues(pages, savedAnswers, transactionIds),
    [pages, savedAnswers, transactionIds],
  )

  const form = useAppForm<UnifiedAskFormValues, UnifiedAskFormSubmitMeta>({
    defaultValues,
    onSubmitMeta: NO_SUBMIT_PATH,
    validationLogic: revalidateLogic(),
    onSubmit: async ({ value, meta: { pagesOnPath, onSubmitted } }) => {
      try {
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

        addToast({
          content: t('bookkeeping:UnifiedAskForm.useUnifiedAskForm.error.submit_answer', 'We couldn’t save that answer. Please try again.'),
          type: 'error',
        })
      }
    },
  })

  const isSubmitting = useStore(form.store, state => state.isSubmitting)

  // A refetch that links or unlinks transactions changes which sheet rows the API requires.
  useEffect(() => {
    const synced = syncSheetRows(pages, form.state.values, savedAnswers, transactionIds)
    if (synced) form.setFieldValue('pages', synced.pages, { dontUpdateMeta: true })
  }, [form, pages, savedAnswers, transactionIds])

  return useMemo(() => ({ form, isSubmitting }), [form, isSubmitting])
}

export type UnifiedAskFormApi = ReturnType<typeof useUnifiedAskForm>['form']
