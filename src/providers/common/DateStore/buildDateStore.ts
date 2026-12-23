import { createStore } from 'zustand'

import type { DateRange } from '@utils/shared/date/dateRange'
import { getDateRange, maybeInvertDateRange } from '@utils/shared/date/dateRange'
import { type DatePreset, deriveDateRangeFromPreset, derivePresetFromDateRange, type SelectableDatePreset } from '@utils/shared/date/dateRangePresets'
import type { DateRangeWithPreset, DateStore } from '@providers/common/DateStore/types'

export type MakeDateStoreOptions = {
  initialDatePreset?: SelectableDatePreset
}

export type BuildDateStoreOptions = {
  initialRange: DateRange
  initialPreset: DatePreset
}

export function buildDateStore({ initialRange, initialPreset }: BuildDateStoreOptions) {
  return createStore<DateStore>((set, get) => {
    const setDateRangeWithPreset = (range: DateRange, preset: DatePreset): DateRangeWithPreset => {
      const next = { startDate: range.startDate, endDate: range.endDate, preset }
      set(next)
      return next
    }
    const setDateRangeWithDerivedPreset = (dateRange: DateRange, ledgerStartCutoffDate?: Date): DateRangeWithPreset => {
      const derivedPreset = derivePresetFromDateRange(dateRange, get().preset, ledgerStartCutoffDate)
      return setDateRangeWithPreset(dateRange, derivedPreset)
    }

    const setDateRange = (
      { startDate, endDate, ledgerStartCutoffDate }: { startDate: Date, endDate: Date, ledgerStartCutoffDate?: Date },
    ): DateRangeWithPreset => {
      const effectiveDateRange = getDateRange({ mode: 'full', ...maybeInvertDateRange({ startDate, endDate }) })
      return setDateRangeWithDerivedPreset(effectiveDateRange, ledgerStartCutoffDate)
    }

    const setDate = ({ date, ledgerStartCutoffDate }: { date: Date, ledgerStartCutoffDate?: Date }): DateRangeWithPreset => {
      const monthRange = getDateRange({ mode: 'month', endDate: date })
      const fullRange = getDateRange({ mode: 'full', startDate: date, endDate: date })

      const startOfMonth = monthRange.startDate
      const clampedEndDate = fullRange.endDate
      const effectiveDateRange = { startDate: startOfMonth, endDate: clampedEndDate }

      return setDateRangeWithDerivedPreset(effectiveDateRange, ledgerStartCutoffDate)
    }

    const setMonth = ({ startDate, ledgerStartCutoffDate }: { startDate: Date, ledgerStartCutoffDate?: Date }): DateRangeWithPreset => {
      const effectiveDateRange = getDateRange({ mode: 'month', endDate: startDate })
      return setDateRangeWithDerivedPreset(effectiveDateRange, ledgerStartCutoffDate)
    }

    const setYear = ({ startDate, ledgerStartCutoffDate }: { startDate: Date, ledgerStartCutoffDate?: Date }): DateRangeWithPreset => {
      const effectiveDateRange = getDateRange({ mode: 'year', endDate: startDate })
      return setDateRangeWithDerivedPreset(effectiveDateRange, ledgerStartCutoffDate)
    }

    const setMonthByPeriod = (
      { monthNumber, yearNumber, ledgerStartCutoffDate }: { monthNumber: number, yearNumber: number, ledgerStartCutoffDate?: Date },
    ): DateRangeWithPreset => {
      const monthIndex = Math.min(Math.max(monthNumber, 1), 12) - 1
      const firstDayOfMonth = new Date(yearNumber, monthIndex, 1)
      return setMonth({ startDate: firstDayOfMonth, ledgerStartCutoffDate })
    }

    const setDatePreset = (
      { datePreset, ledgerStartCutoffDate }: { datePreset: SelectableDatePreset, ledgerStartCutoffDate?: Date },
    ): DateRangeWithPreset => {
      const derivedDateRange = deriveDateRangeFromPreset(datePreset, ledgerStartCutoffDate)
      // No-op while the ledger start cutoff date is still loading
      if (derivedDateRange === null) return { ...get() }
      return setDateRangeWithPreset(getDateRange({ mode: 'full', ...derivedDateRange }), datePreset)
    }

    return {
      ...getDateRange({ mode: 'full', ...initialRange }),
      preset: initialPreset,

      actions: {
        setDate,
        setDateRange,
        setMonth,
        setYear,
        setMonthByPeriod,
        setDatePreset,
      },
    }
  })
}
