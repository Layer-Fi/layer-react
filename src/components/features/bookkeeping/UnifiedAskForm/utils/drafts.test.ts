import { describe, expect, it } from 'vitest'

import { type AskFormAnswers } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormAnswer'
import { getDraftPath, toTaskDraft } from '@features/bookkeeping/UnifiedAskForm/utils/drafts'
import { toFormValues } from '@features/bookkeeping/UnifiedAskForm/utils/formValues'
import { indexPages } from '@features/bookkeeping/UnifiedAskForm/utils/pages'

import { makeCounterpartyAskForm } from '@fixtures/bookkeeping/unifiedAskFormTasks/counterparty'
import { ASK_FORM_STEP_IDS, COUNTERPARTY_ASK_FORM_VALUES } from '@fixtures/bookkeeping/unifiedAskFormTasks/utils'

const OFFICE = 'acct_office'
const TASK_ID = 'task-1'
const TRANSACTION_IDS = ['txn-1', 'txn-2']

const { pages, entryPageId } = makeCounterpartyAskForm([{ value: OFFICE, label: 'Office Expenses' }], {
  pickPrompt: 'What were these for?',
  rememberPrompt: 'Always?',
  noun: 'purchase',
})
const { pagesById } = indexPages(pages)

const valuesFor = (answers: AskFormAnswers) => toFormValues(pages, answers, TRANSACTION_IDS)

const officeRow = (transactionId: string) => ({ transactionId, answer: { choice: OFFICE } })
const unexplainedRow = (transactionId: string) => ({ transactionId, answer: { choice: COUNTERPARTY_ASK_FORM_VALUES.notSure } })

const mixWith = (...transactionAnswers: ReturnType<typeof officeRow>[]): AskFormAnswers => ({
  [ASK_FORM_STEP_IDS.category]: { choice: COUNTERPARTY_ASK_FORM_VALUES.mix },
  [ASK_FORM_STEP_IDS.rows]: { transactionAnswers },
})

describe('toTaskDraft', () => {
  it('keeps every answer so far, unfinished rows included, with the pages visited', () => {
    const answers = mixWith(officeRow('txn-1'), unexplainedRow('txn-2'))

    expect(toTaskDraft(TASK_ID, pages, valuesFor(answers), TRANSACTION_IDS, ['pick', 'itemise']))
      .toEqual({ taskId: TASK_ID, answers, pageHistory: ['pick', 'itemise'] })
  })

  it('leaves out rows for transactions no longer on the task', () => {
    const draft = toTaskDraft(TASK_ID, pages, valuesFor(mixWith(officeRow('txn-1'), officeRow('txn-9'))), TRANSACTION_IDS, ['pick', 'itemise'])

    expect(draft.answers).toEqual(mixWith(officeRow('txn-1')))
  })
})

describe('getDraftPath', () => {
  const pathIds = (answers: AskFormAnswers, pageHistory: ReadonlyArray<string> = []) =>
    getDraftPath(entryPageId, pagesById, valuesFor(answers), TRANSACTION_IDS, pageHistory).map(({ id }) => id)

  it('reopens on the first page the draft leaves unfinished, with the pages before it as history', () => {
    expect(pathIds(mixWith(officeRow('txn-1')))).toEqual(['pick', 'itemise'])
  })

  it('stays on the entry page without a draft', () => {
    expect(pathIds({})).toEqual(['pick'])
  })

  it('stops at the last page of a finished draft rather than past it', () => {
    expect(pathIds(mixWith(officeRow('txn-1'), officeRow('txn-2')))).toEqual(['pick', 'itemise'])
  })

  it('follows a finished entry page to the next one', () => {
    expect(pathIds({ [ASK_FORM_STEP_IDS.category]: { choice: OFFICE } })).toEqual(['pick', 'remember'])
  })

  it('reopens on the saved path, even one that stops before the answers do', () => {
    expect(pathIds(mixWith(officeRow('txn-1'), officeRow('txn-2')), ['pick'])).toEqual(['pick'])
  })

  it('walks from the entry page when the saved path names a page the form no longer has', () => {
    expect(pathIds(mixWith(officeRow('txn-1')), ['pick', 'gone'])).toEqual(['pick', 'itemise'])
  })

  it('walks from the entry page when the saved path skips an unfinished page', () => {
    expect(pathIds({}, ['pick', 'itemise'])).toEqual(['pick'])
  })
})
