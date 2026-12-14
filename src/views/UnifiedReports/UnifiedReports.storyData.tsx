import { FIXTURE_YEAR } from '@fixtures/constants/fixtureYear'
import { get as getUnifiedReport } from '@msw/api/businesses/[business-id]/reports/unified/[report-name]/get'
import {
  generateTaxPackets,
  preparingTaxPacketRow,
  taxPacketsReport,
} from '@msw/api/businesses/[business-id]/reports/unified/generators/taxPackets'

export const preparingTaxPacketsHandler = getUnifiedReport.mock({
  'tax-packets': taxPacketsReport([preparingTaxPacketRow(FIXTURE_YEAR), ...generateTaxPackets().rows.slice(1)]),
})

export const emptyTaxPacketsHandler = getUnifiedReport.mock({ 'tax-packets': taxPacketsReport([]) })
