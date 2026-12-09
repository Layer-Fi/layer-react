import { useMemo } from 'react'

import { useActiveBookkeepingPeriod } from '@hooks/features/bookkeeping/useActiveBookkeepingPeriod'
import { useYearEndPeriod } from '@hooks/features/bookkeeping/useYearEndPeriod'

/** The period the Tasks summary and list show: the year-end period when it is selected, else the global month. */
export function useSelectedTasksPeriod() {
  const { activePeriod } = useActiveBookkeepingPeriod()
  const { isActive: isYearEndActive, annualPeriod, year } = useYearEndPeriod()

  return useMemo(
    () => ({ isYearEndActive, year, period: isYearEndActive ? annualPeriod : activePeriod }),
    [activePeriod, annualPeriod, isYearEndActive, year],
  )
}
