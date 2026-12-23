import type { DateRange } from '@utils/shared/date/dateRange'
import type { DatePreset, SelectableDatePreset } from '@utils/shared/date/dateRangePresets'

export type DateRangeWithPreset = DateRange & { preset: DatePreset }

export type DateActions = {
  /** Sets an explicit date range; the preset it represents is derived. */
  setDateRange: (options: { startDate: Date, endDate: Date, ledgerStartCutoffDate?: Date }) => DateRangeWithPreset
  /** Sets an explicit date preset; the concrete date range is derived. */
  setDatePreset: (options: { datePreset: SelectableDatePreset, ledgerStartCutoffDate?: Date }) => DateRangeWithPreset
  setDate: (options: { date: Date, ledgerStartCutoffDate?: Date }) => DateRangeWithPreset
  setMonth: (options: { startDate: Date, ledgerStartCutoffDate?: Date }) => DateRangeWithPreset
  setYear: (options: { startDate: Date, ledgerStartCutoffDate?: Date }) => DateRangeWithPreset
  setMonthByPeriod: (options: { monthNumber: number, yearNumber: number, ledgerStartCutoffDate?: Date }) => DateRangeWithPreset
}

export type DateStore = DateRangeWithPreset & { actions: DateActions }
