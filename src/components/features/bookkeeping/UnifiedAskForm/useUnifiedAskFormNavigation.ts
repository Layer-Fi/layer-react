import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { BusinessTaskStatus } from '@schemas/features/bookkeeping/businessTasks/baseBusinessTask'
import { type AskFormPage } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { AskFormNextKind, type AskFormStaticNext } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormNext'
import { type UnifiedAskFormTask } from '@schemas/features/bookkeeping/businessTasks/unifiedAskFormTask'
import { useStepNavigation } from '@hooks/utils/navigation/useStepNavigation'
import { usePutUnifiedAskFormDraft } from '@api/businesses/[business-id]/unified-tasks/[task-id]/draft/put'
import { useFormDraft } from '@blocks/Form/useFormDraft'
import { useNextPageRouting } from '@features/bookkeeping/UnifiedAskForm/useNextPageRouting'
import { type UnifiedAskFormApi } from '@features/bookkeeping/UnifiedAskForm/useUnifiedAskForm'
import { toAnswers } from '@features/bookkeeping/UnifiedAskForm/utils/answers'
import { findFirstIncompletePage, getPageProblem } from '@features/bookkeeping/UnifiedAskForm/utils/completion'
import { getDraftPath, toTaskDraft } from '@features/bookkeeping/UnifiedAskForm/utils/drafts'
import { type UnifiedAskFormValues } from '@features/bookkeeping/UnifiedAskForm/utils/formValues'
import { getVisitedPages, indexPages, toPageView } from '@features/bookkeeping/UnifiedAskForm/utils/pages'
import { getPageNext } from '@features/bookkeeping/UnifiedAskForm/utils/routing'

type UseUnifiedAskFormNavigationProps = {
  task: UnifiedAskFormTask
  form: UnifiedAskFormApi
}

export const useUnifiedAskFormNavigation = ({ task, form }: UseUnifiedAskFormNavigationProps) => {
  const { t } = useTranslation()
  const { routing, requestNextPage, cancel: cancelRouting } = useNextPageRouting(form)

  const { pages, entryPageId } = task.form
  const { pagesById, stepsById } = useMemo(() => indexPages(pages), [pages])
  const isReadOnly = useMemo(() => [...stepsById.values()].every(step => !step.editable), [stepsById])
  const transactionIds = useMemo(() => task.transactions.map(({ id }) => id), [task.transactions])

  const entryView = useMemo(() => toPageView(entryPageId), [entryPageId])
  const steps = useStepNavigation(entryView, () => (
    task.status === BusinessTaskStatus.Todo
      ? getDraftPath(entryPageId, pagesById, form.state.values, transactionIds, task.draft?.pageHistory ?? []).map(({ id }) => toPageView(id))
      : []
  ))
  const visitedPages = useMemo(() => getVisitedPages(steps.history, pagesById), [pagesById, steps.history])

  const { trigger: saveDraft } = usePutUnifiedAskFormDraft()
  const pageHistory = useMemo(
    () => [...steps.history, steps.view].flatMap(view => (view.kind === 'PAGE' ? [view.pageId] : [])),
    [steps.history, steps.view],
  )
  // The draft names its task so one still queued when the takeover moves on cannot land on the next task.
  const { schedule: scheduleDraft, flush: flushDraft } = useFormDraft({
    form,
    isEnabled: task.status === BusinessTaskStatus.Todo,
    toDraft: values => toTaskDraft(task.id, pages, values, transactionIds, pageHistory),
    save: saveDraft,
  })

  // Moving between pages, including to a server-routed one, changes the draft without changing any value.
  // The path the form opened on is already saved, so only a different one is sent.
  const savedPageHistoryRef = useRef(pageHistory)
  useEffect(() => {
    if (pageHistory.join() === savedPageHistoryRef.current.join()) return

    savedPageHistoryRef.current = pageHistory
    scheduleDraft()
  }, [pageHistory, scheduleDraft])

  const goBack = useCallback(() => {
    cancelRouting()
    steps.goBack()
  }, [cancelRouting, steps])

  const reset = useCallback(() => {
    cancelRouting()
    savedPageHistoryRef.current = [entryPageId]
    steps.reset()
  }, [cancelRouting, entryPageId, steps])

  const getPageError = useCallback((page: AskFormPage, values: UnifiedAskFormValues) => {
    switch (getPageProblem(page, values, visitedPages, transactionIds)) {
      case 'incomplete':
        return t('bookkeeping:UnifiedAskForm.useUnifiedAskFormNavigation.validation.answer_every_question', 'Answer every question to continue')
      case 'nothing_to_post':
        return t('bookkeeping:UnifiedAskForm.useUnifiedAskFormNavigation.validation.answer_required_to_continue', 'Add an answer to continue')
      default:
        return undefined
    }
  }, [t, transactionIds, visitedPages])

  const submit = useCallback((pagesOnPath: ReadonlyArray<AskFormPage>) => {
    // TanStack starts a second submit while the first is in flight, so a repeat press would post twice.
    // A read-only form has nothing the customer could change, so a server route ending in SUBMIT posts nothing.
    if (form.state.isSubmitting || isReadOnly) return

    // A refetch can add sheet rows to a page that was complete when the customer left it.
    const incompletePage = findFirstIncompletePage(pagesOnPath, form.state.values, transactionIds)

    if (incompletePage) {
      const pagesBefore = pagesOnPath.slice(0, pagesOnPath.indexOf(incompletePage))
      steps.goTo(toPageView(incompletePage.id), pagesBefore.map(({ id }) => toPageView(id)))
      return
    }

    void form.handleSubmit({ pagesOnPath, onSubmitted: reset })
  }, [form, isReadOnly, reset, steps, transactionIds])

  const follow = useCallback((next: AskFormStaticNext, pagesOnPath: ReadonlyArray<AskFormPage>) => {
    const fromDepth = pagesOnPath.length - 1

    if (next.kind === AskFormNextKind.Page) steps.goForward(toPageView(next.pageId), fromDepth)
    else if (next.review) steps.goForward({ kind: 'REVIEW' }, fromDepth)
    else submit(pagesOnPath)
  }, [steps, submit])

  const continueFrom = useCallback((page: AskFormPage) => {
    const values = form.state.values
    const pagesOnPath = [...visitedPages, page]
    const next = getPageNext(page, values)

    if (next.kind !== AskFormNextKind.Server) {
      follow(next, pagesOnPath)
      return
    }

    void requestNextPage(next.url, {
      pageId: page.id,
      pageHistory: pagesOnPath.map(({ id }) => id),
      answers: toAnswers(pagesOnPath, values, transactionIds),
    }, (serverNext) => {
      if (serverNext.kind === AskFormNextKind.Page && !pagesById.has(serverNext.pageId)) return false

      follow(serverNext, pagesOnPath)
      return true
    })
  }, [follow, form, pagesById, requestNextPage, transactionIds, visitedPages])

  const submitReviewed = useCallback(() => submit(visitedPages), [submit, visitedPages])

  const { view, direction, canGoBack } = steps
  const currentPage = view.kind === 'PAGE' ? pagesById.get(view.pageId) ?? null : null

  return useMemo(() => ({
    view,
    direction,
    flushDraft,
    currentPage,
    visitedPages,
    canGoBack,
    goBack,
    reset,
    routing,
    stepsById,
    isReadOnly,
    transactionIds,
    getPageError,
    continueFrom,
    submitReviewed,
  }), [
    canGoBack,
    continueFrom,
    currentPage,
    direction,
    flushDraft,
    getPageError,
    goBack,
    isReadOnly,
    reset,
    routing,
    stepsById,
    submitReviewed,
    transactionIds,
    view,
    visitedPages,
  ])
}

export type UnifiedAskFormNavigation = ReturnType<typeof useUnifiedAskFormNavigation>
