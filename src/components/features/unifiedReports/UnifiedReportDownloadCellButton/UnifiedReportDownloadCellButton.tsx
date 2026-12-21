import { CloudDownload, RefreshCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useGetServerPathDownload } from '@hooks/utils/download/useGetServerPathDownload'
import { useSizeClass } from '@hooks/utils/size/useWindowSize'
import InvisibleDownload, { useInvisibleDownload } from '@components/utility/InvisibleDownload'
import { Button } from '@ui/Button/Button'

type UnifiedReportDownloadCellButtonProps = {
  requestPath: string
}

export function UnifiedReportDownloadCellButton({ requestPath }: UnifiedReportDownloadCellButtonProps) {
  const { t } = useTranslation()
  const { isDesktop } = useSizeClass()
  const { invisibleDownloadRef, triggerInvisibleDownload } = useInvisibleDownload()

  const { trigger, isMutating, isError } = useGetServerPathDownload({
    requestPath,
    swrOptions: { onSuccess: ({ presignedUrl }) => triggerInvisibleDownload({ url: presignedUrl }) },
  })

  const buttonText = isError
    ? t('common:action.retry_label', 'Retry')
    : t('common:action.download_label', 'Download')

  return (
    <>
      <Button
        variant='outlined'
        onPress={() => { void trigger() }}
        isPending={isMutating}
        isDisabled={isMutating}
        icon={!isDesktop}
        aria-label={isDesktop ? undefined : buttonText}
      >
        {isDesktop && buttonText}
        {isError ? <RefreshCcw size={12} /> : <CloudDownload size={16} />}
      </Button>
      <InvisibleDownload ref={invisibleDownloadRef} />
    </>
  )
}
