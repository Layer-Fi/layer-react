import { useMemo } from 'react'
import { endOfDay, startOfDay } from 'date-fns'

import { useBusinessLedgerStartCutoffDate } from '@hooks/features/business/useBusinessLedgerStartCutoffDate'

export function useBusinessDatePickerBounds(): { minDate: Date | null, maxDate: Date } {
  const rawLedgerStartCutoffDate = useBusinessLedgerStartCutoffDate()

  const minDate = useMemo(() => rawLedgerStartCutoffDate ? startOfDay(rawLedgerStartCutoffDate) : null, [rawLedgerStartCutoffDate])

  const maxDate = useMemo(() => endOfDay(new Date()), [])

  return useMemo(() => ({ minDate, maxDate }), [minDate, maxDate])
}
