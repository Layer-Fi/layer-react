import { pipe, Schema } from 'effect'

import { ApiRequestPathSchema } from '@schemas/common/apiRequestPath'
import {
  UnifiedCellValueCurrencySchema,
  UnifiedCellValueDecimalSchema,
  UnifiedCellValuePercentageSchema,
  UnifiedCellValueUnknownSchema,
} from '@schemas/common/cellValue'
import { TransformedAlignmentSchema, TransformedPinningSchema } from '@schemas/common/table'
import { createTransformedEnumSchema } from '@schemas/common/utils'
import { ReportingBasis } from '@schemas/features/business/accountingConfiguration'
import { LenientLedgerEntrySourceSchema } from '@schemas/features/generalLedger/ledgerEntrySource'
import { ReportConfigSchema } from '@schemas/features/unifiedReports/reportConfig'

export {
  UnifiedCellValueCurrencySchema,
  UnifiedCellValueDecimalSchema,
  UnifiedCellValuePercentageSchema,
  UnifiedCellValueUnknownSchema,
}

export enum DateGroupBy {
  AllTime = 'ALL_TIME',
  Month = 'MONTH',
  Year = 'YEAR',
  Quarter = 'QUARTER',
}

export type UnifiedReportReportingBasis = ReportingBasis.Cash | ReportingBasis.Accrual

export const isUnifiedReportReportingBasis = (value: string | undefined): value is UnifiedReportReportingBasis =>
  value === ReportingBasis.Cash || value === ReportingBasis.Accrual

export const DateQueryParamsSchema = Schema.Struct({
  effectiveDate: pipe(
    Schema.propertySignature(Schema.Date),
    Schema.fromKey('effective_date'),
  ),
})
export type DateQueryParams = typeof DateQueryParamsSchema.Type

export const DateRangeQueryParamsSchema = Schema.Struct({
  startDate: pipe(
    Schema.propertySignature(Schema.Date),
    Schema.fromKey('start_date'),
  ),
  endDate: pipe(
    Schema.propertySignature(Schema.Date),
    Schema.fromKey('end_date'),
  ),
})
export type DateRangeQueryParams = typeof DateRangeQueryParamsSchema.Type

export const UnifiedReportDateQueryParamsSchema = Schema.Union(
  DateQueryParamsSchema,
  DateRangeQueryParamsSchema,
)
export type UnifiedReportDateQueryParams = typeof UnifiedReportDateQueryParamsSchema.Type

const unifiedReportColumnFields = {
  columnKey: pipe(
    Schema.propertySignature(Schema.String),
    Schema.fromKey('column_key'),
  ),
  displayName: pipe(
    Schema.propertySignature(Schema.String),
    Schema.fromKey('display_name'),
  ),
  isRowHeader: Schema.optional(Schema.Boolean).pipe(Schema.fromKey('is_row_header')),
  alignment: Schema.optional(TransformedAlignmentSchema),
  pinning: Schema.optional(TransformedPinningSchema),
}

export interface UnifiedReportColumn extends Schema.Struct.Type<typeof unifiedReportColumnFields> {
  columns?: ReadonlyArray<UnifiedReportColumn>
}

export type UnifiedReportColumnWithRequired<K extends keyof UnifiedReportColumn> =
  UnifiedReportColumn & Required<Pick<UnifiedReportColumn, K>>

export interface UnifiedReportColumnEncoded extends Schema.Struct.Encoded<typeof unifiedReportColumnFields> {
  readonly columns?: ReadonlyArray<UnifiedReportColumnEncoded>
}

export const UnifiedReportColumnSchema = Schema.Struct({
  ...unifiedReportColumnFields,
  columns: Schema.optional(
    Schema.Array(
      Schema.suspend((): Schema.Schema<UnifiedReportColumn, UnifiedReportColumnEncoded> => UnifiedReportColumnSchema),
    ),
  ),
})

const UnifiedCellValueDateSchema = Schema.Struct({
  type: Schema.Literal('Date'),
  value: Schema.Date,
})

export enum UnifiedBadgeVariant {
  Default = 'DEFAULT',
  Info = 'INFO',
  Success = 'SUCCESS',
  Warning = 'WARNING',
  Error = 'ERROR',
  Neutral = 'NEUTRAL',
}

const UnifiedCellValueBadgeSchema = Schema.Struct({
  type: Schema.Literal('Badge'),
  value: Schema.String,
  variant: createTransformedEnumSchema(Schema.Enums(UnifiedBadgeVariant), UnifiedBadgeVariant, UnifiedBadgeVariant.Default),
})

const UnifiedCellValueDownloadSchema = Schema.Struct({
  type: Schema.Literal('Download'),
  requestPath: pipe(
    Schema.propertySignature(ApiRequestPathSchema),
    Schema.fromKey('request_path'),
  ),
})

const UnifiedCellValueDurationSchema = Schema.Struct({
  type: Schema.Literal('Duration'),
  value: Schema.Number,
})

const UnifiedCellValueEmptySchema = Schema.Struct({
  type: Schema.Literal('Empty'),
})

const UnifiedCellValueSchema = Schema.Union(
  UnifiedCellValueBadgeSchema,
  UnifiedCellValueCurrencySchema,
  UnifiedCellValueDateSchema,
  UnifiedCellValueDecimalSchema,
  UnifiedCellValueDownloadSchema,
  UnifiedCellValueDurationSchema,
  UnifiedCellValueEmptySchema,
  UnifiedCellValuePercentageSchema,
  UnifiedCellValueUnknownSchema,
)

export type UnifiedCellValue = typeof UnifiedCellValueSchema.Type
export type UnifiedCellValueCurrency = typeof UnifiedCellValueCurrencySchema.Type
export type UnifiedCellValueDate = typeof UnifiedCellValueDateSchema.Type
export type UnifiedCellValueDecimal = typeof UnifiedCellValueDecimalSchema.Type
export type UnifiedCellValueBadge = typeof UnifiedCellValueBadgeSchema.Type
export type UnifiedCellValueDownload = typeof UnifiedCellValueDownloadSchema.Type
export type UnifiedCellValueDuration = typeof UnifiedCellValueDurationSchema.Type
export type UnifiedCellValueEmpty = typeof UnifiedCellValueEmptySchema.Type
export type UnifiedCellValuePercentage = typeof UnifiedCellValuePercentageSchema.Type
export type UnifiedCellValueUnknown = typeof UnifiedCellValueUnknownSchema.Type

export const isCurrencyCellValue = (value: UnifiedCellValue): value is UnifiedCellValueCurrency =>
  value.type === 'Currency'

export const isDateCellValue = (value: UnifiedCellValue): value is UnifiedCellValueDate =>
  value.type === 'Date'

export const isDecimalCellValue = (value: UnifiedCellValue): value is UnifiedCellValueDecimal =>
  value.type === 'Decimal'

export const isBadgeCellValue = (value: UnifiedCellValue): value is UnifiedCellValueBadge =>
  value.type === 'Badge'

export const isDownloadCellValue = (value: UnifiedCellValue): value is UnifiedCellValueDownload =>
  Schema.is(UnifiedCellValueDownloadSchema)(value)

export const isDurationCellValue = (value: UnifiedCellValue): value is UnifiedCellValueDuration =>
  value.type === 'Duration'

export const isEmptyCellValue = (value: UnifiedCellValue): value is UnifiedCellValueEmpty =>
  value.type === 'Empty'

export const isPercentageCellValue = (value: UnifiedCellValue): value is UnifiedCellValuePercentage =>
  value.type === 'Percentage'

const UnifiedCellFormatSchema = Schema.Struct({
  bold: Schema.optional(Schema.Boolean),
})

export type UnifiedCellFormat = typeof UnifiedCellFormatSchema.Type

const UnifiedReportCellSchema = Schema.Struct({
  value: UnifiedCellValueSchema,
  format: Schema.optional(UnifiedCellFormatSchema),
  reportConfig: pipe(
    Schema.propertySignature(Schema.NullishOr(ReportConfigSchema)),
    Schema.fromKey('report_config'),
  ),
  ledgerEntrySource: pipe(
    Schema.optional(LenientLedgerEntrySourceSchema),
    Schema.fromKey('ledger_entry_source'),
  ),
})

export type UnifiedReportCell = typeof UnifiedReportCellSchema.Type

const unifiedReportRowFields = {
  rowKey: pipe(
    Schema.propertySignature(Schema.String),
    Schema.fromKey('row_key'),
  ),
  cells: Schema.Record({
    key: Schema.String,
    value: Schema.NullishOr(UnifiedReportCellSchema),
  }),
}

export interface UnifiedReportRow extends Schema.Struct.Type<typeof unifiedReportRowFields> {
  rows?: ReadonlyArray<UnifiedReportRow>
}

export interface UnifiedReportRowEncoded extends Schema.Struct.Encoded<typeof unifiedReportRowFields> {
  readonly rows?: ReadonlyArray<UnifiedReportRowEncoded>
}

export const UnifiedReportRowSchema = Schema.Struct({
  ...unifiedReportRowFields,
  rows: Schema.optional(
    Schema.Array(
      Schema.suspend((): Schema.Schema<UnifiedReportRow, UnifiedReportRowEncoded> => UnifiedReportRowSchema),
    ),
  ),
})

const UnifiedReportEmptyStateSchema = Schema.Struct({
  title: Schema.String,
  description: Schema.String,
})

export const UnifiedReportSchema = Schema.Struct({
  businessId: pipe(
    Schema.propertySignature(Schema.UUID),
    Schema.fromKey('business_id'),
  ),
  columns: Schema.Array(UnifiedReportColumnSchema),
  rows: Schema.Array(UnifiedReportRowSchema),
  emptyState: Schema.optional(Schema.NullishOr(UnifiedReportEmptyStateSchema)).pipe(Schema.fromKey('empty_state')),
})

export type UnifiedReport = typeof UnifiedReportSchema.Type
export type UnifiedReportEncoded = typeof UnifiedReportSchema.Encoded
