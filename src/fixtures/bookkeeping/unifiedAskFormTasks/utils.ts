import { BusinessTaskStatus } from '@schemas/features/bookkeeping/businessTasks/baseBusinessTask'
import { type AskForm, type AskFormPage } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { ACCOUNT_OPTION_PREFIX } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormAnswer'
import { type AskFormNext, AskFormNextKind, type AskFormStaticNext } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormNext'
import {
  AskFormAction,
  AskFormCategoryScope,
  AskFormChecklistRequirement,
  type AskFormFollowUp,
  type AskFormOption,
  AskFormSearchEntity,
  type AskFormStep,
  AskFormStepType,
} from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormStep'
import {
  type AskFormTransaction,
  UNIFIED_ASK_FORM_TASK_TYPE,
  UNIFIED_ASK_FORM_VERSION,
  type UnifiedAskFormTask,
} from '@schemas/features/bookkeeping/businessTasks/unifiedAskFormTask'
import { pickCyclic } from '@utils/shared/array/pickCyclic'

import { type BankTransactionCategory } from '@fixtures/bankTransactions/constants'
import { makeBusiness } from '@fixtures/business/mocks'
import { FIXTURE_YEAR } from '@fixtures/constants/fixtureYear'
import { bankAccounts } from '@fixtures/generated/bankAccounts.gen'
import { createFixtureFactory } from '@fixtures/utils/createFixtureFactory'

export const ASK_FORM_STEP_IDS = {
  category: 'category',
  rows: 'rows',
  alwaysThis: 'always_this',
  response: 'response',
  accountType: 'account_type',
  vendorCategory: 'vendor_category',
  confirmation: 'confirmation',
} as const

export const COUNTERPARTY_ASK_FORM_VALUES = {
  notSure: 'not_sure',
  mix: 'mix',
  always: 'always',
  ask: 'ask',
} as const

export const SEARCH_ID_PREFIXES: Record<AskFormSearchEntity, string> = {
  [AskFormSearchEntity.Category]: ACCOUNT_OPTION_PREFIX,
  [AskFormSearchEntity.Vendor]: 'vend_',
  [AskFormSearchEntity.Customer]: 'cust_',
}

export const toSearchId = (entity: AskFormSearchEntity, id: string) => `${SEARCH_ID_PREFIXES[entity]}${id}`

export const fixtureId = (suffix: string) => `00000000-0000-4000-8000-${suffix.padStart(12, '0')}`

export const SUBMIT: AskFormStaticNext = { kind: AskFormNextKind.Submit, review: false }

export const toPage = (pageId: string): AskFormStaticNext => ({ kind: AskFormNextKind.Page, pageId })

export const askFormNextPageUrl = (taskId: string) =>
  `/v1/businesses/${makeBusiness().id}/unified-tasks/${taskId}/next-page?form_version=${UNIFIED_ASK_FORM_VERSION}`

export const page = (id: string, steps: AskFormStep[], next: AskFormNext = SUBMIT): AskFormPage => ({ id, steps, next })

export const singlePageForm = (formPage: AskFormPage): AskForm => ({ entryPageId: formPage.id, pages: [formPage] })

export const choiceOptions = (labelsByValue: Record<string, string>): AskFormOption[] =>
  Object.entries(labelsByValue).map(([value, label]) => ({ value, label }))

export const categoryOption = ({ id, displayName }: BankTransactionCategory): AskFormOption => ({
  value: toSearchId(AskFormSearchEntity.Category, id),
  label: displayName,
})

export const textFollowUp = (prompt: string | null, placeholder: string | null = null): AskFormFollowUp => ({
  type: AskFormStepType.Text,
  prompt,
  placeholder,
  multiline: true,
  required: true,
})

type AskFormStepOf<Type extends AskFormStepType> = Extract<AskFormStep, { type: Type }>

export const choiceStep = (
  id: string,
  prompt: string,
  options: AskFormOption[],
  { autoAdvance = false }: Partial<Pick<AskFormStepOf<AskFormStepType.Choice>, 'autoAdvance'>> = {},
): AskFormStep => ({
  id,
  editable: true,
  type: AskFormStepType.Choice,
  prompt,
  options,
  autoAdvance,
})

type CategoryStepOptions = { scope?: AskFormCategoryScope, search?: boolean }

export const categoryStep = (
  id: string,
  prompt: string,
  options: AskFormOption[],
  { scope = AskFormCategoryScope.Task, search = false }: CategoryStepOptions = {},
): AskFormStep => ({ id, editable: true, type: AskFormStepType.Category, prompt, options, scope, search })

export const textStep = (
  id: string,
  prompt: string,
  { multiline = true, required = true }: Partial<Pick<AskFormStepOf<AskFormStepType.Text>, 'multiline' | 'required'>> = {},
): AskFormStep => ({
  id,
  editable: true,
  type: AskFormStepType.Text,
  prompt,
  placeholder: null,
  multiline,
  required,
})

export const checklistStep = (
  id: string,
  prompt: string,
  items: AskFormStepOf<AskFormStepType.Checklist>['items'],
  require: AskFormChecklistRequirement = AskFormChecklistRequirement.All,
): AskFormStep => ({ id, editable: true, type: AskFormStepType.Checklist, prompt, items, require })

export const connectAccountStep = (id: string, prompt: string): AskFormStep => ({
  id,
  editable: true,
  type: AskFormStepType.Action,
  action: AskFormAction.ConnectAccount,
  prompt,
})

type AskTransactionSeed = { id: string, day: number, amount: number, description: string }

export const askTransactions = (month: number, seeds: AskTransactionSeed[]): AskFormTransaction[] =>
  seeds.map(({ id, day, amount, description }, index) => {
    const account = pickCyclic(bankAccounts, month + index)

    return {
      id: fixtureId(id),
      date: new Date(Date.UTC(FIXTURE_YEAR, month - 1, day)),
      amount,
      description,
      accountName: account.accountName,
      accountMask: account.mask ?? null,
    }
  })

const baseUnifiedAskFormTask: UnifiedAskFormTask = {
  id: fixtureId('c01'),
  status: BusinessTaskStatus.Todo,
  taskType: UNIFIED_ASK_FORM_TASK_TYPE,
  title: 'Tell us about this transaction',
  question: 'Can you tell us a bit more about what this transaction was for?',
  transactions: [],
  form: singlePageForm(page('respond', [textStep(ASK_FORM_STEP_IDS.response, 'Can you tell us a bit more about what this transaction was for?')])),
  answers: null,
  answerSummary: null,
  resolution: null,
  discoveredAccount: null,
}

export const { make: makeUnifiedAskFormTask } = createFixtureFactory(baseUnifiedAskFormTask)

export type TaskSeeds = (year: number, month: number) => UnifiedAskFormTask[]

type TasksByMonth = Partial<Record<number, UnifiedAskFormTask | ReadonlyArray<UnifiedAskFormTask>>>

export const seedsInFixtureYear = (tasksByMonth: TasksByMonth): TaskSeeds =>
  (year, month) => (year === FIXTURE_YEAR ? [tasksByMonth[month] ?? []].flat() : [])

export type YearEndTaskSeeds = (year: number) => UnifiedAskFormTask[]

export const yearEndSeedsInFixtureYear = (tasks: ReadonlyArray<UnifiedAskFormTask>): YearEndTaskSeeds =>
  year => (year === FIXTURE_YEAR ? [...tasks] : [])
