import { useContext } from 'react'
import { useTranslation } from 'react-i18next'

import { createLegacyClassNames } from '@utils/shared/styles/legacyClassNames'
import { ProfitAndLossContext } from '@providers/features/profitAndLoss/ProfitAndLossContext/ProfitAndLossContext'
import { HStack, Stack } from '@ui/Stack/Stack'
import { Span } from '@ui/Typography/Text'

import './profitAndLossLegend.scss'

const legacyClassNames = createLegacyClassNames({
  'Layer__ProfitAndLossLegend__Swatch': 'Layer__PnlLegend__Swatch',
  'Layer__ProfitAndLossLegend': 'Layer__PnlLegend',
  'Layer__ProfitAndLossLegend__Swatch--income': 'Layer__PnlLegend__Swatch--income',
  'Layer__ProfitAndLossLegend__Swatch--expenses': 'Layer__PnlLegend__Swatch--expenses',
  'Layer__ProfitAndLossLegend__Swatch--uncategorized': 'Layer__PnlLegend__Swatch--uncategorized',
  'Layer__ProfitAndLossLegend__Swatch--awaitingInput': [],
})

type SwatchVariant = 'income' | 'expenses' | 'uncategorized' | 'awaitingInput'

const Swatch = ({ variant }: { variant: SwatchVariant }) => (
  <span
    className={legacyClassNames(
      'Layer__ProfitAndLossLegend__Swatch',
      `Layer__ProfitAndLossLegend__Swatch--${variant}`,
    )}
    aria-hidden
  />
)

export type ProfitAndLossLegendProps = {
  direction?: 'row' | 'column'
}

export const ProfitAndLossLegend = ({ direction = 'row' }: ProfitAndLossLegendProps) => {
  const { t } = useTranslation()
  const { data } = useContext(ProfitAndLossContext)
  const hasAwaitingInput = Boolean(data?.awaitingInputInflows || data?.awaitingInputOutflows)

  return (
    <Stack
      className={legacyClassNames('Layer__ProfitAndLossLegend')}
      direction={direction}
      align='start'
      gap={direction === 'row' ? 'md' : '2xs'}
      pis={direction === 'column' ? 'md' : undefined}
      pbe={direction === 'column' ? 'md' : undefined}
    >
      <HStack gap='2xs' align='center'>
        <Swatch variant='income' />
        <Span size='sm'>{t('common:label.revenue', 'Revenue')}</Span>
      </HStack>
      <HStack gap='2xs' align='center'>
        <Swatch variant='expenses' />
        <Span size='sm'>{t('common:label.expenses', 'Expenses')}</Span>
      </HStack>
      <HStack gap='2xs' align='center'>
        <Swatch variant='uncategorized' />
        <Span size='sm'>{t('common:label.uncategorized', 'Uncategorized')}</Span>
      </HStack>
      {hasAwaitingInput && (
        <HStack gap='2xs' align='center'>
          <Swatch variant='awaitingInput' />
          <Span size='sm'>{t('common:label.waiting_for_your_input', 'Waiting for your input')}</Span>
        </HStack>
      )}
    </Stack>
  )
}
