import { S3PresignedUrlSchema } from '@schemas/common/s3PresignedUrl'
import { UnwrappedDataResponseSchema } from '@schemas/common/utils'
import { getAsMutation } from '@utils/shared/api/getAsMutation'
import { getWithQuery } from '@utils/shared/api/getWithQuery'
import { createMutationHook } from '@hooks/utils/swr/createMutationHook'

type GetServerPathDownloadParams = {
  businessId: string
  requestPath: string
}

const ServerPathDownloadReturnSchema = UnwrappedDataResponseSchema(S3PresignedUrlSchema)

const getServerPathDownload = getWithQuery<
  typeof ServerPathDownloadReturnSchema.Encoded,
  GetServerPathDownloadParams
>(
  ['businessId', 'requestPath'],
  ({ requestPath }) => requestPath,
)

const requestServerPathDownload = getAsMutation(getServerPathDownload)

export const useGetServerPathDownload = createMutationHook({
  tags: ['#server-path-download'],
  request: requestServerPathDownload,
  keyParams: ['requestPath'],
  argToBody: (_arg: undefined) => undefined,
  schema: ServerPathDownloadReturnSchema,
  swrOptions: { throwOnError: false },
})
