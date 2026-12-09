import classNames from 'classnames'
import { useTranslation } from 'react-i18next'

import { BookkeepingPeriodStatus } from '@schemas/features/bookkeeping/bookkeepingPeriods'
import { DateFormat } from '@utils/shared/i18n/date/patterns'
import { toDataProperties } from '@utils/shared/styles/toDataProperties'
import { useIntlFormatter } from '@hooks/utils/i18n/useIntlFormatter'
import { HStack } from '@ui/Stack/Stack'
import { P } from '@ui/Typography/Text'
import { TaskStatusBadge } from '@features/bookkeeping/TaskStatusBadge/TaskStatusBadge'

import './taskYearEndTile.scss'

type YearEndTone = 'warning' | 'info' | 'success'

const STATUS_BY_TONE: Record<YearEndTone, BookkeepingPeriodStatus> = {
  warning: BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_CUSTOMER,
  info: BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_BOOKKEEPER,
  success: BookkeepingPeriodStatus.CLOSED_COMPLETE,
}

const getYearEndTone = (openTasksCount: number, closedMonthsCount: number, monthsCount: number): YearEndTone => {
  if (openTasksCount > 0) return 'warning'
  if (closedMonthsCount < monthsCount) return 'info'
  return 'success'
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
  const tone = getYearEndTone(openTasksCount, closedMonthsCount, monthsCount)
  const dataProperties = toDataProperties({ active, disabled, tone: disabled ? undefined : tone })

  return (
    <div
      className={classNames('Layer__tasks-month-selector__month', 'Layer__TaskYearEndTile')}
      onClick={() => !disabled && onClick()}
      {...dataProperties}
    >
      <P className='Layer__TaskYearEndTile__Label' size='sm' status={disabled ? 'disabled' : undefined} noWrap>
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
          <HStack className='Layer__TaskYearEndTile__Summary' align='center' justify='end' gap='xs'>
            <P className='Layer__TaskYearEndTile__MonthsClosed' size='sm' variant='subtle' ellipsis>
              {t('bookkeeping:TasksMonthSelector.TaskYearEndTile.label.months_closed', '{{closedCount}}/{{totalCount}} months closed', {
                closedCount: formatNumber(closedMonthsCount),
                totalCount: formatNumber(monthsCount),
              })}
            </P>
            {openTasksCount > 0 && (
              <TaskStatusBadge status={BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_CUSTOMER} tasksCount={openTasksCount} isMobile={isMobile} />
            )}
            <TaskStatusBadge status={STATUS_BY_TONE[tone]} isMobile={isMobile} />
          </HStack>
        )}
    </div>
  )
}
