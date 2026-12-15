import { useTranslation } from 'react-i18next'

import { createLegacyClassNames } from '@utils/shared/styles/legacyClassNames'
import { useSelectedLedgerEntrySource } from '@providers/features/unifiedReports/UnifiedReportStore/UnifiedReportStoreProvider'
import { BackButton } from '@ui/Button/BackButton'
import { HStack, VStack } from '@ui/Stack/Stack'
import { Span } from '@ui/Typography/Text'
import { LedgerEntryDetailField } from '@blocks/LedgerEntry/LedgerEntryDetailField/LedgerEntryDetailField'
import { LedgerEntryDetailSection } from '@blocks/LedgerEntry/LedgerEntryDetailSection/LedgerEntryDetailSection'
import { LedgerEntrySourceDetailView } from '@blocks/LedgerEntry/LedgerEntrySourceDetailView/LedgerEntrySourceDetailView'
import { LedgerEntrySourceLink } from '@blocks/LedgerEntry/LedgerEntrySourceLink/LedgerEntrySourceLink'
import { UnifiedReportDetailBreadcrumb } from '@features/unifiedReports/UnifiedReportDetailBreadcrumb/UnifiedReportDetailBreadcrumb'

const legacyClassNames = createLegacyClassNames({
  Layer__UnifiedReports__DetailHeader: 'Layer__UnifiedReport__DetailHeader',
})

export const UnifiedReportLedgerEntrySourceDetail = () => {
  const { t } = useTranslation()
  const { selectedLedgerEntrySource, closeLedgerEntrySource } = useSelectedLedgerEntrySource()

  if (!selectedLedgerEntrySource) return null

  return (
    <VStack>
      <HStack pb='lg' pi='lg' gap='sm' align='center' className={legacyClassNames('Layer__UnifiedReports__DetailHeader')}>
        <BackButton onPress={closeLedgerEntrySource} />
        <VStack gap='3xs'>
          <UnifiedReportDetailBreadcrumb />
          <Span size='sm' variant='subtle'>{selectedLedgerEntrySource.displayDescription}</Span>
        </VStack>
      </HStack>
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
