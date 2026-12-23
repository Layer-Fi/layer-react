import { useMemo } from 'react'

import { getLedgerStartCutoffDate } from '@utils/features/business/business'
import { useLayerContext } from '@providers/global/LayerContext/LayerContext'

export const useBusinessLedgerStartCutoffDate = () => {
  const { business } = useLayerContext()
  return useMemo(() => getLedgerStartCutoffDate(business), [business])
}
