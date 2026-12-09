import { type ReactNode } from 'react'
import { CircleAlert, CircleCheckBig, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { BookkeepingPeriodStatus } from '@schemas/features/bookkeeping/bookkeepingPeriods'
import { tPlural } from '@utils/shared/i18n/plural'
import { safeAssertUnreachable } from '@utils/shared/switch/assertUnreachable'
import { useIntlFormatter } from '@hooks/utils/i18n/useIntlFormatter'
import { DataStateStatus } from '@ui/DataState/DataState'

type InternalStatusConfig = {
  label: string
  description: string
  status: DataStateStatus.info | DataStateStatus.warning | DataStateStatus.success
  icon: ReactNode
}

type BookkeepingStatusConfigOptions = {
  status?: BookkeepingPeriodStatus
  monthNumber?: number
  /** Names a period that is not a month, such as a year-end period, in place of `monthNumber`. */
  periodName?: string
  incompleteTasksCount?: number
}

const getBannerStatus = (status: BookkeepingPeriodStatus, openTasksCount?: number) => {
  if (openTasksCount === undefined) return status

  switch (status) {
    case BookkeepingPeriodStatus.CLOSED_COMPLETE:
    case BookkeepingPeriodStatus.BOOKKEEPING_NOT_ACTIVE:
      return status
    case BookkeepingPeriodStatus.CLOSED_OPEN_TASKS:
      return openTasksCount > 0 ? status : BookkeepingPeriodStatus.CLOSED_COMPLETE
    default:
      return openTasksCount > 0
        ? BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_CUSTOMER
        : BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_BOOKKEEPER
  }
}

export function useBookkeepingStatusConfig(
  options: BookkeepingStatusConfigOptions,
): InternalStatusConfig | undefined {
  const { t } = useTranslation()
  const { formatMonthName, formatNumber } = useIntlFormatter()
  const { status, monthNumber, periodName, incompleteTasksCount } = options

  if (!status) return

  const monthName = periodName ?? (monthNumber !== undefined ? formatMonthName(monthNumber) : '')
  const bannerStatus = getBannerStatus(status, incompleteTasksCount)

  switch (bannerStatus) {
    case BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_BOOKKEEPER:
    case BookkeepingPeriodStatus.NOT_STARTED:
    case BookkeepingPeriodStatus.CLOSING_OPEN_ITEMS:
    case BookkeepingPeriodStatus.CLOSING_IN_REVIEW: {
      return {
        label: t('bookkeeping:BookkeepingStatus.useBookkeepingStatusConfig.state.books_in_progress', 'Books in progress'),
        description: t(
          'bookkeeping:BookkeepingStatus.useBookkeepingStatusConfig.label.working_on_books_no_action_needed',
          'We’re working on your {{monthName}} books. No action is needed from you right now.',
          { monthName },
        ),
        status: DataStateStatus.info,
        icon: <RefreshCw size={12} />,
      }
    }
    case BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_CUSTOMER: {
      return {
        label: t('bookkeeping:BookkeepingStatus.useBookkeepingStatusConfig.state.action_required', 'Action required'),
        description: t('bookkeeping:BookkeepingStatus.useBookkeepingStatusConfig.label.respond_to_below_tasks', 'Please respond to the below tasks to help us complete your {{monthName}} books.', { monthName }),
        status: DataStateStatus.warning,
        icon: <CircleAlert size={12} />,
      }
    }
    case BookkeepingPeriodStatus.CLOSED_OPEN_TASKS: {
      return {
        label: t('bookkeeping:BookkeepingStatus.useBookkeepingStatusConfig.state.action_required', 'Action required'),
        description: tPlural(t, 'bookkeeping:BookkeepingStatus.useBookkeepingStatusConfig.label.books_completed_pending_adjustments', {
          count: incompleteTasksCount ?? 0,
          displayCount: formatNumber(incompleteTasksCount ?? 0),
          monthName,
          one: 'We’ve completed your {{monthName}} books and we’ll make final adjustments after you complete {{displayCount}} outstanding task.',
          other: 'We’ve completed your {{monthName}} books and we’ll make final adjustments after you complete {{displayCount}} outstanding tasks.',
        }),
        status: DataStateStatus.warning,
        icon: <CircleAlert size={12} />,
      }
    }
    case BookkeepingPeriodStatus.CLOSED_COMPLETE: {
      return {
        label: t('bookkeeping:BookkeepingStatus.useBookkeepingStatusConfig.state.books_completed', 'Books completed'),
        description: t('bookkeeping:BookkeepingStatus.useBookkeepingStatusConfig.label.month_name_books_complete', 'Your {{monthName}} books are complete and ready to view!', { monthName }),
        status: DataStateStatus.success,
        icon: <CircleCheckBig size={12} />,
      }
    }
    case BookkeepingPeriodStatus.BOOKKEEPING_NOT_ACTIVE: {
      return
    }
    default: {
      return safeAssertUnreachable({
        value: bannerStatus,
        message: 'Unexpected bookkeeping status in BookkeepingStatus',
        fallbackValue: undefined,
      })
    }
  }
}
