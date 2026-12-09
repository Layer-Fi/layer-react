import { useMemo } from 'react'
import { getYear } from 'date-fns'

import { type UnifiedAskFormTask } from '@schemas/features/bookkeeping/businessTasks/unifiedAskFormTask'
import { isIncompleteTask } from '@utils/features/bookkeeping/bookkeepingTasksFilters'
import { isAnnualBookkeepingPeriod, isMonthlyBookkeepingPeriod } from '@utils/features/bookkeeping/periods'
import { getActivationDate } from '@utils/features/business/business'
import { useLayerContext } from '@providers/global/LayerContext/LayerContext'
import { useGetBookkeepingPeriods } from '@api/businesses/[business-id]/bookkeeping/periods-with-unified-tasks/get'

export const useBookkeepingYearsStatus = () => {
  const { business } = useLayerContext()
  const activationDate = getActivationDate(business)

  const { data: allPeriods, isLoading } = useGetBookkeepingPeriods()
  const data = useMemo(() => allPeriods?.filter(isMonthlyBookkeepingPeriod), [allPeriods])

  const yearStatuses = useMemo(() => {
    const startYear = getYear(activationDate ?? new Date())
    const currentYear: number = new Date().getFullYear()
    const count: number = currentYear - startYear + 1

    return Array.from({ length: count }, (_, index) => ({ year: startYear + index }))
      .map(({ year }) => {
        const tasks = data
          ?.filter(period => period.year === year)
          .reduce((acc, period) => acc.concat(period.tasks), [] as Array<UnifiedAskFormTask>)

        const unresolvedTaskCount = tasks?.filter(task => isIncompleteTask(task)).length
        const yearEndTasks = allPeriods?.find(period => isAnnualBookkeepingPeriod(period) && period.year === year)?.tasks ?? []

        return {
          year,
          tasks,
          unresolvedTasks: unresolvedTaskCount,
          completed: unresolvedTaskCount === 0,
          unresolvedYearEndTasks: yearEndTasks.filter(task => isIncompleteTask(task)).length,
        }
      })
      .filter(({ year }) => data?.some(period => period.year === year))
      .sort((a, b) => b.year - a.year)
  }, [activationDate, allPeriods, data])

  const earliestIncompletePeriod = useMemo(() => [...(data ?? [])]
    .sort((a, b) => {
      if (a.year === b.year) {
        return a.month - b.month
      }

      return a.year - b.year
    })
    .find(period => period.tasks.some(task => isIncompleteTask(task))),
  [data])

  // yearStatuses is sorted newest-first; the banner and its navigation target both use the oldest backlog year.
  const anyPreviousYearIncomplete = yearStatuses
    ?.filter(year => !year.completed && year.year < new Date().getFullYear())
    .at(-1)

  return {
    yearStatuses,
    anyPreviousYearIncomplete,
    earliestIncompletePeriod,
    isLoading,
  }
}
