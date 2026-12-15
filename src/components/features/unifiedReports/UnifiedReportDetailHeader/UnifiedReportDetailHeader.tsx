import { useSizeClass } from '@hooks/utils/size/useWindowSize'
import { useDetailUnifiedReport } from '@providers/features/unifiedReports/UnifiedReportStore/UnifiedReportStoreProvider'
import { UnifiedReportBreadcrumbHeader } from '@features/unifiedReports/UnifiedReportBreadcrumbHeader/UnifiedReportBreadcrumbHeader'
import { UnifiedReportDownloadButton } from '@features/unifiedReports/UnifiedReportDownloadButton/UnifiedReportDownloadButton'

export const UnifiedReportDetailHeader = () => {
  const { detailReportConfig, closeDetailReport } = useDetailUnifiedReport()
  const { isDesktop } = useSizeClass()

  if (!detailReportConfig) return null

  return (
    <UnifiedReportBreadcrumbHeader
      subtitle={detailReportConfig.column.displayName}
      onBack={closeDetailReport}
      actions={<UnifiedReportDownloadButton icon={!isDesktop} />}
    />
  )
}
