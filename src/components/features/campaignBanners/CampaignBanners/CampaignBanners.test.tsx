import { type PropsWithChildren } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { type LayerEvent, LayerEventComponent, LayerEventType } from '@schemas/common/layerEvents'
import { BannerPlacement } from '@schemas/features/campaignBanners/bannerPlacement'
import { CampaignBanners } from '@features/campaignBanners/CampaignBanners/CampaignBanners'

import { bannersInEveryPlacement, makeBanner } from '@fixtures/campaignBanners/mocks'
import { post as postDismissBanner } from '@msw/api/businesses/[business-id]/banners/[banner-id]/dismiss/post'
import { get as getBanners } from '@msw/api/businesses/[business-id]/banners/get'
import { bannerStore } from '@msw/api/businesses/[business-id]/banners/store'
import { get as getTaxPacketDownload } from '@msw/api/businesses/[business-id]/reports/tax-packets/[tax-packet-id]/download/get'
import { server } from '@msw/node'
import { LayerTestProvider } from '@testUtils/render/LayerTestProvider'

const BANNER = makeBanner()

const renderCampaignBanners = (onEvent?: (event: LayerEvent) => void) => {
  const user = userEvent.setup()

  const wrapper = ({ children }: PropsWithChildren) => (
    <LayerTestProvider eventCallbacks={onEvent ? { onEvent } : undefined}>{children}</LayerTestProvider>
  )

  return {
    user,
    ...render(<CampaignBanners placement={BannerPlacement.BOOKKEEPING_OVERVIEW} />, { wrapper }),
  }
}

describe('CampaignBanners', () => {
  it('requests the banners once and renders the actions of banners for its placement', async () => {
    const onRequest = vi.fn(({ request }: { request: Request }) => {
      expect(new URL(request.url).searchParams.has('placement')).toBe(false)
    })
    server.use(getBanners.mock(bannersInEveryPlacement([BANNER]), { onRequest }))

    renderCampaignBanners()

    expect(await screen.findByRole('heading', { name: BANNER.title })).toBeInTheDocument()
    expect(screen.getByText(BANNER.description)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Download' })).toBeInTheDocument()

    const link = screen.getByRole('link', { name: 'Learn more' })
    expect(link).toHaveAttribute('href', 'https://www.layerfi.com')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(onRequest).toHaveBeenCalled()
  })

  it('shows only banners for its placement', async () => {
    const elsewhere = makeBanner({ id: '00000000-0000-4000-8000-000000000002', title: 'Invoices only' })
    const here = makeBanner({ id: '00000000-0000-4000-8000-000000000003', title: 'Overview only' })
    server.use(getBanners.mock({
      banners: { [BANNER.id]: BANNER, [elsewhere.id]: elsewhere, [here.id]: here },
      byPlacement: {
        [BannerPlacement.BOOKKEEPING_OVERVIEW]: [here.id, BANNER.id],
        [BannerPlacement.INVOICES]: [elsewhere.id, BANNER.id],
      },
    }))

    renderCampaignBanners()

    expect(await screen.findByRole('heading', { name: here.title })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: BANNER.title })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: elsewhere.title })).not.toBeInTheDocument()
  })

  it('removes a dismissed banner and emits an event', async () => {
    bannerStore.save(BANNER)
    const onDismissRequest = vi.fn()
    server.use(postDismissBanner.mock(undefined, { onRequest: onDismissRequest }))
    const onEvent = vi.fn<(event: LayerEvent) => void>()
    const { user } = renderCampaignBanners(onEvent)

    await user.click(await screen.findByRole('button', { name: 'Dismiss' }))

    await waitFor(() => expect(screen.queryByRole('heading', { name: BANNER.title })).not.toBeInTheDocument())
    expect(onDismissRequest).toHaveBeenCalledTimes(1)
    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        type: LayerEventType.CampaignBannerDismissed,
        payload: { bannerId: BANNER.id, templateKey: BANNER.templateKey, placement: BannerPlacement.BOOKKEEPING_OVERVIEW },
        // expect.objectContaining returns any; the cast satisfies no-unsafe-assignment for this matcher.
        metadata: expect.objectContaining({ component: LayerEventComponent.CampaignBanners }) as object,
      }),
    )
  })

  it('requests the download path when the download action is pressed', async () => {
    server.use(getBanners.mock(bannersInEveryPlacement([BANNER])))
    const onDownloadRequest = vi.fn(({ request }: { request: Request }) => {
      expect(new URL(request.url).pathname).toBe('/v1/businesses/00000000-0000-4000-8000-000000000001/reports/tax-packets/00000000-0000-4000-8000-000000002026/download')
    })
    server.use(getTaxPacketDownload.mock(undefined, { onRequest: onDownloadRequest }))
    const { user } = renderCampaignBanners()

    await user.click(await screen.findByRole('button', { name: 'Download' }))

    await waitFor(() => expect(onDownloadRequest).toHaveBeenCalledTimes(1))
  })
})
