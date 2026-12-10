import { type AskForm } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { AskFormStepType } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormStep'
import { type AskFormDocument } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormUpload'

import { ASK_FORM_STEP_IDS, fixtureId, makeUnifiedAskFormTask, page, seedsInFixtureYear, singlePageForm, yearEndSeedsInFixtureYear } from '@fixtures/bookkeeping/unifiedAskFormTasks/utils'

export const makeUploadDocumentAskForm = (
  prompt: string,
  documents: ReadonlyArray<AskFormDocument> = [],
  maxFiles: number | null = 100,
): AskForm =>
  singlePageForm(page('upload', [{
    id: ASK_FORM_STEP_IDS.response,
    editable: true,
    type: AskFormStepType.Upload,
    prompt,
    accept: ['pdf', 'png', 'jpg', 'csv', 'xlsx'],
    multiple: true,
    maxFiles,
    documents,
  }]))

const UPLOAD_RECEIPT_QUESTION = 'Upload the receipt for your Staples purchase on Nov 12.'

export const uploadDocumentTaskSeeds = seedsInFixtureYear({
  11: makeUnifiedAskFormTask({
    id: fixtureId('a11'),
    title: 'Receipt for Nov 12',
    question: UPLOAD_RECEIPT_QUESTION,
    form: makeUploadDocumentAskForm(UPLOAD_RECEIPT_QUESTION),
  }),
})

const LOAN_STATEMENTS_QUESTION = 'Upload the December 31 statement for each business loan, so we can confirm year-end balances.'

export const uploadDocumentYearEndTaskSeeds = yearEndSeedsInFixtureYear([
  makeUnifiedAskFormTask({
    id: fixtureId('e11'),
    title: 'Upload December 31 loan statements',
    question: LOAN_STATEMENTS_QUESTION,
    form: makeUploadDocumentAskForm(LOAN_STATEMENTS_QUESTION),
  }),
])
