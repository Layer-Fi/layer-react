import { type ReactNode } from 'react'
import { CircleAlert, CircleCheckBig, CloudDownload, RefreshCcw, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import type { ReportConfig } from '@schemas/features/unifiedReports/reportConfig'
import {
  isBadgeCellValue,
  isCurrencyCellValue,
  isDateCellValue,
  isDecimalCellValue,
  isDownloadCellValue,
  isDurationCellValue,
  isEmptyCellValue,
  UnifiedBadgeVariant,
  type UnifiedReportCell,
  type UnifiedReportColumn,
} from '@schemas/features/unifiedReports/unifiedReport'
import { useIntlFormatter } from '@hooks/utils/i18n/useIntlFormatter'
import { useSizeClass } from '@hooks/utils/size/useWindowSize'
import { useOpenDetailReport, useOpenLedgerEntrySource } from '@providers/features/unifiedReports/UnifiedReportStore/UnifiedReportStoreProvider'
import { Badge, BadgeSize, BadgeVariant } from '@ui/Badge/Badge'
import { Button } from '@ui/Button/Button'
import { LinkButton } from '@ui/Button/LinkButton'
import { DurationSpan } from '@ui/Typography/DurationSpan'
import { MoneySpan } from '@ui/Typography/MoneySpan'
import { Span } from '@ui/Typography/Text'

const BADGE_APPEARANCE: Record<UnifiedBadgeVariant, { variant: BadgeVariant, icon?: ReactNode }> = {
  [UnifiedBadgeVariant.Default]: { variant: BadgeVariant.DEFAULT },
  [UnifiedBadgeVariant.Info]: { variant: BadgeVariant.INFO, icon: <RefreshCcw size={12} /> },
  [UnifiedBadgeVariant.Success]: { variant: BadgeVariant.SUCCESS, icon: <CircleCheckBig size={12} /> },
  [UnifiedBadgeVariant.Warning]: { variant: BadgeVariant.WARNING, icon: <TriangleAlert size={12} /> },
  [UnifiedBadgeVariant.Error]: { variant: BadgeVariant.ERROR, icon: <CircleAlert size={12} /> },
  [UnifiedBadgeVariant.Neutral]: { variant: BadgeVariant.NEUTRAL },
}

type UnifiedReportTableCellContentProps = {
  cell: UnifiedReportCell | null | undefined
  column: UnifiedReportColumn
  breadcrumb: ReportConfig[]
}

export const UnifiedReportTableCellContent = ({ cell, column, breadcrumb }: UnifiedReportTableCellContentProps) => {
  const { t } = useTranslation()
  const { formatDate, formatNumber } = useIntlFormatter()
  const { isDesktop } = useSizeClass()
  const openDetailReport = useOpenDetailReport()
  const openLedgerEntrySource = useOpenLedgerEntrySource()

  if (!cell) return

  const cellValue = cell.value
  const isBold = cell.format?.bold
  const weight = isBold ? 'bold' : 'normal'
  const variant = isBold ? undefined : 'placeholder'

  let content
  if (isCurrencyCellValue(cellValue)) {
    content = <MoneySpan ellipsis weight={weight} variant={variant} amount={cellValue.value} />
  }
  else if (isDateCellValue(cellValue)) {
    content = <Span ellipsis weight={weight} variant={variant}>{formatDate(cellValue.value)}</Span>
  }
  else if (isDecimalCellValue(cellValue)) {
    content = <Span ellipsis weight={weight} variant={variant}>{formatNumber(cellValue.value)}</Span>
  }
  else if (isDurationCellValue(cellValue)) {
    content = (
      <DurationSpan
        ellipsis
        weight={weight}
        variant={variant}
        durationMinutes={cellValue.value}
        showLessThanOneMinuteForZero
      />
    )
  }
  else if (isBadgeCellValue(cellValue)) {
    const { variant, icon } = BADGE_APPEARANCE[cellValue.variant]
    return <Badge size={BadgeSize.SMALL} variant={variant} icon={icon}>{cellValue.value}</Badge>
  }
  else if (isDownloadCellValue(cellValue)) {
    const downloadLabel = t('common:action.download_label', 'Download')
    return (
      <LinkButton
        variant='outlined'
        inset
        icon={!isDesktop}
        aria-label={isDesktop ? undefined : downloadLabel}
        href={cellValue.url}
        download
      >
        {isDesktop && downloadLabel}
        <CloudDownload size={16} />
      </LinkButton>
    )
  }
  else if (isEmptyCellValue(cellValue)) {
    return null
  }
  else {
    content = <Span ellipsis weight={weight} variant={variant}>{String(cellValue.value)}</Span>
  }

  if (cell.reportConfig) {
    const reportConfig = cell.reportConfig
    return (
      <Button
        variant='text'
        onClick={() => openDetailReport({ report: reportConfig, column, breadcrumb })}
      >
        {content}
      </Button>
    )
  }

  if (cell.ledgerEntrySource) {
    const ledgerEntrySource = cell.ledgerEntrySource
    return (
      <Button variant='text' onClick={() => openLedgerEntrySource(ledgerEntrySource)}>
        {content}
      </Button>
    )
  }

  return content
}
