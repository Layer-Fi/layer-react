import { Pinning } from '@internal-types/utility/table'
import { UnifiedBadgeVariant, type UnifiedReport, type UnifiedReportRow } from '@schemas/features/unifiedReports/unifiedReport'

import { FIXTURE_YEAR } from '@fixtures/constants/fixtureYear'
import {
  badgeCell,
  dateCell,
  downloadCell,
  emptyCell,
  headerColumn,
  textCell,
  unifiedReport,
} from '@msw/api/businesses/[business-id]/reports/unified/generators/shared'

const COLUMNS = [
  headerColumn('tax_year', { isRowHeader: true }),
  headerColumn('status'),
  headerColumn('as_of'),
  headerColumn('download', { pinning: Pinning.Right }),
]

const packetFile = (year: number) =>
  `data:text/plain;charset=utf-8,${encodeURIComponent(`Tax packet ${year}`)}`

const upcomingRow = (year: number): UnifiedReportRow => ({
  rowKey: `tax_packet_${year}`,
  cells: {
    tax_year: textCell(String(year), { bold: true }),
    status: badgeCell('Books in progress', UnifiedBadgeVariant.Info),
    as_of: textCell(`Available in early ${year + 1}`),
    download: emptyCell(),
  },
})

const readyRow = (year: number, preparedOn: Date): UnifiedReportRow => ({
  rowKey: `tax_packet_${year}`,
  cells: {
    tax_year: textCell(String(year), { bold: true }),
    status: badgeCell('Ready', UnifiedBadgeVariant.Success),
    as_of: dateCell(preparedOn),
    download: downloadCell(packetFile(year)),
  },
})

export const taxPacketsReport = (rows: UnifiedReportRow[]): UnifiedReport => ({
  ...unifiedReport(COLUMNS, rows),
  emptyState: {
    title: 'No tax packets yet',
    description: 'Tax packets your bookkeeper prepares will appear here.',
  },
})

export const preparingTaxPacketRow = (year: number): UnifiedReportRow => ({
  rowKey: `tax_packet_${year}`,
  cells: {
    tax_year: textCell(String(year), { bold: true }),
    status: badgeCell('Preparing', UnifiedBadgeVariant.Info),
    as_of: emptyCell(),
    download: emptyCell(),
  },
})

export const generateTaxPackets = (): UnifiedReport => taxPacketsReport([
  upcomingRow(FIXTURE_YEAR),
  readyRow(FIXTURE_YEAR - 1, new Date(FIXTURE_YEAR, 2, 4)),
  readyRow(FIXTURE_YEAR - 2, new Date(FIXTURE_YEAR - 1, 1, 20)),
])
