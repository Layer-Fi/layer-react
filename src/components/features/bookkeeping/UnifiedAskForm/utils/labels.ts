import type { TFunction } from 'i18next'

import { AskFormChecklistRequirement, AskFormStepType } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormStep'
import { type IntlFormatter } from '@utils/shared/i18n/intlFormatter'
import { toLocalizedCents } from '@utils/shared/i18n/number/input'
import { tPlural } from '@utils/shared/i18n/plural'
import { SupportedLocale } from '@utils/shared/i18n/supportedLocale'
import {
  type AskFormAnswerValues,
  type AskFormInputValues,
  type AskFormRowValues,
  type AskFormStepValues,
  CURRENCY_TEXT,
  getFollowUpStep,
  parseDateAnswer,
} from '@features/bookkeeping/UnifiedAskForm/utils/formValues'
import { type AskFormChecklistStep, type AskFormStepFields, findOption, getCheckedItems, isSheetStep } from '@features/bookkeeping/UnifiedAskForm/utils/steps'

const TEMPLATE = /\{\{\s*answer\.([\w-]+)(\.follow_up)?\.label\s*\}\}/g

const getPickLabel = (step: AskFormStepFields, { choice, selection, text }: AskFormInputValues) => {
  if (selection) return selection.label
  if (choice) return findOption(step, choice)?.label ?? choice
  return text.trim() || null
}

const getInputLabel = (t: TFunction, step: AskFormStepFields, values: AskFormInputValues, formatter: IntlFormatter) => {
  if (step.type === AskFormStepType.Text) {
    if (step.inputType === 'CURRENCY' && CURRENCY_TEXT.test(values.text)) {
      return formatter.formatCurrencyFromCents(toLocalizedCents(values.text, SupportedLocale.enUS))
    }
    if (step.inputType === 'DATE' && parseDateAnswer(values.text)) {
      return formatter.formatDate(values.text)
    }
  }
  if (step.type !== AskFormStepType.Checklist) return getPickLabel(step, values)

  const labels = getCheckedItems(step, values.checked).map(({ label }) => label)
  return labels.length > 0 ? formatter.formatList(labels) : t('bookkeeping:utils.labels.label.none', 'None')
}

/** A choice follow-up reads as its own pick; a free-text or checklist one reads as the option it explains. */
export const getChoiceLabel = (step: AskFormStepFields, values: AskFormAnswerValues) => {
  const followUpStep = getFollowUpStep(step, values)
  const optionLabel = getPickLabel(step, values)

  if (!followUpStep || followUpStep.type === AskFormStepType.Checklist || values.followUp.text.trim()) return optionLabel
  return getPickLabel(followUpStep, values.followUp) ?? optionLabel
}

const getSheetLabel = (t: TFunction, step: AskFormStepFields, rows: ReadonlyArray<AskFormRowValues>) => {
  const rowLabels = new Set(rows.flatMap((row) => {
    const label = getChoiceLabel(step, row)
    return label === null ? [] : [label]
  }))

  if (rowLabels.size > 1) return t('bookkeeping:utils.labels.label.varies_by_transaction', 'Varies by transaction')

  const [onlyLabel] = rowLabels
  return onlyLabel ?? null
}

export type ChecklistReviewLine = { value: string, text: string }

const getChecklistReviewLines = (t: TFunction, step: AskFormChecklistStep, checked: ReadonlyArray<string>): ChecklistReviewLine[] => {
  if (step.require !== AskFormChecklistRequirement.Items) {
    return getCheckedItems(step, checked).map(({ value, label }) => ({ value, text: label }))
  }

  return step.items.map(({ value, label }) => ({
    value,
    text: t('bookkeeping:utils.labels.label.checklist_item', '{{label}}: {{answer}}', {
      label,
      answer: checked.includes(value) ? t('common:label.yes', 'Yes') : t('common:label.no', 'No'),
    }),
  }))
}

export const getReviewLines = (t: TFunction, step: AskFormStepFields, values: AskFormStepValues | undefined): ChecklistReviewLine[] =>
  (step.type === AskFormStepType.Checklist ? getChecklistReviewLines(t, step, values?.checked ?? []) : [])

/** The short label a whole step's answer shows in the review and in prompt templates. */
type StepLabelOptions = {
  t: TFunction
  formatter: IntlFormatter
  step: AskFormStepFields
  values: AskFormStepValues | undefined
}

export const getStepLabel = ({ t, formatter, step, values }: StepLabelOptions): string | null => {
  if (!values) return null

  switch (step.type) {
    case AskFormStepType.Action:
      return t('bookkeeping:utils.labels.label.done', 'Done')
    case AskFormStepType.Upload:
      return values.files.length > 0
        ? tPlural(t, 'bookkeeping:utils.labels.label.file_count', {
          count: values.files.length,
          displayCount: formatter.formatNumber(values.files.length),
          one: '{{displayCount}} file',
          other: '{{displayCount}} files',
        })
        : null
    case AskFormStepType.Text:
    case AskFormStepType.Checklist:
      return getInputLabel(t, step, values, formatter)
    default:
      return isSheetStep(step) ? getSheetLabel(t, step, values.rows) : getChoiceLabel(step, values)
  }
}

/** Fills `{{answer.<step>.label}}` and `{{answer.<step>.follow_up.label}}` placeholders with the answers given so far. */
type PromptTemplateOptions = {
  t: TFunction
  formatter: IntlFormatter
  text: string | null | undefined
  stepsById: ReadonlyMap<string, AskFormStepFields>
  stepValues: Readonly<Record<string, AskFormStepValues>>
}

export const fillPromptTemplate = ({ t, formatter, text, stepsById, stepValues }: PromptTemplateOptions) => {
  const getLabel = (stepId: string, isFollowUp: boolean) => {
    const step = stepsById.get(stepId)
    const values = stepValues[stepId]

    if (!step || !values) return null
    if (!isFollowUp) return getStepLabel({ t, formatter, step, values })

    const followUp = getFollowUpStep(step, values)
    return followUp ? getInputLabel(t, followUp, values.followUp, formatter) : null
  }

  return text?.replace(TEMPLATE, (_match, stepId: string, followUp: string | undefined) =>
    getLabel(stepId, followUp !== undefined) ?? t('bookkeeping:utils.labels.label.unanswered', '…')) ?? null
}
