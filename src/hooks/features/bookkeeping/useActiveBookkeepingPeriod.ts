import { useMemo } from 'react'

import { isMonthlyBookkeepingPeriod } from '@utils/features/bookkeeping/periods'
import { useGlobalDate } from '@providers/global/GlobalDateStore/GlobalDateStoreProvider'
import { useGetBookkeepingPeriods } from '@api/businesses/[business-id]/bookkeeping/periods-with-unified-tasks/get'

export function useActiveBookkeepingPeriod() {
  const { date } = useGlobalDate()
  const { data, isLoading } = useGetBookkeepingPeriods()

  const currentMonth = date.getMonth() + 1
  const currentYear = date.getFullYear()

  const activePeriod = useMemo(
    () => data?.filter(isMonthlyBookkeepingPeriod).find(period => currentYear === period.year && currentMonth === period.month),
    [data, currentMonth, currentYear],
  )

  return { activePeriod, isLoading }
}
