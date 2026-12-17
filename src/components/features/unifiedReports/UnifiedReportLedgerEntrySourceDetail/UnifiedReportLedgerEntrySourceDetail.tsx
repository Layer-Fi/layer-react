import { useTranslation } from 'react-i18next'

import { useSizeClass } from '@hooks/utils/size/useWindowSize'
import { useSelectedLedgerEntrySource } from '@providers/features/unifiedReports/UnifiedReportStore/UnifiedReportStoreProvider'
import { VStack } from '@ui/Stack/Stack'
import { LedgerEntryDetailField } from '@blocks/LedgerEntry/LedgerEntryDetailField/LedgerEntryDetailField'
import { LedgerEntryDetailSection } from '@blocks/LedgerEntry/LedgerEntryDetailSection/LedgerEntryDetailSection'
import { LedgerEntrySourceDetailView } from '@blocks/LedgerEntry/LedgerEntrySourceDetailView/LedgerEntrySourceDetailView'
import { LedgerEntrySourceLink } from '@blocks/LedgerEntry/LedgerEntrySourceLink/LedgerEntrySourceLink'
import { JournalEntryDetailHeader } from '@features/generalLedger/JournalEntryDetailHeader/JournalEntryDetailHeader'

export const UnifiedReportLedgerEntrySourceDetail = () => {
  const { t } = useTranslation()
  const { isMobile } = useSizeClass()
  const { selectedLedgerEntrySource, closeLedgerEntrySource } = useSelectedLedgerEntrySource()

  if (!selectedLedgerEntrySource) return null

  // The section pads itself by container width, which the 480px desktop sidebar already narrows.
  const padding = isMobile ? 'lg' : undefined

  return (
    <VStack>
      <JournalEntryDetailHeader title={selectedLedgerEntrySource.entityName} onClose={closeLedgerEntrySource} />
      <VStack pi={padding} pb={padding}>
        <LedgerEntryDetailSection title={t('unifiedReports:UnifiedReportLedgerEntrySourceDetail.label.transaction_source', 'Transaction source')}>
          <LedgerEntryDetailField label={t('common:label.source', 'Source')}>
            <LedgerEntrySourceLink source={selectedLedgerEntrySource} />
          </LedgerEntryDetailField>
          <LedgerEntrySourceDetailView source={selectedLedgerEntrySource} />
        </LedgerEntryDetailSection>
      </VStack>
    </VStack>
  )
}
