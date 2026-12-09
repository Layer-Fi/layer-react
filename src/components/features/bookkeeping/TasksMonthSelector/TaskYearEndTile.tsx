import classNames from 'classnames'
import { useTranslation } from 'react-i18next'

import { BookkeepingPeriodStatus } from '@schemas/features/bookkeeping/bookkeepingPeriods'
import { DateFormat } from '@utils/shared/i18n/date/patterns'
import { toDataProperties } from '@utils/shared/styles/toDataProperties'
import { useIntlFormatter } from '@hooks/utils/i18n/useIntlFormatter'
import { HStack } from '@ui/Stack/Stack'
import { P } from '@ui/Typography/Text'
import { getPeriodTone } from '@features/bookkeeping/TasksMonthSelector/utils'
import { TaskStatusBadge } from '@features/bookkeeping/TaskStatusBadge/TaskStatusBadge'

import './taskYearEndTile.scss'

const getYearEndStatus = (openTasksCount: number, closedMonthsCount: number, monthsCount: number) => {
  if (openTasksCount > 0) return BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_CUSTOMER
  if (closedMonthsCount < monthsCount) return BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_BOOKKEEPER
  return BookkeepingPeriodStatus.CLOSED_COMPLETE
}

export type TaskYearEndTileProps = {
  year: number
  closedMonthsCount: number
  monthsCount: number
  openTasksCount: number
  active: boolean
  disabled: boolean
  isMobile: boolean
  onClick: () => void
}

export const TaskYearEndTile = ({ year, closedMonthsCount, monthsCount, openTasksCount, active, disabled, isMobile, onClick }: TaskYearEndTileProps) => {
  const { t } = useTranslation()
  const { formatDate, formatNumber } = useIntlFormatter()

  const displayYear = formatDate(new Date(year, 0, 1), DateFormat.Year)
  const status = getYearEndStatus(openTasksCount, closedMonthsCount, monthsCount)
  const dataProperties = toDataProperties({ active, disabled, tone: disabled ? undefined : getPeriodTone(status) })

  return (
    <div
      className={classNames('Layer__tasks-month-selector__month', 'Layer__TaskYearEndTile')}
      onClick={() => !disabled && onClick()}
      {...dataProperties}
    >
      <P size='sm' status={disabled ? 'disabled' : undefined} noWrap>
        {t('bookkeeping:TasksMonthSelector.TaskYearEndTile.label.year_end', 'Year-end {{displayYear}}', { displayYear })}
      </P>
      {disabled
        ? (
          <P size='sm' status='disabled'>
            {t(
              'bookkeeping:TasksMonthSelector.TaskYearEndTile.empty.no_year_end_tasks',
              'No year-end tasks yet. We’ll add them here as {{displayYear}} wraps up.',
              { displayYear },
            )}
          </P>
        )
        : (
          <HStack align='center' justify='end' gap='xs' overflow='hidden'>
            <P size='sm' variant='subtle' ellipsis>
              {t('bookkeeping:TasksMonthSelector.TaskYearEndTile.label.months_closed', '{{closedCount}}/{{totalCount}} months closed', {
                closedCount: formatNumber(closedMonthsCount),
                totalCount: formatNumber(monthsCount),
              })}
            </P>
            {openTasksCount > 0 && (
              <TaskStatusBadge status={BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_CUSTOMER} tasksCount={openTasksCount} isMobile={isMobile} />
            )}
            <TaskStatusBadge status={status} isMobile={isMobile} />
          </HStack>
        )}
    </div>
  )
}
