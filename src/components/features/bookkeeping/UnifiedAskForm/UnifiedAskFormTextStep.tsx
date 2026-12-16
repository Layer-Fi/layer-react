import { useState } from 'react'

import { type AskFormStep, type AskFormStepType } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormStep'
import { convertCentsToBigDecimal } from '@utils/shared/number/bigDecimal'
import { useIntlFormatter } from '@hooks/utils/i18n/useIntlFormatter'
import { withFieldGroup } from '@blocks/Form/useForm'
import { UnifiedAskFormStepShell } from '@features/bookkeeping/UnifiedAskForm/UnifiedAskFormStepShell'
import { toEmptyInputValues } from '@features/bookkeeping/UnifiedAskForm/utils/formValues'

type UnifiedAskFormTextStepProps = {
  /** The accessible name; shown only when there is no prompt. */
  label: string
  prompt?: string | null
  placeholder?: string
  multiline?: boolean
  inputType?: Extract<AskFormStep, { type: AskFormStepType.Text }>['inputType']
  isDisabled?: boolean
}

const DEFAULT_VALUES = toEmptyInputValues()
const MAX_AMOUNT = convertCentsToBigDecimal(Number.MAX_SAFE_INTEGER)

const DEFAULT_PROPS: UnifiedAskFormTextStepProps = { label: '' }

export const UnifiedAskFormTextStep = withFieldGroup({
  defaultValues: DEFAULT_VALUES,
  props: DEFAULT_PROPS,
  render: function Render({ group, label, prompt, placeholder, multiline, inputType, isDisabled }) {
    const { formatCurrencyFromCents } = useIntlFormatter()
    const [name] = useState<keyof typeof DEFAULT_VALUES>(() => {
      if (group.getFieldValue('text')) return 'text'
      if (inputType === 'DATE') return 'date'
      if (inputType === 'CURRENCY') return 'amount'
      return 'text'
    })
    const props = { label: prompt ?? label, showLabel: false, isDisabled }

    return (
      <UnifiedAskFormStepShell prompt={prompt}>
        <group.AppField name={name}>
          {(field) => {
            if (name === 'date') return <field.FormDatePickerField {...props} isReadOnly={isDisabled} />
            if (name === 'amount') {
              return (
                <field.FormNonRecursiveBigDecimalField
                  {...props}
                  mode='currency'
                  placeholder={formatCurrencyFromCents(0)}
                  allowNegative
                  allowEmpty
                  maxValue={MAX_AMOUNT}
                />
              )
            }

            return multiline
              ? <field.FormTextAreaField {...props} placeholder={placeholder} />
              : <field.FormTextField {...props} placeholder={placeholder} />
          }}
        </group.AppField>
      </UnifiedAskFormStepShell>
    )
  },
})
