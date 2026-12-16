import { useState } from 'react'
import { useIntl } from 'react-intl'

import { type AskFormStep, type AskFormStepType } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormStep'
import { transformCurrencyValue } from '@utils/shared/i18n/number/currency'
import { getLocaleNumberSeparators } from '@utils/shared/i18n/number/input'
import { DatePicker } from '@ui/DatePickers/DatePicker/DatePicker'
import { AmountInput } from '@ui/Input/AmountInput'
import { withFieldGroup } from '@blocks/Form/useForm'
import { UnifiedAskFormStepShell } from '@features/bookkeeping/UnifiedAskForm/UnifiedAskFormStepShell'
import { CURRENCY_TEXT, parseDateAnswer } from '@features/bookkeeping/UnifiedAskForm/utils/formValues'

export type UnifiedAskFormTextStepValues = { text: string }

type UnifiedAskFormTextStepProps = {
  /** The accessible name; shown only when there is no prompt. */
  label: string
  prompt?: string | null
  placeholder?: string
  multiline?: boolean
  inputType?: Extract<AskFormStep, { type: AskFormStepType.Text }>['inputType']
  isDisabled?: boolean
}

const DEFAULT_VALUES: UnifiedAskFormTextStepValues = { text: '' }

const DEFAULT_PROPS: UnifiedAskFormTextStepProps = { label: '' }

export const UnifiedAskFormTextStep = withFieldGroup({
  defaultValues: DEFAULT_VALUES,
  props: DEFAULT_PROPS,
  render: function Render({ group, label, prompt, placeholder, multiline, inputType, isDisabled }) {
    const { locale } = useIntl()
    const { decimalSeparator } = getLocaleNumberSeparators(locale)
    const accessibleLabel = prompt ?? label
    const [isLegacyText] = useState(() => {
      const savedText = group.getFieldValue('text')
      if (!savedText) return false
      if (inputType === 'DATE') return !parseDateAnswer(savedText)
      return inputType === 'CURRENCY' && !CURRENCY_TEXT.test(savedText)
    })

    return (
      <UnifiedAskFormStepShell prompt={prompt}>
        <group.AppField name='text'>
          {(field) => {
            if (inputType === 'DATE' && !isLegacyText) {
              return (
                <DatePicker
                  label={accessibleLabel}
                  date={parseDateAnswer(field.state.value)}
                  isDisabled={isDisabled}
                  onChange={value => field.handleChange(value?.toString() ?? '')}
                  onBlur={field.handleBlur}
                />
              )
            }

            if (inputType === 'CURRENCY' && !isLegacyText) {
              const options = { sourceDecimalSeparator: decimalSeparator, allowNegative: true }
              return (
                <AmountInput
                  aria-label={accessibleLabel}
                  name={field.name}
                  allowNegativeValue
                  disabled={isDisabled}
                  value={transformCurrencyValue(field.state.value, options)}
                  onChange={value => field.handleChange(transformCurrencyValue(value ?? '', { ...options, targetDecimalSeparator: '.' }))}
                  onBlur={field.handleBlur}
                />
              )
            }

            return multiline
              ? <field.FormTextAreaField label={accessibleLabel} showLabel={false} placeholder={placeholder} isDisabled={isDisabled} />
              : <field.FormTextField label={accessibleLabel} showLabel={false} placeholder={placeholder} isDisabled={isDisabled} />
          }}
        </group.AppField>
      </UnifiedAskFormStepShell>
    )
  },
})
