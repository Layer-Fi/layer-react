import { type PropsWithChildren } from 'react'
import { type CalendarDate, getLocalTimeZone, today } from '@internationalized/date'
import classNames from 'classnames'
import { useTranslation } from 'react-i18next'

import type { BankTransaction } from '@internal-types/features/bankTransactions/bankTransaction'
import { isSplitAsOption } from '@internal-types/features/categorization/bankTransactionCategoryComboBoxOption'
import { isClassificationExclusion } from '@schemas/features/categorization/classification'
import { getDefaultSelectedCategoryForBankTransaction } from '@utils/features/bankTransactions/shared'
import { dateNotBefore, dateNotInFuture, positiveAmount, required } from '@utils/shared/form/validators'
import { convertDateToLocalCalendarDate } from '@utils/shared/time/timeUtils'
import { useIntlFormatter } from '@hooks/utils/i18n/useIntlFormatter'
import { useSizeClass } from '@hooks/utils/size/useWindowSize'
import { useTaxCodeOptions } from '@hooks/features/bankTransactions/useTaxCodeOptions'
import { useBusinessLedgerStartCutoffDate } from '@hooks/features/business/useBusinessLedgerStartCutoffDate'
import { Form } from '@ui/Form/Form'
import { Label } from '@ui/Typography/Text'
import { FieldErrors } from '@blocks/Form/FieldErrors'
import { BankTransactionTaxCodeSelect } from '@features/bankTransactions/BankTransactionTaxCodeSelect/BankTransactionTaxCodeSelect'
import { RecordBankTransactionFormCategoryComboBox } from '@features/bankTransactions/RecordBankTransactionForm/RecordBankTransactionFormCategoryComboBox'
import { type RecordBankTransactionFormApi, type RecordBankTransactionVariant } from '@features/bankTransactions/RecordBankTransactionForm/useRecordBankTransactionForm'
import { CustomAccountComboBox } from '@features/customAccounts/CustomAccountComboBox/CustomAccountComboBox'
import { isNewAccountOption } from '@features/customAccounts/CustomAccountComboBox/utils'

import './recordBankTransactionForm.scss'

function RecordBankTransactionFormField({ withFieldLayout = true, children }: PropsWithChildren<{ withFieldLayout?: boolean }>) {
  if (!withFieldLayout) return <>{children}</>
  return <div className='Layer__RecordTransactionForm__Field'>{children}</div>
}

type RecordTransactionFormProps = {
  form: RecordBankTransactionFormApi
  variant: RecordBankTransactionVariant
  transaction?: BankTransaction
}

export function RecordBankTransactionForm({ form, variant, transaction }: RecordTransactionFormProps) {
  const { t } = useTranslation()
  const { formatCurrencyFromCents } = useIntlFormatter()
  const { taxCodeOptions, hasTaxCodeOptions, getSelectedTaxCodeOption } = useTaxCodeOptions(transaction)
  const ledgerStartCutoffDate = useBusinessLedgerStartCutoffDate()
  const { isMobile } = useSizeClass()
  const isInline = !isMobile
  const isExpense = variant === 'expense'
  // Editing keeps a recorded transaction on its original account.
  const isAccountReadOnly = transaction !== undefined

  const category = transaction ? getDefaultSelectedCategoryForBankTransaction(transaction) : null
  const isMultiSplit = category !== null && isSplitAsOption(category) && !category.isSingleSplit

  const accountLabel = isExpense
    ? t('bankTransactions:RecordBankTransactionForm.label.paid_from', 'Paid from')
    : t('bankTransactions:RecordBankTransactionForm.label.deposited_in', 'Deposited in')

  const payeeLabel = isExpense
    ? t('bankTransactions:RecordBankTransactionForm.label.payee', 'Payee')
    : t('bankTransactions:RecordBankTransactionForm.label.payer', 'Payer')
  const payeePlaceholder = isExpense
    ? t('bankTransactions:RecordBankTransactionForm.placeholder.payee', 'Who you paid')
    : t('bankTransactions:RecordBankTransactionForm.placeholder.payer', 'Who paid you')
  const payeeRequiredMessage = isExpense
    ? t('bankTransactions:RecordBankTransactionForm.validation.payee_required', 'Payee is required')
    : t('bankTransactions:RecordBankTransactionForm.validation.payer_required', 'Payer is required')

  return (
    <Form
      className={classNames('Layer__RecordTransactionForm', isMobile && 'Layer__RecordTransactionForm--mobile')}
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
      }}
    >
      <form.Field
        name='account'
        validators={{ onDynamic: ({ value }) => required(t('bankTransactions:RecordBankTransactionForm.validation.account_required', 'Account is required'))(value) }}
      >
        {(field) => {
          const isCreatingAccount = isNewAccountOption(field.state.value)
          return (
            <RecordBankTransactionFormField withFieldLayout={!isCreatingAccount}>
              <CustomAccountComboBox
                inputId='record-transaction-account'
                label={accountLabel}
                placeholder={t('bankTransactions:RecordBankTransactionForm.placeholder.account', 'Select account...')}
                showLabel={!isCreatingAccount}
                inline={!isCreatingAccount && isInline}
                isInvalid={field.state.meta.errors.length > 0}
                isReadOnly={isAccountReadOnly}
                selectedAccount={field.state.value}
                onSelectAccount={field.handleChange}
              />
              <FieldErrors errors={field.state.meta.errors} className='Layer__RecordTransactionForm__Error' />
            </RecordBankTransactionFormField>
          )
        }}
      </form.Field>

      <form.Subscribe selector={state => isNewAccountOption(state.values.account)}>
        {isCreatingAccount => isCreatingAccount
          ? null
          : (
            <>
              <form.AppField
                name='description'
                validators={{ onDynamic: ({ value }) => required(payeeRequiredMessage)(value) }}
              >
                {field => (
                  <field.FormTextField
                    label={payeeLabel}
                    inline={isInline}
                    placeholder={payeePlaceholder}
                  />
                )}
              </form.AppField>

              <form.AppField
                name='date'
                validators={{
                  onDynamic: ({ value }) =>
                    required(t('bankTransactions:RecordBankTransactionForm.validation.date_required', 'Date is required'))(value)
                    ?? dateNotInFuture(t('bankTransactions:RecordBankTransactionForm.validation.date_in_future', 'Date cannot be in the future'))(value)
                    ?? dateNotBefore(ledgerStartCutoffDate, t('bankTransactions:RecordBankTransactionForm.validation.date_before_ledger_start_cutoff', 'Date cannot be before the ledger start cutoff date'))(value),
                }}
              >
                {field => (
                  <field.FormDatePickerField<CalendarDate>
                    label={t('common:label.date', 'Date')}
                    inline={isInline}
                    minDate={ledgerStartCutoffDate ? convertDateToLocalCalendarDate(ledgerStartCutoffDate) : undefined}
                    maxDate={today(getLocalTimeZone())}
                  />
                )}
              </form.AppField>

              <form.Subscribe selector={state => isMultiSplit && state.values.category === null}>
                {isAmountReadOnly => (
                  <form.AppField
                    name='amount'
                    validators={{ onDynamic: ({ value }) => positiveAmount(t('bankTransactions:RecordBankTransactionForm.validation.amount_greater_than_zero', 'Amount must be greater than zero'))(value) }}
                  >
                    {field => (
                      <field.FormNonRecursiveBigDecimalField
                        label={t('common:label.amount', 'Amount')}
                        inline={isInline}
                        mode='currency'
                        placeholder={formatCurrencyFromCents(0)}
                        isReadOnly={isAmountReadOnly}
                      />
                    )}
                  </form.AppField>
                )}
              </form.Subscribe>

              <form.Field
                name='category'
                validators={{ onDynamic: ({ value }) => isMultiSplit ? undefined : required(t('bankTransactions:RecordBankTransactionForm.validation.category_required', 'Category is required'))(value) }}
              >
                {field => (
                  <RecordBankTransactionFormField>
                    <RecordBankTransactionFormCategoryComboBox
                      label={t('common:label.category', 'Category')}
                      placeholder={t('bankTransactions:RecordBankTransactionForm.placeholder.category', 'Select category...')}
                      inline={isInline}
                      isInvalid={field.state.meta.errors.length > 0}
                      value={field.state.value}
                      onValueChange={field.handleChange}
                      transaction={transaction}
                      category={category}
                    />
                    <FieldErrors errors={field.state.meta.errors} className='Layer__RecordTransactionForm__Error' />
                  </RecordBankTransactionFormField>
                )}
              </form.Field>

              {hasTaxCodeOptions && (
                <form.Subscribe selector={state => state.values.category}>
                  {category => (
                    <form.Field name='taxCode'>
                      {field => (
                        <RecordBankTransactionFormField>
                          <Label size='sm'>{t('bankTransactions:RecordBankTransactionForm.label.tax_code', 'Tax code')}</Label>
                          <BankTransactionTaxCodeSelect
                            isMobile={isMobile}
                            options={taxCodeOptions}
                            selectedValue={getSelectedTaxCodeOption(field.state.value)}
                            onSelectedValueChange={option => field.handleChange(option?.value ?? null)}
                            isDisabled={category === null || isClassificationExclusion(category)}
                          />
                        </RecordBankTransactionFormField>
                      )}
                    </form.Field>
                  )}
                </form.Subscribe>
              )}

              <form.AppField name='memo'>
                {field => (
                  <field.FormTextAreaField
                    label={t('common:label.description', 'Description')}
                    inline={isInline}
                    placeholder={t('common:action.add_description', 'Add description')}
                  />
                )}
              </form.AppField>
            </>
          )}
      </form.Subscribe>
    </Form>
  )
}
