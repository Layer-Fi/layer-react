import { type ReportGroup } from '@schemas/features/unifiedReports/reportConfig'

import { FIXTURE_YEAR } from '@fixtures/constants/fixtureYear'
import { defaultReportGroups } from '@fixtures/unifiedReports/reportConfig'
import { get as getReportConfig } from '@msw/api/businesses/[business-id]/reports/config/get'
import { get as getUnifiedReport } from '@msw/api/businesses/[business-id]/reports/unified/[report-name]/get'
import {
  generateTaxPackets,
  preparingTaxPacketRow,
  taxPacketsReport,
} from '@msw/api/businesses/[business-id]/reports/unified/generators/taxPackets'

const reportGroupsWithTaxPackets: readonly ReportGroup[] = defaultReportGroups.map(group =>
  group.groupType === 'accounting'
    ? {
      ...group,
      reports: [
        ...group.reports,
        {
          key: 'TAX_PACKETS',
          reportRoute: 'tax-packets',
          displayName: 'Tax Packets',
          controls: [],
          baseQueryParameters: {},
          supportsExcelExport: false,
        },
      ],
    }
    : group,
)

export const taxPacketsConfigHandler = getReportConfig.mock(reportGroupsWithTaxPackets)

export const preparingTaxPacketsHandler = getUnifiedReport.mock({
  'tax-packets': taxPacketsReport([preparingTaxPacketRow(FIXTURE_YEAR), ...generateTaxPackets().rows.slice(1)]),
})

export const emptyTaxPacketsHandler = getUnifiedReport.mock({ 'tax-packets': taxPacketsReport([]) })
