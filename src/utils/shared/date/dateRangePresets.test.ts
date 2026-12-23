import { endOfMonth, endOfQuarter, endOfYear, startOfDay, startOfMonth, startOfQuarter, startOfYear, subDays } from 'date-fns'
import { describe, expect, it } from 'vitest'

import {
  DatePreset,
  deriveDateRangeFromPreset,
  derivePresetFromDateRange,
  Period,
  rangeForAllTime,
  rangeForPeriod,
  rangeForRelativePreset,
} from '@utils/shared/date/dateRangePresets'

import { setupFakeSystemTime } from '@testUtils/dates/fakeSystemTime'
import {
  CURRENT_YEAR_TO_DATE,
  END_OF_TODAY,
  NOW,
  PREVIOUS_MONTH_RANGE,
  SIX_MONTHS_AFTER_NOW,
  THREE_MONTHS_BEFORE_NOW,
  TWO_YEARS_BEFORE_NOW,
} from '@testUtils/dates/fixedDates'

setupFakeSystemTime(NOW)

describe('rangeForPeriod', () => {
  it('returns the month containing the reference date', () => {
    expect(rangeForPeriod(Period.Month, THREE_MONTHS_BEFORE_NOW)).toEqual({
      startDate: startOfMonth(THREE_MONTHS_BEFORE_NOW),
      endDate: endOfMonth(THREE_MONTHS_BEFORE_NOW),
    })
  })

  it('returns the quarter containing the reference date', () => {
    expect(rangeForPeriod(Period.Quarter, THREE_MONTHS_BEFORE_NOW)).toEqual({
      startDate: startOfQuarter(THREE_MONTHS_BEFORE_NOW),
      endDate: endOfQuarter(THREE_MONTHS_BEFORE_NOW),
    })
  })

  it('returns the year containing the reference date', () => {
    expect(rangeForPeriod(Period.Year, TWO_YEARS_BEFORE_NOW)).toEqual({
      startDate: startOfYear(TWO_YEARS_BEFORE_NOW),
      endDate: endOfYear(TWO_YEARS_BEFORE_NOW),
    })
  })
})

describe('rangeForRelativePreset', () => {
  it('returns the current month for ThisMonth', () => {
    expect(rangeForRelativePreset(DatePreset.ThisMonth)).toEqual({
      startDate: startOfMonth(NOW),
      endDate: endOfMonth(NOW),
    })
  })

  it('returns the current year for ThisYear', () => {
    expect(rangeForRelativePreset(DatePreset.ThisYear)).toEqual({
      startDate: startOfYear(NOW),
      endDate: endOfYear(NOW),
    })
  })
})

describe('rangeForAllTime', () => {
  it('spans the ledger start cutoff date (start of day) through the end of today', () => {
    const ledgerStartCutoffDate = new Date(2024, 2, 10, 8, 30)

    expect(rangeForAllTime(ledgerStartCutoffDate)).toEqual({
      startDate: new Date(2024, 2, 10),
      endDate: END_OF_TODAY,
    })
  })

  it('clamps the start date to today when the ledger start cutoff date is in the future', () => {
    expect(rangeForAllTime(SIX_MONTHS_AFTER_NOW)).toEqual({
      startDate: startOfDay(NOW),
      endDate: END_OF_TODAY,
    })
  })
})

describe('deriveDateRangeFromPreset', () => {
  it('resolves a relative preset without needing a ledger start cutoff date', () => {
    expect(deriveDateRangeFromPreset(DatePreset.ThisYear)).toEqual(rangeForRelativePreset(DatePreset.ThisYear))
  })

  it('resolves AllTime when a ledger start cutoff date is available', () => {
    const ledgerStartCutoffDate = new Date(2024, 2, 10)

    expect(deriveDateRangeFromPreset(DatePreset.AllTime, ledgerStartCutoffDate)).toEqual(rangeForAllTime(ledgerStartCutoffDate))
  })

  it('returns null for AllTime without a ledger start cutoff date (defer rather than guess a range)', () => {
    expect(deriveDateRangeFromPreset(DatePreset.AllTime)).toBeNull()
  })
})

describe('derivePresetFromDateRange', () => {
  it('detects a year-to-date range as ThisYear', () => {
    expect(derivePresetFromDateRange(CURRENT_YEAR_TO_DATE)).toBe(DatePreset.ThisYear)
  })

  it('detects a previous-month range as LastMonth', () => {
    expect(derivePresetFromDateRange(PREVIOUS_MONTH_RANGE)).toBe(DatePreset.LastMonth)
  })

  it('detects an AllTime range when given the ledger start cutoff date', () => {
    const ledgerStartCutoffDate = new Date(2024, 2, 10)
    const range = rangeForAllTime(ledgerStartCutoffDate)

    expect(derivePresetFromDateRange(range, null, ledgerStartCutoffDate)).toBe(DatePreset.AllTime)
  })

  it('returns Custom for a ledger-start-cutoff-spanning range when the ledger start cutoff date is unavailable', () => {
    expect(derivePresetFromDateRange({ startDate: TWO_YEARS_BEFORE_NOW, endDate: NOW })).toBe(DatePreset.Custom)
  })

  it('respects a matching previous preset', () => {
    const range = rangeForRelativePreset(DatePreset.ThisMonth)

    expect(derivePresetFromDateRange(range, DatePreset.ThisMonth)).toBe(DatePreset.ThisMonth)
  })

  it('returns Custom for a range that matches no preset', () => {
    const range = { startDate: subDays(NOW, 3), endDate: NOW }

    expect(derivePresetFromDateRange(range)).toBe(DatePreset.Custom)
  })

  // When a business activates on a period boundary (e.g. Jan 1), its AllTime range
  // coincides with ThisYear. AllTime is matched only after the periodic presets, so
  // the more specific ThisYear wins rather than the range being reported as AllTime.
  it('prefers a periodic preset over AllTime when the ledger start cutoff date is a period boundary', () => {
    const ledgerStartCutoffDate = startOfYear(NOW)
    const range = rangeForAllTime(ledgerStartCutoffDate)

    expect(derivePresetFromDateRange(range, null, ledgerStartCutoffDate)).toBe(DatePreset.ThisYear)
  })

  // ...unless AllTime was the explicit prior selection, in which case it stays sticky.
  it('keeps an explicitly selected AllTime sticky over an equivalent periodic preset', () => {
    const ledgerStartCutoffDate = startOfYear(NOW)
    const range = rangeForAllTime(ledgerStartCutoffDate)

    expect(derivePresetFromDateRange(range, DatePreset.AllTime, ledgerStartCutoffDate)).toBe(DatePreset.AllTime)
  })
})
