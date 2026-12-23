import { createScopedDateStore } from '@providers/common/DateStore/createScopedDateStore'
import { useBusinessLedgerStartCutoffDateSafe } from '@providers/common/DateStore/useBusinessLedgerStartCutoffDateSafe'

export type { DateRange, DateSelectionMode } from '@utils/shared/date/dateRange'
export { clampToAfterLedgerStartCutoffDate, clampToPresentOrPast } from '@utils/shared/date/dateRange'

const {
  Provider: GlobalDateStoreProvider,
  useDate: useGlobalDate,
  useDateActions: useGlobalDateActions,
  useDateRange: useGlobalDateRange,
  useDateRangeActions: useGlobalDateRangeActions,
  useDatePreset: useGlobalDatePreset,
  useDatePresetActions: useGlobalDatePresetActions,
  usePeriodAlignedActions: useGlobalDatePeriodAlignedActions,
} = createScopedDateStore({ useLedgerStartCutoffDate: useBusinessLedgerStartCutoffDateSafe })

export {
  GlobalDateStoreProvider,
  useGlobalDate,
  useGlobalDateActions,
  useGlobalDatePeriodAlignedActions,
  useGlobalDatePreset,
  useGlobalDatePresetActions,
  useGlobalDateRange,
  useGlobalDateRangeActions,
}
