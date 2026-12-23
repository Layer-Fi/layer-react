import {
  endOfDay,
  endOfMonth, endOfQuarter, endOfYear,
  min,
  startOfDay, startOfMonth, startOfQuarter, startOfYear,
  subMonths, subQuarters, subYears,
} from 'date-fns'

import { clampToAfterLedgerStartCutoffDate, clampToPresentOrPast, type DateRange, isSameCalendarDayRange } from '@utils/shared/date/dateRange'
import { unsafeAssertUnreachable } from '@utils/shared/switch/assertUnreachable'

export enum Period {
  Month = 'Month',
  Quarter = 'Quarter',
  Year = 'Year',
}

export enum DatePreset {
  ThisMonth = 'ThisMonth',
  LastMonth = 'LastMonth',
  ThisQuarter = 'ThisQuarter',
  LastQuarter = 'LastQuarter',
  ThisYear = 'ThisYear',
  LastYear = 'LastYear',
  /** Spans the ledger start cutoff date to the present; requires the business context to resolve. */
  AllTime = 'AllTime',
  /** Set by the store when a range matches no other preset; not directly selectable. */
  Custom = 'Custom',
}

// A date preset that can be computed relative to the current date `now`.
export type RelativeDatePreset = Exclude<DatePreset, DatePreset.Custom | DatePreset.AllTime>
// A date preset that can be selected directly by the user.
export type SelectableDatePreset = Exclude<DatePreset, DatePreset.Custom>

/* Range calculation */

export function rangeForPeriod(period: Period, referenceDate: Date): DateRange {
  switch (period) {
    case Period.Month:
      return { startDate: startOfMonth(referenceDate), endDate: endOfMonth(referenceDate) }
    case Period.Quarter:
      return { startDate: startOfQuarter(referenceDate), endDate: endOfQuarter(referenceDate) }
    case Period.Year:
      return { startDate: startOfYear(referenceDate), endDate: endOfYear(referenceDate) }
    default:
      return unsafeAssertUnreachable({ value: period, message: `Unhandled period: ${String(period)}` })
  }
}

export function rangeForRelativePreset(preset: RelativeDatePreset, now: Date = new Date()): DateRange {
  switch (preset) {
    case DatePreset.ThisMonth:
      return rangeForPeriod(Period.Month, now)
    case DatePreset.LastMonth:
      return rangeForPeriod(Period.Month, subMonths(now, 1))
    case DatePreset.ThisQuarter:
      return rangeForPeriod(Period.Quarter, now)
    case DatePreset.LastQuarter:
      return rangeForPeriod(Period.Quarter, subQuarters(now, 1))
    case DatePreset.ThisYear:
      return rangeForPeriod(Period.Year, now)
    case DatePreset.LastYear:
      return rangeForPeriod(Period.Year, subYears(now, 1))
    default:
      return unsafeAssertUnreachable({ value: preset, message: `Unhandled preset: ${String(preset)}` })
  }
}

export function rangeForAllTime(ledgerStartCutoffDate: Date, now: Date = new Date()): DateRange {
  return {
    startDate: min([startOfDay(ledgerStartCutoffDate), startOfDay(now)]),
    endDate: endOfDay(now),
  }
}

export function deriveDateRangeFromPreset(
  preset: SelectableDatePreset,
  ledgerStartCutoffDate?: Date,
): DateRange | null {
  if (preset === DatePreset.AllTime) {
    return ledgerStartCutoffDate ? rangeForAllTime(ledgerStartCutoffDate) : null
  }
  return rangeForRelativePreset(preset)
}

/* Range → preset matching */

function clampRangeToValid(range: DateRange, ledgerStartCutoffDate?: Date | null): DateRange {
  const startDate = startOfDay(range.startDate)
  const endDate = endOfDay(range.endDate)

  return {
    startDate: ledgerStartCutoffDate ? clampToAfterLedgerStartCutoffDate(startDate, startOfDay(ledgerStartCutoffDate)) : startDate,
    endDate: clampToPresentOrPast(endDate),
  }
}

// First match wins.
const PRESET_MATCH_ORDER = [
  DatePreset.ThisMonth,
  DatePreset.LastMonth,
  DatePreset.ThisQuarter,
  DatePreset.LastQuarter,
  DatePreset.ThisYear,
  DatePreset.LastYear,
  DatePreset.AllTime,
] as const satisfies readonly SelectableDatePreset[]

function rangeMatchesPreset(range: DateRange, preset: SelectableDatePreset, ledgerStartCutoffDate?: Date): boolean {
  const presetRange = deriveDateRangeFromPreset(preset, ledgerStartCutoffDate)
  // AllTime without a ledger start cutoff date has no concrete range, so it can't match.
  if (presetRange === null) return false
  return isSameCalendarDayRange(clampRangeToValid(range, ledgerStartCutoffDate), clampRangeToValid(presetRange, ledgerStartCutoffDate))
}

export function derivePresetFromDateRange(
  input: DateRange,
  previousPreset: DatePreset | null = null,
  ledgerStartCutoffDate?: Date,
): DatePreset {
  if (
    previousPreset !== null
    && previousPreset !== DatePreset.Custom
    && rangeMatchesPreset(input, previousPreset, ledgerStartCutoffDate)
  ) {
    return previousPreset
  }

  return PRESET_MATCH_ORDER.find(preset => rangeMatchesPreset(input, preset, ledgerStartCutoffDate)) ?? DatePreset.Custom
}
