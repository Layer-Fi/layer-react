import { useGetServerPathDownload } from '@hooks/utils/download/useGetServerPathDownload'
import { useSizeClass } from '@hooks/utils/size/useWindowSize'
import InvisibleDownload, { useInvisibleDownload } from '@components/utility/InvisibleDownload'
import { DownloadButton } from '@ui/Button/DownloadButton'

type UnifiedReportDownloadCellButtonProps = {
  requestPath: string
}

export function UnifiedReportDownloadCellButton({ requestPath }: UnifiedReportDownloadCellButtonProps) {
  const { isDesktop } = useSizeClass()
  const { invisibleDownloadRef, triggerInvisibleDownload } = useInvisibleDownload()

  const { trigger, isMutating, isError } = useGetServerPathDownload({
    requestPath,
    swrOptions: { onSuccess: ({ presignedUrl }) => triggerInvisibleDownload({ url: presignedUrl }) },
  })

  return (
    <>
      <DownloadButton
        icon={!isDesktop}
        onPress={() => { void trigger() }}
        isPending={isMutating}
        requestFailed={isError}
      />
      <InvisibleDownload ref={invisibleDownloadRef} />
    </>
  )
}
