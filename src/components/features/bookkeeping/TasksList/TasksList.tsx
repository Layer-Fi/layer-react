import { useMemo } from 'react'

import { getCompletedTasks, getIncompleteTasks } from '@utils/features/bookkeeping/bookkeepingTasksFilters'
import { useSelectedTasksPeriod } from '@hooks/features/bookkeeping/useSelectedTasksPeriod'
import { TasksListDesktop } from '@features/bookkeeping/TasksList/TasksListDesktop'
import { TasksListMobile } from '@features/bookkeeping/TasksList/TasksListMobile'

import './tasksList.scss'

type TasksListProps = {
  pageSize?: number
  mobile?: boolean
}

export const TasksList = ({ pageSize = 8, mobile }: TasksListProps) => {
  const { period: activePeriod } = useSelectedTasksPeriod()

  const sortedTasks = useMemo(() => {
    const tasksInPeriod = activePeriod?.tasks ?? []

    return [...getIncompleteTasks(tasksInPeriod), ...getCompletedTasks(tasksInPeriod)]
  }, [activePeriod?.tasks])

  if (sortedTasks.length === 0) return null

  return mobile
    ? <TasksListMobile tasks={sortedTasks} />
    : <TasksListDesktop tasks={sortedTasks} pageSize={pageSize} />
}
