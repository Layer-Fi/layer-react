import { type ReactNode } from 'react'
import { useStore } from '@tanstack/react-form'
import { useTranslation } from 'react-i18next'

import { type AskFormPage } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { AskFormStepType } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormStep'
import { useIntlFormatter } from '@hooks/utils/i18n/useIntlFormatter'
import { useConnectAccount } from '@hooks/features/linkedAccounts/useConnectAccount'
import { Button } from '@ui/Button/Button'
import { HStack } from '@ui/Stack/Stack'
import { Span } from '@ui/Typography/Text'
import { type UnifiedAskFormApi } from '@features/bookkeeping/UnifiedAskForm/useUnifiedAskForm'
import { type UnifiedAskFormNavigation } from '@features/bookkeeping/UnifiedAskForm/useUnifiedAskFormNavigation'
import { getPageFooterLayout, type UnifiedAskFormPresentation } from '@features/bookkeeping/UnifiedAskForm/utils/routing'

type UnifiedAskFormPageFooterProps = {
  page: AskFormPage
  form: UnifiedAskFormApi
  navigation: UnifiedAskFormNavigation
  presentation: UnifiedAskFormPresentation
  autoAdvances: boolean
  action?: ReactNode
  onContinue: () => void
}

export const UnifiedAskFormPageFooter = ({ page, form, navigation, presentation, autoAdvances, action, onContinue }: UnifiedAskFormPageFooterProps) => {
  const { t } = useTranslation()
  const { formatNumber } = useIntlFormatter()
  const { visitedPages, canGoBack, routing, getPageError, isReadOnly } = navigation
  const { isConnecting, connect } = useConnectAccount()
  const isSubmitting = useStore(form.store, state => state.isSubmitting)
  const values = useStore(form.store, state => state.values)

  const { isTakeover, primaryAction, showsPrimary, showsFooterRow, connectsBeforeContinuing } = getPageFooterLayout({
    page,
    values,
    presentation,
    autoAdvances,
    routing,
    isReadOnly,
    hasAction: action !== undefined && action !== null,
  })
  // Currency and date fields commit on blur, so let the page validator check them after the press moves focus.
  const commitsOnBlur = page.steps.some(step =>
    step.type === AskFormStepType.Text && (step.inputType === 'CURRENCY' || step.inputType === 'DATE'),
  )
  const canContinue = (commitsOnBlur && !connectsBeforeContinuing) || getPageError(page, values) === undefined
  const isBusy = isSubmitting || isConnecting

  const onPrimary = () => {
    if (!connectsBeforeContinuing) {
      onContinue()
      return
    }

    void connect().then((isConnected) => {
      if (isConnected) onContinue()
    })
  }

  const getPrimaryLabel = () => {
    if (routing === 'error') return t('bookkeeping:UnifiedAskForm.UnifiedAskFormPageFooter.action.try_again', 'Try again')

    switch (primaryAction) {
      case 'CONNECT_ACCOUNT':
        return t('bookkeeping:UnifiedAskForm.UnifiedAskFormPageFooter.action.connect_account', 'Connect account')
      case 'REVIEW':
        return t('bookkeeping:UnifiedAskForm.UnifiedAskFormPageFooter.action.review', 'Review')
      case 'SUBMIT':
        return t('bookkeeping:UnifiedAskForm.UnifiedAskFormPageFooter.action.submit', 'Submit')
      case 'NEXT':
        return t('bookkeeping:UnifiedAskForm.UnifiedAskFormPageFooter.action.next', 'Next')
    }
  }

  return (
    <>
      {routing === 'error'
        ? (
          <HStack pi='md'>
            <Span size='sm' status='error'>
              {t('bookkeeping:UnifiedAskForm.UnifiedAskFormPageFooter.error.load_next_question', 'We couldn’t load the next question. Try again.')}
            </Span>
          </HStack>
        )
        : null}
      {showsFooterRow
        ? (
          <HStack
            className='Layer__UnifiedAskForm__Footer'
            justify={isTakeover ? 'end' : 'space-between'}
            align='center'
            gap='xs'
            pi='md'
          >
            {isTakeover
              ? action
              : (
                <Span size='xs' variant='subtle'>
                  {canGoBack
                    ? t('bookkeeping:UnifiedAskForm.UnifiedAskFormPageFooter.label.page_number', 'Page {{number}}', { number: formatNumber(visitedPages.length + 1) })
                    : null}
                </Span>
              )}
            {showsPrimary
              ? (
                <Button isDisabled={!canContinue || isBusy} isPending={routing === 'loading' || isBusy} onPress={onPrimary}>
                  {getPrimaryLabel()}
                </Button>
              )
              : null}
          </HStack>
        )
        : null}
    </>
  )
}
