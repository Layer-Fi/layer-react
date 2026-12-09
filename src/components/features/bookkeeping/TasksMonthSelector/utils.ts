import { BookkeepingPeriodStatus } from '@schemas/features/bookkeeping/bookkeepingPeriods'
import { safeAssertUnreachable } from '@utils/shared/switch/assertUnreachable'

export const getPeriodTone = (status: BookkeepingPeriodStatus) => {
  switch (status) {
    case BookkeepingPeriodStatus.CLOSED_COMPLETE:
    case BookkeepingPeriodStatus.CLOSED_OPEN_TASKS:
      return 'success'
    case BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_CUSTOMER:
      return 'warning'
    case BookkeepingPeriodStatus.NOT_STARTED:
    case BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_BOOKKEEPER:
    case BookkeepingPeriodStatus.CLOSING_OPEN_ITEMS:
    case BookkeepingPeriodStatus.CLOSING_IN_REVIEW:
      return 'info'
    case BookkeepingPeriodStatus.BOOKKEEPING_NOT_ACTIVE:
      return undefined
    default:
      return safeAssertUnreachable({ value: status, message: 'Unexpected bookkeeping status in TasksMonthSelector', fallbackValue: undefined })
  }
}
