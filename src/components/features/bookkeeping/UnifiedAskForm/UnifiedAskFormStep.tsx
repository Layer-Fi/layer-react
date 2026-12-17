import { useFieldGroup } from '@tanstack/react-form'
import { useTranslation } from 'react-i18next'

import { AskFormStepType } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormStep'
import { P } from '@ui/Typography/Text'
import { UnifiedAskFormChecklistStep } from '@features/bookkeeping/UnifiedAskForm/UnifiedAskFormChecklistStep'
import { UnifiedAskFormChoiceStep } from '@features/bookkeeping/UnifiedAskForm/UnifiedAskFormChoiceStep'
import { UnifiedAskFormSearchChoiceStep } from '@features/bookkeeping/UnifiedAskForm/UnifiedAskFormSearchChoiceStep'
import { UnifiedAskFormTextStep } from '@features/bookkeeping/UnifiedAskForm/UnifiedAskFormTextStep'
import { UnifiedAskFormUploadStep } from '@features/bookkeeping/UnifiedAskForm/UnifiedAskFormUploadStep'
import { type UnifiedAskFormApi } from '@features/bookkeeping/UnifiedAskForm/useUnifiedAskForm'
import { getSearchConfig } from '@features/bookkeeping/UnifiedAskForm/useUnifiedAskFormSearch'
import { type AskFormInputPath, toEmptyInputValues } from '@features/bookkeeping/UnifiedAskForm/utils/formValues'
import { type UnifiedAskFormPresentation } from '@features/bookkeeping/UnifiedAskForm/utils/routing'
import { type AskFormStepFields, findFollowUp, getStepOptions } from '@features/bookkeeping/UnifiedAskForm/utils/steps'

const EMPTY_FOLLOW_UP = toEmptyInputValues()

export type UnifiedAskFormStepProps = {
  form: UnifiedAskFormApi
  fields: AskFormInputPath
  taskId: string
  step: AskFormStepFields
  prompt: string | null
  /** A follow-up has no follow-up of its own. */
  isFollowUp?: boolean
  presentation?: UnifiedAskFormPresentation
  isDisabled?: boolean
  onSelect?: (value: string) => void
}

/** Renders any step by its type; a page step, a follow-up and a sheet row all come through here. */
export const UnifiedAskFormStep = ({ form, fields, taskId, step, prompt, isFollowUp = false, presentation = 'inline', isDisabled, onSelect }: UnifiedAskFormStepProps) => {
  const { t } = useTranslation()
  const followUpFields = `${fields}.followUp` as const
  // Hooks can't be conditional, so a follow-up binds this to its own fields and never uses it.
  const followUp = useFieldGroup({ form, fields: isFollowUp ? fields : followUpFields, defaultValues: EMPTY_FOLLOW_UP, formComponents: {} })

  const clearFollowUp = () => {
    followUp.setFieldValue('choice', null, { dontValidate: true })
    followUp.setFieldValue('selection', null, { dontValidate: true })
    followUp.setFieldValue('checked', [], { dontValidate: true })
    followUp.setFieldValue('date', null, { dontValidate: true })
    followUp.setFieldValue('amount', null, { dontValidate: true })
    followUp.setFieldValue('text', '')
  }

  const renderFollowUp = (value: string) => {
    const followUpStep = findFollowUp(step, value)

    return followUpStep
      ? (
        <UnifiedAskFormStep
          key={value}
          form={form}
          fields={followUpFields}
          taskId={taskId}
          step={followUpStep}
          prompt={followUpStep.prompt ?? null}
          presentation={presentation}
          isDisabled={isDisabled}
          isFollowUp
        />
      )
      : null
  }

  switch (step.type) {
    case AskFormStepType.Action:
      return prompt ? <P size='sm'>{prompt}</P> : null
    case AskFormStepType.Upload:
      return (
        <UnifiedAskFormUploadStep
          form={form}
          fields={fields}
          taskId={taskId}
          prompt={prompt}
          accept={step.accept}
          multiple={step.multiple}
          maxFiles={step.maxFiles ?? undefined}
          isDisabled={isDisabled}
        />
      )
    case AskFormStepType.Text:
      return (
        <UnifiedAskFormTextStep
          form={form}
          fields={fields}
          label={t('bookkeeping:UnifiedAskForm.UnifiedAskFormStep.label.answer', 'Answer')}
          prompt={prompt}
          placeholder={step.placeholder ?? t('bookkeeping:UnifiedAskForm.UnifiedAskFormStep.placeholder.answer_in_your_words', 'Answer in your own words')}
          multiline={step.multiline}
          inputType={step.inputType}
          isDisabled={isDisabled}
        />
      )
    case AskFormStepType.Checklist:
      return (
        <UnifiedAskFormChecklistStep
          form={form}
          fields={fields}
          label={t('bookkeeping:UnifiedAskForm.UnifiedAskFormStep.label.options', 'Options')}
          prompt={prompt}
          items={step.items}
          require={step.require}
          isDisabled={isDisabled}
        />
      )
    case AskFormStepType.Choice:
    case AskFormStepType.Category:
    case AskFormStepType.Search:
    case AskFormStepType.SearchWithFreeform: {
      const choiceProps = {
        form,
        fields,
        label: t('bookkeeping:UnifiedAskForm.UnifiedAskFormStep.label.options', 'Options'),
        prompt,
        options: getStepOptions(step),
        variant: presentation === 'takeover' ? 'row' as const : undefined,
        isDisabled,
        onSelect,
        onPickChange: isFollowUp ? undefined : clearFollowUp,
        renderFollowUp: isFollowUp ? undefined : renderFollowUp,
      }
      const searchConfig = getSearchConfig(step)

      return searchConfig
        ? <UnifiedAskFormSearchChoiceStep {...choiceProps} taskId={taskId} config={searchConfig} />
        : <UnifiedAskFormChoiceStep {...choiceProps} />
    }
  }
}
