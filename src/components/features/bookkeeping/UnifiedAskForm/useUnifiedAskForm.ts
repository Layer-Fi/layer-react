import { useEffect, useMemo } from 'react'
import { revalidateLogic, useStore } from '@tanstack/react-form'
import { useTranslation } from 'react-i18next'

import { BusinessTaskStatus } from '@schemas/features/bookkeeping/businessTasks/baseBusinessTask'
import { type AskFormPage } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { type UnifiedAskFormSubmissionResult } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/unifiedAskFormSubmissionResult'
import { type UnifiedAskFormTask } from '@schemas/features/bookkeeping/businessTasks/unifiedAskFormTask'
import { useLayerContext } from '@providers/global/LayerContext/LayerContext'
import { usePutUnifiedAskFormDraft } from '@api/businesses/[business-id]/unified-tasks/[task-id]/draft/put'
import { usePostUnifiedAskFormResponse } from '@api/businesses/[business-id]/unified-tasks/[task-id]/response/post'
import { useAppForm } from '@blocks/Form/useForm'
import { useFormDraft } from '@blocks/Form/useFormDraft'
import { useTaskAlreadyAnsweredError } from '@features/bookkeeping/UnifiedAskForm/useTaskAlreadyAnsweredError'
import { toAnswers } from '@features/bookkeeping/UnifiedAskForm/utils/answers'
import { toDraftAnswers } from '@features/bookkeeping/UnifiedAskForm/utils/drafts'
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
  const { trigger: saveDraft } = usePutUnifiedAskFormDraft()
  const { handleTaskAlreadyAnsweredError } = useTaskAlreadyAnsweredError()

  const { pages } = task.form
  const transactionIds = useMemo(() => task.transactions.map(({ id }) => id), [task.transactions])

  const defaultValues = useMemo<UnifiedAskFormValues>(
    () => toFormValues(pages, task.answers ?? {}, transactionIds),
    [pages, task.answers, transactionIds],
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

  // The draft names its task so one still queued when the takeover moves on cannot land on the next task.
  const { flush: flushDraft } = useFormDraft({
    form,
    isEnabled: task.status === BusinessTaskStatus.Todo,
    toDraft: (values) => {
      const answers = toDraftAnswers(pages, values, transactionIds)
      return answers && { taskId: task.id, answers }
    },
    save: saveDraft,
  })

  const isSubmitting = useStore(form.store, state => state.isSubmitting)

  // A refetch that links or unlinks transactions changes which sheet rows the API requires.
  useEffect(() => {
    const synced = syncSheetRows(pages, form.state.values, task.answers ?? {}, transactionIds)
    if (synced) form.setFieldValue('pages', synced.pages, { dontUpdateMeta: true })
  }, [form, pages, task.answers, transactionIds])

  return useMemo(() => ({ form, isSubmitting, flushDraft }), [form, isSubmitting, flushDraft])
}

export type UnifiedAskFormApi = ReturnType<typeof useUnifiedAskForm>['form']
