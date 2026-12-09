import { useCallback, useMemo, useState } from 'react'
import { Briefcase, FileText } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { BannerPlacement } from '@schemas/features/campaignBanners/bannerPlacement'
import { useGlobalDateRange } from '@providers/global/GlobalDateStore/GlobalDateStoreProvider'
import { useGetActiveTimeTracker } from '@api/businesses/[business-id]/time-tracking/tracker/active/get'
import { TimeTrackingServicesDrawerProvider, useTimeTrackingServicesDrawer } from '@providers/features/timeTracking/TimeTrackingServicesDrawerProvider/TimeTrackingServicesDrawerProvider'
import { type DropdownMenuItem } from '@ui/DropdownMenu/DropdownMenu'
import { View } from '@blocks/Layout/View/View'
import { DataTableHeaderMenu } from '@blocks/Table/DataTable/DataTableHeaderMenu'
import { CampaignBanners } from '@features/campaignBanners/CampaignBanners/CampaignBanners'
import { ActiveTimeTracker } from '@features/timeTracking/ActiveTimeTracker/ActiveTimeTracker'
import { TimeEntries } from '@features/timeTracking/TimeEntries/TimeEntries'
import { TimeTrackingServicesDrawer } from '@features/timeTracking/TimeTrackingServicesDrawer/TimeTrackingServicesDrawer'
import { TimeTrackingStats } from '@features/timeTracking/TimeTrackingStats/TimeTrackingStats'

export interface TimeTrackingStringOverrides {
  title?: string
}

export interface TimeTrackingProps {
  showTitle?: boolean
  onReportsClick?: () => void
  stringOverrides?: TimeTrackingStringOverrides
}

enum TimeTrackingHeaderMenuActions {
  Reports = 'Reports',
  Services = 'Services',
}

export const TimeTracking = ({ showTitle = true, onReportsClick, stringOverrides }: TimeTrackingProps) => {
  return (
    <TimeTrackingServicesDrawerProvider slots={{ Drawer: TimeTrackingServicesDrawer }}>
      <TimeTrackingContent showTitle={showTitle} onReportsClick={onReportsClick} stringOverrides={stringOverrides} />
    </TimeTrackingServicesDrawerProvider>
  )
}

const TimeTrackingContent = ({ showTitle, onReportsClick, stringOverrides }: TimeTrackingProps) => {
  const { t } = useTranslation()
  const { startDate, endDate } = useGlobalDateRange({ dateSelectionMode: 'full' })
  const { data: activeTimeEntry, isLoading: isActiveTimeEntryLoading, isError: isActiveTimeEntryError } = useGetActiveTimeTracker()
  const { openServicesDrawer } = useTimeTrackingServicesDrawer()
  const [isActiveTimerDrawerOpen, setIsActiveTimerDrawerOpen] = useState(false)

  const globalDateFilterParams = useMemo(
    () => ({ startDate, endDate }),
    [endDate, startDate],
  )

  const onStartTimer = useCallback(() => {
    setIsActiveTimerDrawerOpen(true)
  }, [])

  const menuItems = useMemo<DropdownMenuItem[]>(() => [
    ...(onReportsClick
      ? [{
        key: TimeTrackingHeaderMenuActions.Reports,
        onClick: onReportsClick,
        slots: { Icon: FileText },
        label: t('views:TimeTracking.label.reports', 'Reports'),
      }]
      : []),
    {
      key: TimeTrackingHeaderMenuActions.Services,
      onClick: openServicesDrawer,
      slots: { Icon: Briefcase },
      label: t('views:TimeTracking.services.title', 'Services'),
    },
  ], [openServicesDrawer, t, onReportsClick])

  return (
    <View
      notification={<CampaignBanners placement={BannerPlacement.TIME_TRACKING} />}
      title={stringOverrides?.title || t('views:TimeTracking.label.time_tracking', 'Time Tracking')}
      showHeader={showTitle}
      header={(
        <DataTableHeaderMenu
          ariaLabel={t('views:TimeTracking.label.additional_time_tracking_actions', 'Additional time tracking actions')}
          items={menuItems}
        />
      )}
    >
      <ActiveTimeTracker
        isDrawerOpen={isActiveTimerDrawerOpen}
        onDrawerOpenChange={setIsActiveTimerDrawerOpen}
      />
      <TimeTrackingStats selectedFilterParams={globalDateFilterParams} />
      <TimeEntries
        filterParams={globalDateFilterParams}
        onStartTimer={onStartTimer}
        isStartTimerDisabled={isActiveTimeEntryLoading || isActiveTimeEntryError || activeTimeEntry !== null}
      />
    </View>
  )
}
