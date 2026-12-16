import { useCallback, useMemo } from 'react'
import classNames from 'classnames'
import CurrencyInput, { type CurrencyInputProps } from 'react-currency-input-field'
import { type IntlShape, useIntl } from 'react-intl'

import { transformCurrencyValue } from '@utils/shared/i18n/number/currency'
import { createLegacyClassNames } from '@utils/shared/styles/legacyClassNames'
import { useIntlFormatter } from '@hooks/utils/i18n/useIntlFormatter'
import { getCurrencyFormatConfig } from '@ui/Input/amountInputUtils'
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui/Tooltip/Tooltip'

import './amountInput.scss'

const legacyClassNames = createLegacyClassNames({
  'state:invalid': 'Layer__AmountInput--Error',
})

export interface AmountInputProps extends Omit<CurrencyInputProps, 'onChange' | 'placeholder'> {
  onChange?: (value?: string) => void
  isInvalid?: boolean
  errorMessage?: string
}

export const AmountInput = ({
  onChange,
  className,
  errorMessage,
  isInvalid,
  ...props
}: AmountInputProps) => {
  const intl: IntlShape = useIntl()
  const formatter = useIntlFormatter()

  const currencyFormatConfig = useMemo(() => getCurrencyFormatConfig(intl), [intl])
  const sourceDecimalSeparator = currencyFormatConfig.decimalSeparator

  const transformRawValue = useCallback(
    (rawValue: string) => transformCurrencyValue(rawValue, {
      sourceDecimalSeparator,
      allowNegative: props.allowNegativeValue ?? false,
      maxFractionDigits: 2,
    }),
    [sourceDecimalSeparator, props.allowNegativeValue],
  )

  const currencyInputClassName = classNames(
    'Layer__AmountInput',
    legacyClassNames(isInvalid && 'state:invalid'),
    className,
  )

  return (
    <Tooltip isDisabled={!isInvalid || !errorMessage}>
      <TooltipTrigger className='Layer__AmountInput__Tooltip'>
        <CurrencyInput
          {...props}
          {...currencyFormatConfig}
          placeholder={formatter.formatCurrencyFromCents(0)}
          decimalScale={2}
          decimalsLimit={2}
          disableAbbreviations
          allowDecimals
          transformRawValue={transformRawValue}
          onValueChange={onChange}
          data-invalid={isInvalid || undefined}
          className={currencyInputClassName}
        />
      </TooltipTrigger>
      <TooltipContent>{errorMessage}</TooltipContent>
    </Tooltip>
  )
}
