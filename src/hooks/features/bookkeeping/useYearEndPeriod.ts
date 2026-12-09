import { useMemo } from 'react'

import { getIncompleteTasks } from '@utils/features/bookkeeping/bookkeepingTasksFilters'
import { isAnnualBookkeepingPeriod, isClosedBookkeepingPeriod, isMonthlyBookkeepingPeriod } from '@utils/features/bookkeeping/periods'
import { useGlobalDate } from '@providers/global/GlobalDateStore/GlobalDateStoreProvider'
import { useGetBookkeepingPeriods } from '@api/businesses/[business-id]/bookkeeping/periods-with-unified-tasks/get'
import { useIsYearEndSelected } from '@providers/features/bookkeeping/TasksPeriodSelectionStore/TasksPeriodSelectionStoreProvider'

export function useYearEndPeriod() {
  const { date } = useGlobalDate()
  const { data } = useGetBookkeepingPeriods()
  const isYearEndSelected = useIsYearEndSelected()

  const year = date.getFullYear()

  return useMemo(() => {
    const periodsInYear = data?.filter(period => period.year === year) ?? []
    const annualPeriod = periodsInYear.find(isAnnualBookkeepingPeriod)
    const closedMonthsCount = periodsInYear
      .filter(isMonthlyBookkeepingPeriod)
      .filter(isClosedBookkeepingPeriod)
      .length
    const isAvailable = (annualPeriod?.tasks.length ?? 0) > 0

    return {
      year,
      annualPeriod,
      isAvailable,
      // A year with no year-end tasks yet falls back to its months, so switching tabs never shows an empty year-end.
      isActive: isYearEndSelected && isAvailable,
      closedMonthsCount,
      openTasksCount: getIncompleteTasks(annualPeriod?.tasks ?? []).length,
    }
  }, [data, isYearEndSelected, year])
}
