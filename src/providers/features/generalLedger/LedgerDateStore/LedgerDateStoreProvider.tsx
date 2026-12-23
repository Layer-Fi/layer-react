import { DatePreset } from '@utils/shared/date/dateRangePresets'
import { createScopedDateStore } from '@providers/common/DateStore/createScopedDateStore'
import { useBusinessLedgerStartCutoffDateSafe } from '@providers/common/DateStore/useBusinessLedgerStartCutoffDateSafe'

/**
 * Date store scoped to the General Ledger, defaulting to `AllTime`. Resolving
 * `AllTime` needs the ledger start cutoff date, so mount the Provider below
 * `BusinessProvider` and give it a `fallback`.
 */
const {
  Provider: LedgerDateStoreProvider,
  useDateRange: useLedgerDateRange,
  useDateRangeActions: useLedgerDateRangeActions,
  useDatePreset: useLedgerDatePreset,
  useDatePresetActions: useLedgerDatePresetActions,
} = createScopedDateStore({
  initialDatePreset: DatePreset.AllTime,
  storeName: 'LedgerDateStore',
  useLedgerStartCutoffDate: useBusinessLedgerStartCutoffDateSafe,
})

export {
  LedgerDateStoreProvider,
  useLedgerDatePreset,
  useLedgerDatePresetActions,
  useLedgerDateRange,
  useLedgerDateRangeActions,
}
