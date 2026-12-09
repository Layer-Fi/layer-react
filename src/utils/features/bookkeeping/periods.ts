import {
  type AnnualBookkeepingPeriod,
  type BookkeepingPeriod,
  BookkeepingPeriodScale,
  BookkeepingPeriodStatus,
  type MonthlyBookkeepingPeriod,
} from '@schemas/features/bookkeeping/bookkeepingPeriods'

type ActiveBookkeepingPeriodStatus = Exclude<BookkeepingPeriodStatus, BookkeepingPeriodStatus.BOOKKEEPING_NOT_ACTIVE>

export function isActiveBookkeepingPeriod<T extends Pick<BookkeepingPeriod, 'status'>>(
  period: T,
): period is T & { status: ActiveBookkeepingPeriodStatus } {
  return period.status !== BookkeepingPeriodStatus.BOOKKEEPING_NOT_ACTIVE
}

// The backend omits `scale` on monthly-only responses, so a period with a month and no scale is monthly.
export function isMonthlyBookkeepingPeriod<T extends Pick<BookkeepingPeriod, 'month' | 'scale'>>(
  period: T,
): period is T & Pick<MonthlyBookkeepingPeriod, 'month'> {
  return period.month != null && (period.scale == null || period.scale === BookkeepingPeriodScale.MONTHLY)
}

export function isAnnualBookkeepingPeriod<T extends Pick<BookkeepingPeriod, 'scale'>>(
  period: T,
): period is T & Pick<AnnualBookkeepingPeriod, 'scale'> {
  return period.scale === BookkeepingPeriodScale.ANNUAL
}

export function isClosedBookkeepingPeriod<T extends Pick<BookkeepingPeriod, 'status'>>(period: T) {
  return period.status === BookkeepingPeriodStatus.CLOSED_COMPLETE || period.status === BookkeepingPeriodStatus.CLOSED_OPEN_TASKS
}
