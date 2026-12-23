import { type PropsWithChildren, type ReactNode, useCallback, useMemo } from 'react'

import { type DateSelectionMode, getEffectiveDateForMode, getEffectiveDateRangeForMode } from '@utils/shared/date/dateRange'
import { DatePreset, deriveDateRangeFromPreset, type SelectableDatePreset } from '@utils/shared/date/dateRangePresets'
import { buildDateStore, type MakeDateStoreOptions } from '@providers/common/DateStore/buildDateStore'
import { useStoreWithDateSelected } from '@providers/common/DateStore/useStoreWithDateSelected'
import { createScopedStore } from '@providers/common/store/createScopedStore'

type DateStoreApi = ReturnType<typeof buildDateStore>

/**
 * Supplied by the caller so this factory stays free of business/LayerContext knowledge.
 * `hasBusinessContext` distinguishes "the ledger start cutoff date is still loading" from "it can
 * never arrive here", which is the difference between the fallback and a thrown error.
 */
export type UseLedgerStartCutoffDate = () => {
  ledgerStartCutoffDate: Date | undefined
  hasBusinessContext: boolean
}

export type CreateScopedDateStoreOptions = MakeDateStoreOptions & {
  storeName?: string
  useLedgerStartCutoffDate: UseLedgerStartCutoffDate
}

type ProviderProps = PropsWithChildren<{
  fallback?: ReactNode
}>

type UseDateParams = {
  dateSelectionMode?: DateSelectionMode
}

type UseDateRangeParams = {
  dateSelectionMode: DateSelectionMode
}

export function createScopedDateStore({
  storeName = 'DateStore',
  initialDatePreset = DatePreset.ThisMonth,
  useLedgerStartCutoffDate,
}: CreateScopedDateStoreOptions) {
  const scopedStore = createScopedStore<DateStoreApi>({ storeName })

  function Provider({ children, fallback = null }: ProviderProps) {
    const { ledgerStartCutoffDate, hasBusinessContext } = useLedgerStartCutoffDate()
    const initialRange = deriveDateRangeFromPreset(initialDatePreset, ledgerStartCutoffDate)

    if (!initialRange && !hasBusinessContext) {
      throw new Error(
        'An AllTime date store must be mounted within a business context (below BusinessProvider).',
      )
    }

    if (!initialRange) {
      return <>{fallback}</>
    }

    return (
      <scopedStore.Provider
        createStore={() => buildDateStore({ initialRange, initialPreset: initialDatePreset })}
      >
        {children}
      </scopedStore.Provider>
    )
  }

  function useDate({ dateSelectionMode = 'full' }: UseDateParams = {}) {
    const store = scopedStore.useStoreApi()

    const rawDate = useStoreWithDateSelected(
      store,
      ({ endDate }) => endDate,
    )

    return useMemo(
      () => getEffectiveDateForMode(dateSelectionMode, { date: rawDate }),
      [dateSelectionMode, rawDate],
    )
  }

  function useDateActions() {
    const { ledgerStartCutoffDate } = useLedgerStartCutoffDate()
    const setDate = scopedStore.useSelector(
      ({ actions }) => actions.setDate,
    )

    return useMemo(
      () => ({
        setDate: (options: { date: Date }) => setDate({ ...options, ledgerStartCutoffDate }),
      }),
      [setDate, ledgerStartCutoffDate],
    )
  }

  function useDateRange({ dateSelectionMode }: UseDateRangeParams) {
    const store = scopedStore.useStoreApi()

    const rawStartDate = useStoreWithDateSelected(
      store,
      ({ startDate }) => startDate,
    )

    const rawEndDate = useStoreWithDateSelected(
      store,
      ({ endDate }) => endDate,
    )

    return useMemo(
      () =>
        getEffectiveDateRangeForMode(dateSelectionMode, {
          startDate: rawStartDate,
          endDate: rawEndDate,
        }),
      [dateSelectionMode, rawStartDate, rawEndDate],
    )
  }

  function useDatePreset() {
    return scopedStore.useSelector(({ preset }) => preset)
  }

  function useDateRangeActions() {
    const { ledgerStartCutoffDate } = useLedgerStartCutoffDate()

    const setDateRangeAction = scopedStore.useSelector(
      ({ actions }) => actions.setDateRange,
    )

    const setMonthAction = scopedStore.useSelector(
      ({ actions }) => actions.setMonth,
    )

    const setYearAction = scopedStore.useSelector(
      ({ actions }) => actions.setYear,
    )

    const setDateRange = useCallback(
      (options: { startDate: Date, endDate: Date }) => setDateRangeAction({ ...options, ledgerStartCutoffDate }),
      [setDateRangeAction, ledgerStartCutoffDate],
    )

    const setMonth = useCallback(
      (options: { startDate: Date }) => setMonthAction({ ...options, ledgerStartCutoffDate }),
      [setMonthAction, ledgerStartCutoffDate],
    )

    const setYear = useCallback(
      (options: { startDate: Date }) => setYearAction({ ...options, ledgerStartCutoffDate }),
      [setYearAction, ledgerStartCutoffDate],
    )

    return useMemo(
      () => ({ setDateRange, setMonth, setYear }),
      [setDateRange, setMonth, setYear],
    )
  }

  function useDatePresetActions() {
    const { ledgerStartCutoffDate } = useLedgerStartCutoffDate()

    const setDatePresetAction = scopedStore.useSelector(
      ({ actions }) => actions.setDatePreset,
    )

    const setDatePreset = useCallback(
      (options: { datePreset: SelectableDatePreset }) => setDatePresetAction({ ...options, ledgerStartCutoffDate }),
      [setDatePresetAction, ledgerStartCutoffDate],
    )

    return useMemo(
      () => ({ setDatePreset }),
      [setDatePreset],
    )
  }

  function usePeriodAlignedActions() {
    const { ledgerStartCutoffDate } = useLedgerStartCutoffDate()
    const setMonthByPeriod = scopedStore.useSelector(
      ({ actions }) => actions.setMonthByPeriod,
    )

    return useMemo(
      () => ({
        setMonthByPeriod: (options: { monthNumber: number, yearNumber: number }) =>
          setMonthByPeriod({ ...options, ledgerStartCutoffDate }),
      }),
      [setMonthByPeriod, ledgerStartCutoffDate],
    )
  }

  return {
    Provider,
    useDate,
    useDateActions,
    useDateRange,
    useDateRangeActions,
    useDatePreset,
    useDatePresetActions,
    usePeriodAlignedActions,
  }
}
