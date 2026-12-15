import { Schema } from 'effect'
import { HttpResponse } from 'msw'

import { BusinessTaskStatus } from '@schemas/features/bookkeeping/businessTasks/baseBusinessTask'
import { type AskFormPage } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { type AskFormAnswers, type AskFormRowAnswer, isChoiceAnswer, isTextAnswer, isTransactionAnswers } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormAnswer'
import { AskFormNextKind } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormNext'
import { UnifiedAskFormSubmissionSchema } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/unifiedAskFormSubmission'
import {
  type UnifiedAskFormSubmissionResult,
  UnifiedAskFormSubmissionResultSchema,
} from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/unifiedAskFormSubmissionResult'

import { ASK_FORM_STEP_IDS, COUNTERPARTY_ASK_FORM_VALUES } from '@fixtures/bookkeeping/unifiedAskFormTasks/utils'
import {
  findUnifiedAskFormTaskInStore,
  patchUnifiedAskFormTaskInStore,
} from '@msw/api/businesses/[business-id]/bookkeeping/periods-with-unified-tasks/store'
import { apiData, apiError } from '@msw/utils/apiResponse'
import { createMockEndpoint } from '@msw/utils/createMockEndpoint'
import { decodeRequestBody, readRequestJson } from '@msw/utils/request'

const encodeResult = Schema.encodeSync(UnifiedAskFormSubmissionResultSchema)

const toResponse = (result: UnifiedAskFormSubmissionResult) => apiData(encodeResult(result))

// Like the API, answer the choice that leads to a drafted page, so the task reopens on it.
const toEntryAnswers = (pages: ReadonlyArray<AskFormPage>, answers: AskFormAnswers): AskFormAnswers => {
  const draftedPageIds = new Set(pages
    .filter(({ steps }) => steps.some(({ id }) => id in answers))
    .map(({ id }) => id))

  return Object.fromEntries(pages
    .flatMap(({ steps }) => steps)
    .flatMap(step => ('options' in step ? step.options : [])
      .filter(({ next }) => next?.kind === AskFormNextKind.Page && draftedPageIds.has(next.pageId))
      .map(({ value }) => [step.id, { choice: value }])))
}

// Like the API: a row needs a choice, and "not sure" needs its note while other choices take none.
const isFinishedRowAnswer = (answer: AskFormRowAnswer) =>
  isChoiceAnswer(answer) && (answer.choice === COUNTERPARTY_ASK_FORM_VALUES.notSure
    ? isTextAnswer(answer.followUp) && answer.followUp.text.trim() !== ''
    : !answer.followUp)

export const put = createMockEndpoint<UnifiedAskFormSubmissionResult | undefined, ReturnType<typeof toResponse>>({
  method: 'put',
  path: '*/v1/businesses/:businessId/unified-tasks/:taskId/draft',
  resolve: async ({ override, request, params }) => {
    if (override) return toResponse(override)

    const { answers } = decodeRequestBody(UnifiedAskFormSubmissionSchema, await readRequestJson(request))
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

    const rows = answers[ASK_FORM_STEP_IDS.rows]
    if (!isTransactionAnswers(rows) || !rows.transactionAnswers.length || !rows.transactionAnswers.every(({ answer }) => isFinishedRowAnswer(answer))) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw HttpResponse.json(apiError('Per-transaction answers are required', { type: 'BadRequest' }), { status: 400 })
    }

    const entryAnswers = toEntryAnswers(existing.form.pages, answers)
    const task = patchUnifiedAskFormTaskInStore(taskId, task => ({ ...task, answers: { ...entryAnswers, ...answers } })) ?? existing

    return toResponse({ task, categorized: false })
  },
})
