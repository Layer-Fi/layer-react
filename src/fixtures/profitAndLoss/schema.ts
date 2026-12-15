import { Arbitrary, Schema } from 'effect'

import { ProfitAndLossSummarySchema } from '@schemas/features/profitAndLoss/profitAndLossSummaries'

import {
  categorizedTransactionsArbitrary,
  costOfGoodsSoldArbitrary,
  incomeArbitrary,
  netProfitArbitrary,
  taxesArbitrary,
  uncategorizedAmountArbitrary,
  uncategorizedTransactionsArbitrary,
} from '@fixtures/profitAndLoss/arbitrary'
import { AWAITING_INPUT_SHARE } from '@fixtures/profitAndLoss/constants'
import { withArbitrary } from '@fixtures/utils/arbitrary/withArbitrary'

const fields = ProfitAndLossSummarySchema.fields

const constantZero = <F>(field: F) => withArbitrary(field, () => fc => fc.constant(0))

const base = Schema.Struct({
  ...fields,
  year: constantZero(fields.year),
  month: constantZero(fields.month),
  income: withArbitrary(fields.income, () => incomeArbitrary),
  costOfGoodsSold: withArbitrary(fields.costOfGoodsSold, () => costOfGoodsSoldArbitrary),
  netProfit: withArbitrary(fields.netProfit, () => netProfitArbitrary),
  taxes: withArbitrary(fields.taxes, () => taxesArbitrary),
  uncategorizedInflows: withArbitrary(fields.uncategorizedInflows, () => uncategorizedAmountArbitrary),
  uncategorizedOutflows: withArbitrary(fields.uncategorizedOutflows, () => uncategorizedAmountArbitrary),
  awaitingInputInflows: constantZero(Schema.Number),
  awaitingInputOutflows: constantZero(Schema.Number),
  categorizedTransactions: withArbitrary(fields.categorizedTransactions, () => categorizedTransactionsArbitrary),
  uncategorizedTransactions: withArbitrary(fields.uncategorizedTransactions, () => uncategorizedTransactionsArbitrary),
  grossProfit: constantZero(fields.grossProfit),
  operatingExpenses: constantZero(fields.operatingExpenses),
  profitBeforeTaxes: constantZero(fields.profitBeforeTaxes),
  totalExpenses: constantZero(fields.totalExpenses),
  fullyCategorized: withArbitrary(fields.fullyCategorized, () => fc => fc.constant(true)),
})

const baseArbitrary = Arbitrary.make(base)

/**
 * Recomputes the aggregate fields so every generated month satisfies the P&L
 * identities exactly, with operating expenses absorbing the remainder.
 */
export const ProfitAndLossSummaryArbitrarySchema = base.annotations({
  arbitrary: () => () =>
    baseArbitrary.map((summary): typeof base.Type => {
      const { income, netProfit, taxes } = summary
      const costOfGoodsSold = Math.min(summary.costOfGoodsSold, Math.round(income * 0.45))
      const grossProfit = income - costOfGoodsSold
      const profitBeforeTaxes = netProfit + taxes
      const operatingExpenses = grossProfit - profitBeforeTaxes
      const fullyCategorized = summary.uncategorizedInflows === 0 && summary.uncategorizedOutflows === 0

      return {
        ...summary,
        costOfGoodsSold,
        grossProfit,
        operatingExpenses,
        profitBeforeTaxes,
        totalExpenses: costOfGoodsSold + operatingExpenses + taxes,
        fullyCategorized,
        awaitingInputInflows: Math.round(summary.uncategorizedInflows * AWAITING_INPUT_SHARE),
        awaitingInputOutflows: Math.round(summary.uncategorizedOutflows * AWAITING_INPUT_SHARE),
        uncategorizedTransactions: fullyCategorized ? 0 : summary.uncategorizedTransactions,
      }
    }),
})

export const schema = ProfitAndLossSummaryArbitrarySchema
