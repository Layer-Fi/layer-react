import { useContext, useMemo } from 'react'

import { getLedgerStartCutoffDate } from '@utils/features/business/business'
import { LayerContext } from '@providers/global/LayerContext/LayerContext'
import type { UseLedgerStartCutoffDate } from '@providers/common/DateStore/createScopedDateStore'

/**
 * Unlike `useBusinessLedgerStartCutoffDate`, tolerates a missing `LayerContext` — the global date
 * store is mounted above `BusinessProvider`, so there is no business to read there.
 */
export const useBusinessLedgerStartCutoffDateSafe: UseLedgerStartCutoffDate = () => {
  const context = useContext(LayerContext)
  const business = context?.business

  const ledgerStartCutoffDate = useMemo(() => getLedgerStartCutoffDate(business), [business])

  return useMemo(
    () => ({ ledgerStartCutoffDate, hasBusinessContext: context !== undefined }),
    [ledgerStartCutoffDate, context],
  )
}
