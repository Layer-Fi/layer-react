import { useCallback, useMemo } from 'react'
import { getMonth, getYear, set } from 'date-fns'

import { LayerEventComponent, LayerEventType } from '@schemas/common/layerEvents'
import { BookkeepingPeriodStatus } from '@schemas/features/bookkeeping/bookkeepingPeriods'
import { getCompletedTasks } from '@utils/features/bookkeeping/bookkeepingTasksFilters'
import { isMonthlyBookkeepingPeriod } from '@utils/features/bookkeeping/periods'
import { DateFormat } from '@utils/shared/i18n/date/patterns'
import { useGlobalDate, useGlobalDatePeriodAlignedActions } from '@providers/global/GlobalDateStore/GlobalDateStoreProvider'
import { useEmitLayerEvent } from '@hooks/utils/events/useEmitLayerEvent'
import { useIntlFormatter } from '@hooks/utils/i18n/useIntlFormatter'
import { useGetBookkeepingPeriods } from '@api/businesses/[business-id]/bookkeeping/periods-with-unified-tasks/get'
import { useTasksPeriodSelectionActions } from '@providers/features/bookkeeping/TasksPeriodSelectionStore/TasksPeriodSelectionStoreProvider'
import { useYearEndPeriod } from '@hooks/features/bookkeeping/useYearEndPeriod'
import { TaskMonthTile } from '@features/bookkeeping/TasksMonthSelector/TaskMonthTile'
import { TaskYearEndTile } from '@features/bookkeeping/TasksMonthSelector/TaskYearEndTile'
import { type MonthData } from '@features/bookkeeping/TasksMonthSelector/types'

import './tasksMonthSelector.scss'

function useActiveYearBookkeepingPeriods() {
  const { date } = useGlobalDate()
  const { data } = useGetBookkeepingPeriods()

  const activeYear = getYear(date)

  const periodsInActiveYear = useMemo(() => {
    return data?.filter(isMonthlyBookkeepingPeriod).filter(period => period.year === activeYear)
  }, [data, activeYear])

  return { periodsInActiveYear }
}

type TasksMonthSelectorProps = {
  isMobile: boolean
}

function TasksMonthSelector({ isMobile }: TasksMonthSelectorProps) {
  const { date } = useGlobalDate()
  const { formatDate } = useIntlFormatter()
  const { setMonthByPeriod } = useGlobalDatePeriodAlignedActions()
  const emitLayerEvent = useEmitLayerEvent(LayerEventComponent.Tasks)

  const { periodsInActiveYear } = useActiveYearBookkeepingPeriods()
  const { selectMonth, selectYearEnd } = useTasksPeriodSelectionActions()
  const { isAvailable: isYearEndAvailable, isActive: isYearEndActive, closedMonthsCount, monthsCount, openTasksCount } = useYearEndPeriod()

  const activeMonthNumber = getMonth(date) + 1
  const activeYear = getYear(date)

  const handleMonthClick = useCallback((year: number, month: number) => {
    emitLayerEvent({
      type: LayerEventType.TaskMonthSelected,
      version: 1,
      payload: { year, month },
    })
    selectMonth()
    setMonthByPeriod({ yearNumber: year, monthNumber: month })
  }, [emitLayerEvent, selectMonth, setMonthByPeriod])

  const handleYearEndClick = useCallback(() => {
    emitLayerEvent({
      type: LayerEventType.TaskYearEndSelected,
      version: 1,
      payload: { year: activeYear },
    })
    selectYearEnd()
  }, [activeYear, emitLayerEvent, selectYearEnd])

  const monthsData = useMemo(() => {
    return Array.from({ length: 12 }, (_, index) => {
      const date = set(
        new Date(),
        { year: activeYear, month: index, date: 1, hours: 0, minutes: 0, seconds: 0, milliseconds: 0 },
      )

      const existingTaskData = periodsInActiveYear?.find(({ month }) => month === index + 1)
      const taskData = existingTaskData
        ? {
          ...existingTaskData,
          disabled: false,
        }
        : {
          year: activeYear,
          month: index + 1,
          tasks: [],
          status: BookkeepingPeriodStatus.BOOKKEEPING_NOT_ACTIVE,
          disabled: true,
        }

      const total = taskData.tasks?.length ?? 0

      return {
        monthStr: formatDate(date, DateFormat.MonthShort),
        date,
        completed: getCompletedTasks(taskData.tasks).length,
        total,
        ...taskData,
      } satisfies MonthData
    })
  }, [activeYear, formatDate, periodsInActiveYear])

  return (
    <div className='Layer__tasks-month-selector'>
      {monthsData?.map((monthData, idx) => {
        return (
          <TaskMonthTile
            key={idx}
            onClick={() => handleMonthClick(monthData.year, monthData.month)}
            data={monthData}
            active={!isYearEndActive && monthData.month === activeMonthNumber}
            disabled={monthData.disabled}
            isMobile={isMobile}
          />
        )
      })}
      <TaskYearEndTile
        year={activeYear}
        closedMonthsCount={closedMonthsCount}
        monthsCount={monthsCount}
        openTasksCount={openTasksCount}
        active={isYearEndActive}
        disabled={!isYearEndAvailable}
        isMobile={isMobile}
        onClick={handleYearEndClick}
      />
    </div>
  )
}

export { TasksMonthSelector }
