import { useCallback, useEffect, useMemo, useRef } from 'react'

import { BusinessTaskStatus } from '@schemas/features/bookkeeping/businessTasks/baseBusinessTask'
import { type UnifiedAskFormTask } from '@schemas/features/bookkeeping/businessTasks/unifiedAskFormTask'
import { usePutUnifiedAskFormDraft } from '@api/businesses/[business-id]/unified-tasks/[task-id]/draft/put'
import { useFormDraft } from '@blocks/Form/useFormDraft'
import { type UnifiedAskFormApi } from '@features/bookkeeping/UnifiedAskForm/useUnifiedAskForm'
import { toTaskDraft } from '@features/bookkeeping/UnifiedAskForm/utils/drafts'

type UseUnifiedAskFormDraftProps = {
  task: UnifiedAskFormTask
  form: UnifiedAskFormApi
  transactionIds: ReadonlyArray<string>
  pageHistory: ReadonlyArray<string>
}

export const useUnifiedAskFormDraft = ({ task, form, transactionIds, pageHistory }: UseUnifiedAskFormDraftProps) => {
  const { trigger: saveDraft } = usePutUnifiedAskFormDraft()

  // The draft names its task so one still queued when the takeover moves on cannot land on the next task.
  const { schedule, flush } = useFormDraft({
    form,
    isEnabled: task.status === BusinessTaskStatus.Todo,
    toDraft: values => toTaskDraft(task.id, task.form.pages, values, transactionIds, pageHistory),
    save: saveDraft,
  })

  // The form opens on a path that is already saved, so only a move to a different one is sent.
  const savedPageHistoryRef = useRef(pageHistory)
  useEffect(() => {
    if (pageHistory.join() === savedPageHistoryRef.current.join()) return

    savedPageHistoryRef.current = pageHistory
    schedule()
  }, [pageHistory, schedule])

  /** For a path the form is reset to rather than moved to, such as the entry page after a submit. */
  const markPathSaved = useCallback((path: ReadonlyArray<string>) => {
    savedPageHistoryRef.current = path
  }, [])

  return useMemo(() => ({ flush, markPathSaved }), [flush, markPathSaved])
}
