import { forwardRef, type PropsWithChildren, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle, Info, X, XCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { createLegacyClassNames } from '@utils/shared/styles/legacyClassNames'
import { toDataProperties } from '@utils/shared/styles/toDataProperties'
import { Button, type ButtonProps } from '@ui/Button/Button'
import { HStack, VStack } from '@ui/Stack/Stack'
import { Heading } from '@ui/Typography/Heading'
import { Span } from '@ui/Typography/Text'

import './banner.scss'

const legacyClassNames = createLegacyClassNames({
  Layer__UI__Banner__IconContainer: 'Layer__UI__Banner__iconContainer',
  Layer__UI__Banner__Content: 'Layer__UI__Banner__content',
  Layer__UI__Banner__Description: 'Layer__UI__Banner__description',
  Layer__UI__Banner__Actions: 'Layer__UI__Banner__actions',
})

export const BANNER_CLASS_NAMES = {
  DEFAULT: 'Layer__UI__Banner',
  ICON_CONTAINER: legacyClassNames('Layer__UI__Banner__IconContainer'),
  CONTENT: legacyClassNames('Layer__UI__Banner__Content'),
  DESCRIPTION: legacyClassNames('Layer__UI__Banner__Description'),
  ACTIONS: legacyClassNames('Layer__UI__Banner__Actions'),
  DISMISS: 'Layer__UI__Banner__Dismiss',
}

export type BannerVariant = 'default' | 'info' | 'warning' | 'error' | 'success'

export type BannerProps = PropsWithChildren<{
  variant?: BannerVariant
  title: string
  description?: string
  slots?: { Icon?: ReactNode | null | undefined, Button?: ReactNode }
  ariaLabel?: string
  onDismiss?: () => void
}>

type AriaProperties = {
  'role': 'alert' | 'status' | 'region'
  'aria-atomic'?: boolean
  'aria-label'?: string
}

function getAriaProperties(
  variant: BannerVariant,
  ariaLabel?: string,
): AriaProperties {
  switch (variant) {
    case 'error':
    case 'warning':
      return { 'role': 'alert', 'aria-atomic': true }
    case 'success':
    case 'info':
      return { 'role': 'status', 'aria-atomic': true }
    case 'default':
    default:
      return { 'role': 'region', 'aria-label': ariaLabel ?? 'Notification' }
  }
}

const DEFAULT_ICON_SIZE = 20

function getDefaultIcon(variant: BannerVariant): ReactNode {
  switch (variant) {
    case 'warning':
      return <AlertTriangle size={DEFAULT_ICON_SIZE} />
    case 'error':
      return <XCircle size={DEFAULT_ICON_SIZE} />
    case 'success':
      return <CheckCircle size={DEFAULT_ICON_SIZE} />
    case 'info':
    case 'default':
    default:
      return <Info size={DEFAULT_ICON_SIZE} />
  }
}

function BannerContent({
  title,
  description,
  children,
}: PropsWithChildren<{
  title?: string
  description?: string
}>) {
  if (title || description) {
    return (
      <VStack gap='3xs' className={BANNER_CLASS_NAMES.CONTENT}>
        {title && (
          <Heading level={3} size='sm'>{title}</Heading>
        )}
        {description && (
          <Span className={BANNER_CLASS_NAMES.DESCRIPTION}>
            {description}
          </Span>
        )}
      </VStack>
    )
  }

  return (
    <HStack fluid className={BANNER_CLASS_NAMES.CONTENT}>
      {children}
    </HStack>
  )
}

const Banner = forwardRef<HTMLDivElement, BannerProps>((
  {
    variant = 'info',
    title,
    description,
    slots,
    children,
    ariaLabel,
    onDismiss,
  },
  ref,
) => {
  const { t } = useTranslation()
  const dataProperties = toDataProperties({ variant })
  const ariaProperties = getAriaProperties(variant, ariaLabel)

  const renderedIcon = slots?.Icon === null
    ? null
    : slots?.Icon ?? getDefaultIcon(variant)

  return (
    <HStack
      ref={ref}
      gap='md'
      align='center'
      justify='space-between'
      className={BANNER_CLASS_NAMES.DEFAULT}
      {...dataProperties}
      {...ariaProperties}
    >
      {renderedIcon && (
        <HStack align='center' justify='center' className={BANNER_CLASS_NAMES.ICON_CONTAINER}>
          {renderedIcon}
        </HStack>
      )}
      <BannerContent title={title} description={description}>
        {children}
      </BannerContent>
      {(slots?.Button || onDismiss) && (
        <HStack gap='xs' align='center' className={BANNER_CLASS_NAMES.ACTIONS}>
          {slots?.Button}
          {onDismiss && (
            <Button
              variant='outlined'
              icon
              className={BANNER_CLASS_NAMES.DISMISS}
              aria-label={t('ui:Banner.action.dismiss', 'Dismiss')}
              onPress={onDismiss}
            >
              <X size={16} />
            </Button>
          )}
        </HStack>
      )}
    </HStack>
  )
})
Banner.displayName = 'Banner'

export type BannerButtonProps = Omit<ButtonProps, 'variant'> & {
  variant?: ButtonProps['variant']
}

export const BannerButton = ({ variant = 'outlined', ...rest }: BannerButtonProps) => (
  <Button variant={variant} {...rest} />
)

export { Banner }
