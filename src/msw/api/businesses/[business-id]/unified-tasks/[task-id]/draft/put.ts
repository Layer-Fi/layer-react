import { Schema } from 'effect'
import { HttpResponse } from 'msw'

import { BusinessTaskStatus } from '@schemas/features/bookkeeping/businessTasks/baseBusinessTask'
import { isChoiceAnswer, isTextAnswer, isTransactionAnswers } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormAnswer'
import { AskFormNextKind } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormNext'
import { AskFormCategoryScope, AskFormStepType } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormStep'
import { UnifiedAskFormDraftSchema } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/unifiedAskFormSubmission'
import {
  type UnifiedAskFormSubmissionResult,
  UnifiedAskFormSubmissionResultSchema,
} from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/unifiedAskFormSubmissionResult'

import {
  findUnifiedAskFormTaskInStore,
  patchUnifiedAskFormTaskInStore,
} from '@msw/api/businesses/[business-id]/bookkeeping/periods-with-unified-tasks/store'
import { apiData, apiError } from '@msw/utils/apiResponse'
import { createMockEndpoint } from '@msw/utils/createMockEndpoint'
import { decodeRequestBody, readRequestJson } from '@msw/utils/request'

const encodeResult = Schema.encodeSync(UnifiedAskFormSubmissionResultSchema)

const toResponse = (result: UnifiedAskFormSubmissionResult) => apiData(encodeResult(result))

export const put = createMockEndpoint<UnifiedAskFormSubmissionResult, ReturnType<typeof toResponse>>({
  method: 'put',
  path: '*/v1/businesses/:businessId/unified-tasks/:taskId/draft',
  resolve: async ({ override, request, params }) => {
    if (override) return toResponse(override)

    const { answers } = decodeRequestBody(UnifiedAskFormDraftSchema, await readRequestJson(request))
    const taskId = String(params.taskId)
    const existing = findUnifiedAskFormTaskInStore(taskId)

    if (!existing) {
      // MSW sends a thrown Response as the mocked response.
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw HttpResponse.json(apiError(`No task found with ID ${taskId}`, { type: 'ResourceNotFound', errorEnum: 'SpecifiedIdNotFound' }), { status: 404 })
    }

    if (existing.status !== BusinessTaskStatus.Todo) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw HttpResponse.json(apiError('Task has already been answered', { type: 'Forbidden', errorEnum: 'BusinessTaskAlreadyCompleted' }), { status: 403 })
    }

    const { entryPageId, pages } = existing.form
    if (pages.find(({ id }) => id === entryPageId)?.next.kind === AskFormNextKind.Server || !pages.some(({ steps }) => (
      steps.some(step => step.type === AskFormStepType.Category && step.scope === AskFormCategoryScope.EachTransaction)
    ))) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw HttpResponse.json(apiError('This task does not support drafts', { type: 'BadRequest' }), { status: 400 })
    }

    const isClear = Object.keys(answers).length === 0
    const { rows } = answers
    const hasValidRows = isTransactionAnswers(rows) && rows.transactionAnswers.length > 0 && rows.transactionAnswers.every(({ answer }) => (
      isChoiceAnswer(answer) && (answer.choice === 'not_sure' ? isTextAnswer(answer.followUp) && !!answer.followUp.text.trim() : !answer.followUp)
    ))
    if (!isClear && !hasValidRows) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw HttpResponse.json(apiError('Per-transaction answers are required', { type: 'BadRequest' }), { status: 400 })
    }

    // Like the API, answer the choice that leads to the drafted page, so the task reopens on it.
    const draftedPageIds = new Set(pages
      .filter(({ steps }) => steps.some(({ id }) => id in answers))
      .map(({ id }) => id))
    const entryAnswers = Object.fromEntries(pages
      .flatMap(({ steps }) => steps)
      .flatMap(step => ('options' in step ? step.options : [])
        .filter(({ next }) => next?.kind === AskFormNextKind.Page && draftedPageIds.has(next.pageId))
        .map(({ value }) => [step.id, { choice: value }])))
    const task = patchUnifiedAskFormTaskInStore(taskId, task => ({ ...task, answers: isClear ? null : { ...entryAnswers, ...answers } })) ?? existing

    return toResponse({ task, categorized: false })
  },
})
