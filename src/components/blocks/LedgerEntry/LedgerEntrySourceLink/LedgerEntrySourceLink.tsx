import { type LedgerEntrySourceType } from '@schemas/features/generalLedger/ledgerEntrySource'
import { convertLedgerEntrySourceToLinkingMetadata } from '@utils/features/generalLedger/ledgerEntrySourceLinkingMetadata'
import { useInAppLinkContext } from '@providers/common/InAppLink/InAppLinkContext'
import { Badge } from '@ui/Badge/Badge'

export const LedgerEntrySourceLink = ({ source }: { source: LedgerEntrySourceType }) => {
  const { renderInAppLink } = useInAppLinkContext()
  const defaultBadge = <Badge>{source.entityName}</Badge>

  if (!renderInAppLink) return defaultBadge

  return renderInAppLink(convertLedgerEntrySourceToLinkingMetadata(source)) ?? defaultBadge
}
