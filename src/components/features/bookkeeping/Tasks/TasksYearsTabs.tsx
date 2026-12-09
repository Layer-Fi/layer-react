import { useMemo } from 'react'
import { getMonth } from 'date-fns'

import { LayerEventComponent, LayerEventType } from '@schemas/common/layerEvents'
import { BookkeepingPeriodStatus } from '@schemas/features/bookkeeping/bookkeepingPeriods'
import { getIncompleteTasks } from '@utils/features/bookkeeping/bookkeepingTasksFilters'
import { isAnnualBookkeepingPeriod } from '@utils/features/bookkeeping/periods'
import { DateFormat } from '@utils/shared/i18n/date/patterns'
import { useGlobalDate, useGlobalDatePeriodAlignedActions } from '@providers/global/GlobalDateStore/GlobalDateStoreProvider'
import { useEmitLayerEvent } from '@hooks/utils/events/useEmitLayerEvent'
import { useIntlFormatter } from '@hooks/utils/i18n/useIntlFormatter'
import { useGetBookkeepingPeriods } from '@api/businesses/[business-id]/bookkeeping/periods-with-unified-tasks/get'
import { useBookkeepingYearsStatus } from '@hooks/features/bookkeeping/useBookkeepingYearsStatus'
import { Tabs } from '@ui/Tabs/Tabs'
import { TaskStatusBadge } from '@features/bookkeeping/TaskStatusBadge/TaskStatusBadge'

type TasksYearsTabsProps = {
  isMobile: boolean
}

export const TasksYearsTabs = ({ isMobile }: TasksYearsTabsProps) => {
  const { date } = useGlobalDate()
  const { setMonthByPeriod } = useGlobalDatePeriodAlignedActions()
  const { formatDate } = useIntlFormatter()
  const emitLayerEvent = useEmitLayerEvent(LayerEventComponent.Tasks)

  const activeYear = date.getFullYear()

  const { yearStatuses } = useBookkeepingYearsStatus()
  const { data: periods } = useGetBookkeepingPeriods()

  const openYearEndTasksByYear = useMemo(() => new Map(
    periods
      ?.filter(isAnnualBookkeepingPeriod)
      .map(period => [period.year, getIncompleteTasks(period.tasks).length]),
  ), [periods])

  const setCurrentYear = (year: string) => {
    const currentMonth = getMonth(date)

    emitLayerEvent({
      type: LayerEventType.TaskYearSelected,
      version: 1,
      payload: { year: Number(year) },
    })

    setMonthByPeriod({
      monthNumber: currentMonth + 1,
      yearNumber: Number(year),
    })
  }

  const yearsList = useMemo(() => {
    return yearStatuses?.sort((a, b) => a.year - b.year)
      .map((y) => {
        const openTasksCount = (y.unresolvedTasks ?? 0) + (openYearEndTasksByYear.get(y.year) ?? 0)

        return {
          value: `${y.year}`,
          label: formatDate(new Date(y.year, 0, 1), DateFormat.Year),
          badge: openTasksCount > 0
            ? (
              <TaskStatusBadge
                status={BookkeepingPeriodStatus.IN_PROGRESS_AWAITING_CUSTOMER}
                tasksCount={openTasksCount}
                isMobile={isMobile}
              />
            )
            : null,

        }
      })
  }, [formatDate, yearStatuses, isMobile, openYearEndTasksByYear])

  return (
    <Tabs
      name='bookkeeping-year'
      options={yearsList}
      selected={activeYear.toString()}
      onChange={year => setCurrentYear(year.target.value)}
    />
  )
}
