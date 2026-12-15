import { type ReactNode } from 'react'

import { createLegacyClassNames } from '@utils/shared/styles/legacyClassNames'
import { BackButton } from '@ui/Button/BackButton'
import { HStack, VStack } from '@ui/Stack/Stack'
import { Span } from '@ui/Typography/Text'
import { UnifiedReportDetailBreadcrumb } from '@features/unifiedReports/UnifiedReportDetailBreadcrumb/UnifiedReportDetailBreadcrumb'

import './unifiedReportBreadcrumbHeader.scss'

const legacyClassNames = createLegacyClassNames({
  Layer__UnifiedReports__DetailHeader: 'Layer__UnifiedReport__DetailHeader',
})

type UnifiedReportBreadcrumbHeaderProps = {
  subtitle: string
  onBack: () => void
  actions?: ReactNode
}

export const UnifiedReportBreadcrumbHeader = ({ subtitle, onBack, actions }: UnifiedReportBreadcrumbHeaderProps) => (
  <HStack
    pb='lg'
    pi='lg'
    align='center'
    justify='space-between'
    className={legacyClassNames('Layer__UnifiedReports__DetailHeader')}
  >
    <HStack gap='sm' align='center'>
      <BackButton onPress={onBack} />
      <VStack gap='3xs'>
        <UnifiedReportDetailBreadcrumb />
        <Span size='sm' variant='subtle'>{subtitle}</Span>
      </VStack>
    </HStack>
    {actions}
  </HStack>
)
