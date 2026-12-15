import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { type ProfitAndLossChartConfig } from '@internal-types/features/profitAndLoss/profitAndLossChartConfig'
import { AWAITING_INPUT_CHART_COLOR } from '@utils/shared/styles/chartColors'
import {
  SummariesContent,
  type SummariesTiles,
  type SummaryTileBreakdown,
  type SummaryTileConfig,
} from '@features/profitAndLoss/ProfitAndLossSummaries/SummariesContent'
import type { Variants } from '@features/profitAndLoss/ProfitAndLossSummaries/types'
import { ProfitAndLossSummaryTileFooter } from '@features/profitAndLoss/ProfitAndLossSummaryTileFooter/ProfitAndLossSummaryTileFooter'
import { TransactionsToReview } from '@features/profitAndLoss/TransactionsToReview/TransactionsToReview'
import { UncategorizedTransactionsBadge } from '@features/profitAndLoss/UncategorizedTransactionsBadge/UncategorizedTransactionsBadge'
import { resolveProfitAndLossChartPalette } from '@features/profitAndLoss/utils'

export interface ProfitAndLossSummariesStringOverrides {
  revenueLabel?: string
  expensesLabel?: string
  netProfitLabel?: string
  moneyInLabel?: string
  moneyOutLabel?: string
  netCashFlowLabel?: string
}

export type ProfitAndLossSummariesReportingVariant =
  | { type?: 'profitAndLoss' }
  | { type: 'cashflow', showProfitAndLossBreakdown?: boolean }

export type ProfitAndLossSummariesSlotProps = {
  chartConfig?: ProfitAndLossChartConfig
  reportingVariant?: ProfitAndLossSummariesReportingVariant
  /**
   * @deprecated This prop no longer has any effect; the summaries tiles size themselves
   * responsively to their container. Override the `--text-*` font size variables to adjust sizing.
   */
  variants?: Variants
}

type ProfitAndLossSummariesProps = {
  actionable?: boolean
  stringOverrides?: ProfitAndLossSummariesStringOverrides
  chartConfig?: ProfitAndLossChartConfig
  /** Legacy flat palette. `chartConfig.colors` takes precedence when both are supplied. */
  chartColorsList?: string[]
  reportingVariant?: ProfitAndLossSummariesReportingVariant
  /**
   * @deprecated This prop no longer has any effect; the summaries tiles size themselves
   * responsively to their container. Override the `--text-*` font size variables to adjust sizing.
   */
  variants?: Variants
  onTransactionsToReviewClick?: () => void
  /**
   * @deprecated Use `stringOverrides.revenueLabel` instead
   */
  revenueLabel?: string
  /**
   * @deprecated Orientation is determined by the container size
   */
  vertical?: boolean
}

export function ProfitAndLossSummaries({
  actionable = false,
  revenueLabel,
  stringOverrides,
  chartConfig,
  chartColorsList,
  reportingVariant,
  onTransactionsToReviewClick,
}: ProfitAndLossSummariesProps) {
  const { t } = useTranslation()
  const mode = reportingVariant?.type === 'cashflow' ? 'cashflow' : 'profitAndLoss'
  const isCashflow = mode === 'cashflow'
  const showProfitAndLossBreakdown =
    reportingVariant?.type === 'cashflow'
      ? reportingVariant.showProfitAndLossBreakdown ?? true
      : false

  const uncategorizedLabel = t('common:label.uncategorized', 'Uncategorized')
  const awaitingInputLabel = t('common:label.waiting_for_your_input', 'Waiting for your input')
  const revenuePalette = resolveProfitAndLossChartPalette('revenue', chartConfig, chartColorsList)
  const expensesPalette = resolveProfitAndLossChartPalette('expenses', chartConfig, chartColorsList)

  const revenueSwatchColor = revenuePalette.palette[0]
  const expensesSwatchColor = expensesPalette.palette[0]
  const uncategorizedSwatchColor = revenuePalette.uncategorized

  const renderRevenueFooter = useCallback(({ categorized, uncategorized, awaitingInput }: SummaryTileBreakdown, isLoading: boolean) => (
    <ProfitAndLossSummaryTileFooter
      isLoading={isLoading}
      rows={[
        {
          label: t('profitAndLoss:ProfitAndLossSummaries.label.categorized_revenue', 'Categorized revenue'),
          amount: categorized,
          swatchColor: revenueSwatchColor,
        },
        {
          label: uncategorizedLabel,
          amount: uncategorized,
          swatchColor: uncategorizedSwatchColor,
        },
        ...(awaitingInput !== 0
          ? [{ label: awaitingInputLabel, amount: awaitingInput, swatchColor: AWAITING_INPUT_CHART_COLOR }]
          : []),
      ]}
    />
  ), [
    t,
    revenueSwatchColor,
    uncategorizedSwatchColor,
    uncategorizedLabel,
    awaitingInputLabel,
  ])

  const renderExpensesFooter = useCallback(({ categorized, uncategorized, awaitingInput }: SummaryTileBreakdown, isLoading: boolean) => (
    <ProfitAndLossSummaryTileFooter
      isLoading={isLoading}
      rows={[
        {
          label: t('profitAndLoss:ProfitAndLossSummaries.label.categorized_expenses', 'Categorized expenses'),
          amount: categorized,
          swatchColor: expensesSwatchColor,
        },
        {
          label: uncategorizedLabel,
          amount: uncategorized,
          swatchColor: uncategorizedSwatchColor,
        },
        ...(awaitingInput !== 0
          ? [{ label: awaitingInputLabel, amount: awaitingInput, swatchColor: AWAITING_INPUT_CHART_COLOR }]
          : []),
      ]}
    />
  ), [
    t,
    expensesSwatchColor,
    uncategorizedSwatchColor,
    uncategorizedLabel,
    awaitingInputLabel,
  ])

  const renderNetFooter = useCallback(({ categorized }: SummaryTileBreakdown, isLoading: boolean) => (
    <ProfitAndLossSummaryTileFooter
      isLoading={isLoading}
      rows={showProfitAndLossBreakdown
        ? [{
          label: t('profitAndLoss:ProfitAndLossSummaries.label.categorized_net_profit', 'Categorized net profit'),
          amount: categorized,
        }]
        : []}
      slots={{
        Trailing: onTransactionsToReviewClick && (
          <UncategorizedTransactionsBadge onTransactionsToReviewClick={onTransactionsToReviewClick} />
        ),
      }}
    />
  ), [
    showProfitAndLossBreakdown,
    t,
    onTransactionsToReviewClick,
  ])

  const revenue: SummaryTileConfig = useMemo(() => ({
    label: isCashflow
      ? stringOverrides?.moneyInLabel || t('common:label.money_in', 'Money in')
      : stringOverrides?.revenueLabel || revenueLabel || t('common:label.revenue', 'Revenue'),
    renderFooter: isCashflow && showProfitAndLossBreakdown
      ? renderRevenueFooter
      : undefined,
  }), [
    isCashflow,
    stringOverrides?.moneyInLabel,
    stringOverrides?.revenueLabel,
    revenueLabel,
    t,
    showProfitAndLossBreakdown,
    renderRevenueFooter,
  ])

  const expenses: SummaryTileConfig = useMemo(() => ({
    label: isCashflow
      ? stringOverrides?.moneyOutLabel || t('common:label.money_out', 'Money out')
      : stringOverrides?.expensesLabel || t('common:label.expenses', 'Expenses'),
    renderFooter: isCashflow && showProfitAndLossBreakdown
      ? renderExpensesFooter
      : undefined,
  }), [
    isCashflow,
    stringOverrides?.moneyOutLabel,
    stringOverrides?.expensesLabel,
    t,
    showProfitAndLossBreakdown,
    renderExpensesFooter,
  ])

  const net: SummaryTileConfig = useMemo(() => ({
    label: isCashflow
      ? stringOverrides?.netCashFlowLabel || t('profitAndLoss:ProfitAndLossSummaries.label.net_cash_flow', 'Net cash flow')
      : stringOverrides?.netProfitLabel || t('common:label.net_profit', 'Net Profit'),
    renderFooter: isCashflow && showProfitAndLossBreakdown
      ? renderNetFooter
      : undefined,
  }), [
    isCashflow,
    stringOverrides?.netCashFlowLabel,
    stringOverrides?.netProfitLabel,
    t,
    showProfitAndLossBreakdown,
    renderNetFooter,
  ])

  const tiles: SummariesTiles = useMemo(() => ({
    revenue,
    expenses,
    net,
  }), [revenue, expenses, net])

  return (
    <SummariesContent
      mode={mode}
      tiles={tiles}
      actionable={actionable}
      chartConfig={chartConfig}
      chartColorsList={chartColorsList}
      slots={{
        unstable_AdditionalListItems: mode === 'profitAndLoss' && onTransactionsToReviewClick
          ? [
            <TransactionsToReview
              key='transactions-to-review'
              onClick={onTransactionsToReviewClick}
            />,
          ]
          : undefined,
      }}
    />
  )
}
