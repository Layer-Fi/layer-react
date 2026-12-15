import { useTranslation } from 'react-i18next'

import { useSelectedLedgerEntrySource } from '@providers/features/unifiedReports/UnifiedReportStore/UnifiedReportStoreProvider'
import { VStack } from '@ui/Stack/Stack'
import { LedgerEntryDetailField } from '@blocks/LedgerEntry/LedgerEntryDetailField/LedgerEntryDetailField'
import { LedgerEntryDetailSection } from '@blocks/LedgerEntry/LedgerEntryDetailSection/LedgerEntryDetailSection'
import { LedgerEntrySourceDetailView } from '@blocks/LedgerEntry/LedgerEntrySourceDetailView/LedgerEntrySourceDetailView'
import { LedgerEntrySourceLink } from '@blocks/LedgerEntry/LedgerEntrySourceLink/LedgerEntrySourceLink'
import { UnifiedReportBreadcrumbHeader } from '@features/unifiedReports/UnifiedReportBreadcrumbHeader/UnifiedReportBreadcrumbHeader'

export const UnifiedReportLedgerEntrySourceDetail = () => {
  const { t } = useTranslation()
  const { selectedLedgerEntrySource, closeLedgerEntrySource } = useSelectedLedgerEntrySource()

  if (!selectedLedgerEntrySource) return null

  return (
    <VStack>
      <UnifiedReportBreadcrumbHeader subtitle={selectedLedgerEntrySource.displayDescription} onBack={closeLedgerEntrySource} />
      <VStack pi='lg' pb='lg'>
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
