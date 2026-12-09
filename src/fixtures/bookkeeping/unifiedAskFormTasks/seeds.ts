import { BusinessTaskStatus } from '@schemas/features/bookkeeping/businessTasks/baseBusinessTask'
import { type UnifiedAskFormTask } from '@schemas/features/bookkeeping/businessTasks/unifiedAskFormTask'

import { accountMaskTaskSeeds } from '@fixtures/bookkeeping/unifiedAskFormTasks/accountMask'
import { confirmationTaskSeeds } from '@fixtures/bookkeeping/unifiedAskFormTasks/confirmation'
import { connectAccountTaskSeeds } from '@fixtures/bookkeeping/unifiedAskFormTasks/connectAccount'
import { counterpartyTaskSeeds } from '@fixtures/bookkeeping/unifiedAskFormTasks/counterparty'
import { freeResponseTaskSeeds, freeResponseYearEndTaskSeeds } from '@fixtures/bookkeeping/unifiedAskFormTasks/freeResponse'
import { p2pCounterpartyTaskSeeds } from '@fixtures/bookkeeping/unifiedAskFormTasks/p2pCounterparty'
import { uploadDocumentTaskSeeds, uploadDocumentYearEndTaskSeeds } from '@fixtures/bookkeeping/unifiedAskFormTasks/uploadDocument'
import { fixtureId, type TaskSeeds, type YearEndTaskSeeds } from '@fixtures/bookkeeping/unifiedAskFormTasks/utils'
import { FIXTURE_YEAR } from '@fixtures/constants/fixtureYear'

const TASK_SEEDS: TaskSeeds[] = [
  freeResponseTaskSeeds,
  counterpartyTaskSeeds,
  p2pCounterpartyTaskSeeds,
  accountMaskTaskSeeds,
  connectAccountTaskSeeds,
  uploadDocumentTaskSeeds,
  confirmationTaskSeeds,
]

export const makeSeededTasks = (year: number, month: number): UnifiedAskFormTask[] =>
  TASK_SEEDS.flatMap(seeds => seeds(year, month))

const YEAR_END_TASK_SEEDS: YearEndTaskSeeds[] = [
  freeResponseYearEndTaskSeeds,
  uploadDocumentYearEndTaskSeeds,
]

const makeFixtureYearEndTasks = (year: number): UnifiedAskFormTask[] =>
  YEAR_END_TASK_SEEDS.flatMap(seeds => seeds(year))

/** The fixture year has open year-end tasks; the year before has every one answered, so all three tile states exist. */
export const makeSeededYearEndTasks = (year: number): UnifiedAskFormTask[] => {
  if (year !== FIXTURE_YEAR - 1) return makeFixtureYearEndTasks(year)

  return makeFixtureYearEndTasks(FIXTURE_YEAR).map(task => ({
    ...task,
    id: fixtureId(`${year}${task.id.slice(-3)}`),
    status: BusinessTaskStatus.Completed,
  }))
}
