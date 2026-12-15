import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Legend } from 'recharts'

import { translationKey } from '@utils/shared/i18n/translationKey'
import { createLegacyClassNames } from '@utils/shared/styles/legacyClassNames'
import { type StripePatternVariant } from '@features/profitAndLoss/ProfitAndLossChart/ProfitAndLossChartPatternDefs'

import './profitAndLossChartLegend.scss'

const legacyClassNames = createLegacyClassNames({
  Layer__ProfitAndLossChartLegend: 'Layer__chart-legend-list',
})

const LEGEND_ENTRY_CONFIG = [
  { ...translationKey('common:label.revenue', 'Revenue'), type: 'circle', id: 'IncomeLegend' },
  { ...translationKey('common:label.expenses', 'Expenses'), type: 'circle', id: 'ExpensesLegend' },
  { ...translationKey('common:label.uncategorized', 'Uncategorized'), type: 'circle', id: 'UncategorizedLegend' },
]

const AWAITING_INPUT_LEGEND_ENTRY = {
  ...translationKey('common:label.waiting_for_your_input', 'Waiting for your input'),
  type: 'circle',
  id: 'AwaitingInputLegend',
}

const LegendIcon = ({ fill }: { fill?: string }) => (
  <svg
    className='recharts-surface'
    width='15'
    height='15'
    viewBox='0 0 15 15'
    style={{
      display: 'inline-block',
      verticalAlign: 'middle',
      marginRight: 4,
    }}
  >
    <circle cx='7' cy='7' r='7' fill={fill} />
  </svg>
)

const getLegendIconFills = (
  stripeFills: Record<StripePatternVariant, string>,
): Record<string, string> => ({
  IncomeLegend: 'var(--bar-color-income)',
  ExpensesLegend: 'var(--bar-color-expenses)',
  UncategorizedLegend: stripeFills.expenses,
  AwaitingInputLegend: stripeFills.awaitingInput,
})

const renderLegendContent = (
  payload: { value: string, type: string, id: string }[],
  iconFills: Record<string, string>,
) => {
  return (
    <ul className={legacyClassNames('Layer__ProfitAndLossChartLegend')}>
      {payload.map((entry, idx) => (
        <li
          key={`legend-item-${idx}`}
          className={`recharts-legend-item legend-item-${idx}`}
        >
          <LegendIcon fill={iconFills[entry.id]} />
          {entry.value}
        </li>
      ))}
    </ul>
  )
}

const LEGEND_HEIGHT = 44

export const ProfitAndLossChartLegend = ({
  stripeFills,
  showAwaitingInput,
}: {
  stripeFills: Record<StripePatternVariant, string>
  showAwaitingInput: boolean
}) => {
  const { t } = useTranslation()
  const payload = useMemo(() => {
    const entries = showAwaitingInput ? [...LEGEND_ENTRY_CONFIG, AWAITING_INPUT_LEGEND_ENTRY] : LEGEND_ENTRY_CONFIG

    return entries.map(entry => ({
      value: t(entry.i18nKey, entry.defaultValue),
      type: entry.type,
      id: entry.id,
    }))
  }, [t, showAwaitingInput])
  return (
    <Legend
      verticalAlign='top'
      align='right'
      height={LEGEND_HEIGHT}
      content={renderLegendContent(payload, getLegendIconFills(stripeFills))}
    />
  )
}
