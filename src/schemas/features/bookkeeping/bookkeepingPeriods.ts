import { Schema } from 'effect'

import { createOpenEnumSchema } from '@schemas/common/utils'
import { BusinessTaskSchema } from '@schemas/features/bookkeeping/businessTask'

export enum BookkeepingPeriodStatus {
  BOOKKEEPING_NOT_ACTIVE = 'BOOKKEEPING_NOT_ACTIVE',
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS_AWAITING_BOOKKEEPER = 'IN_PROGRESS_AWAITING_BOOKKEEPER',
  IN_PROGRESS_AWAITING_CUSTOMER = 'IN_PROGRESS_AWAITING_CUSTOMER',
  CLOSING_IN_REVIEW = 'CLOSING_IN_REVIEW',
  CLOSING_OPEN_ITEMS = 'CLOSING_OPEN_ITEMS',
  CLOSED_OPEN_TASKS = 'CLOSED_OPEN_TASKS',
  CLOSED_COMPLETE = 'CLOSED_COMPLETE',
}

export enum BookkeepingPeriodScale {
  ONGOING = 'ONGOING',
  MONTHLY = 'MONTHLY',
  ANNUAL = 'ANNUAL',
}

export const RawBookkeepingPeriodSchema = Schema.Struct({
  id: Schema.String,
  month: Schema.NullishOr(Schema.Number),
  year: Schema.Number,
  scale: Schema.optional(Schema.NullishOr(createOpenEnumSchema(BookkeepingPeriodScale))),
  status: Schema.String,
  tasks: Schema.Array(BusinessTaskSchema),
})

export type RawBookkeepingPeriod = typeof RawBookkeepingPeriodSchema.Type

export type BookkeepingPeriod = Omit<RawBookkeepingPeriod, 'status'> & {
  status: BookkeepingPeriodStatus
}

export type MonthlyBookkeepingPeriod = BookkeepingPeriod & { month: number }

export type AnnualBookkeepingPeriod = BookkeepingPeriod & { scale: BookkeepingPeriodScale.ANNUAL }

export const BookkeepingPeriodsSchema = Schema.Struct({
  periods: Schema.Array(RawBookkeepingPeriodSchema),
})
