import { type ReactNode, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import type { UnifiedReportsInitialState } from '@internal-types/features/unifiedReports/initialState'
import type { UnifiedReportNavigationVariant } from '@internal-types/features/unifiedReports/navigationVariant'
import { BannerPlacement } from '@schemas/features/campaignBanners/bannerPlacement'
import { createLegacyClassNames } from '@utils/shared/styles/legacyClassNames'
import type { DateSelectionMode } from '@providers/global/GlobalDateStore/GlobalDateStoreProvider'
import { InAppLinkProvider, type LinkingMetadata } from '@providers/common/InAppLink/InAppLinkContext'
import { useSizeClass } from '@hooks/utils/size/useWindowSize'
import { UnifiedReportStoreProvider, useSelectedLedgerEntrySource } from '@providers/features/unifiedReports/UnifiedReportStore/UnifiedReportStoreProvider'
import { HStack, VStack } from '@ui/Stack/Stack'
import { Panel } from '@blocks/Layout/View/Panel/Panel'
import { View } from '@blocks/Layout/View/View'
import { ExpandableDataTableProvider } from '@blocks/Table/ExpandableDataTable/ExpandableDataTableProvider'
import { CampaignBanners } from '@features/campaignBanners/CampaignBanners/CampaignBanners'
import { UnifiedReportLedgerEntrySourceDetail } from '@features/unifiedReports/UnifiedReportLedgerEntrySourceDetail/UnifiedReportLedgerEntrySourceDetail'
import { UnifiedReportsNavigationSidebar } from '@features/unifiedReports/UnifiedReportsNavigationSidebar/UnifiedReportsNavigationSidebar'
import { UnifiedReportTable } from '@features/unifiedReports/UnifiedReportTable/UnifiedReportTable'
import { UnifiedReportTableHeader } from '@features/unifiedReports/UnifiedReportTableHeader/UnifiedReportTableHeader'

import './unifiedReports.scss'

const legacyClassNames = createLegacyClassNames({
  Layer__UnifiedReports: 'Layer__UnifiedReport',
  Layer__UnifiedReports__Body: 'Layer__UnifiedReport__Body',
  Layer__UnifiedReports__Sidebar: 'Layer__UnifiedReport__Sidebar',
  Layer__UnifiedReports__Content: 'Layer__UnifiedReport__Content',
})

type UnifiedReportProps = {
  dateSelectionMode?: DateSelectionMode
  navigationVariant?: UnifiedReportNavigationVariant
  showTitle?: boolean
  /** Report to land on instead of the server default; applied once, when the report configuration loads. */
  initialState?: UnifiedReportsInitialState
  /** Renders a link to the consumer's own page for a line item's source, shown in the source detail panel. */
  renderInAppLink?: (source: LinkingMetadata) => ReactNode
}

const UnifiedReportContent = ({
  navigationVariant = 'sidebar',
  showTitle = true,
}: Pick<UnifiedReportProps, 'navigationVariant' | 'showTitle'>) => {
  const { t } = useTranslation()
  const { isDesktop } = useSizeClass()
  const { selectedLedgerEntrySource } = useSelectedLedgerEntrySource()
  const contentRef = useRef<HTMLDivElement>(null)

  return (
    <View
      notification={<CampaignBanners placement={BannerPlacement.REPORTS} />}
      title={t('views:UnifiedReports.label.reports', 'Reports')}
      showHeader={showTitle}
      viewClassName={legacyClassNames('Layer__UnifiedReports')}
    >
      <HStack className={legacyClassNames('Layer__UnifiedReports__Body')}>
        {isDesktop && navigationVariant === 'sidebar' && (
          <VStack className={legacyClassNames('Layer__UnifiedReports__Sidebar')}>
            <UnifiedReportsNavigationSidebar />
          </VStack>
        )}
        <VStack fluid ref={contentRef} className={legacyClassNames('Layer__UnifiedReports__Content')}>
          <Panel
            sidebar={<UnifiedReportLedgerEntrySourceDetail />}
            sidebarIsOpen={Boolean(selectedLedgerEntrySource)}
            parentRef={contentRef}
            fluidOverlay
          >
            <UnifiedReportTableHeader navigationVariant={navigationVariant} />
            <UnifiedReportTable />
          </Panel>
        </VStack>
      </HStack>
    </View>
  )
}

export const UnifiedReports = ({ dateSelectionMode, navigationVariant, showTitle = true, initialState, renderInAppLink }: UnifiedReportProps) => {
  return (
    <InAppLinkProvider renderInAppLink={renderInAppLink}>
      <UnifiedReportStoreProvider dateSelectionMode={dateSelectionMode} initialState={initialState}>
        <ExpandableDataTableProvider>
          <UnifiedReportContent navigationVariant={navigationVariant} showTitle={showTitle} />
        </ExpandableDataTableProvider>
      </UnifiedReportStoreProvider>
    </InAppLinkProvider>
  )
}
