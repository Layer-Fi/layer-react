import { createContext, type PropsWithChildren, useContext, useState } from 'react'
import { createStore, useStore } from 'zustand'

type TasksPeriodSelectionStoreShape = {
  isYearEndSelected: boolean
  actions: {
    selectYearEnd: () => void
    selectMonth: () => void
  }
}

const TasksPeriodSelectionStoreContext = createContext(
  createStore<TasksPeriodSelectionStoreShape>(() => ({
    isYearEndSelected: false,
    actions: {
      selectYearEnd: () => {},
      selectMonth: () => {},
    },
  })),
)

export function useIsYearEndSelected() {
  const store = useContext(TasksPeriodSelectionStoreContext)
  return useStore(store, state => state.isYearEndSelected)
}

export function useTasksPeriodSelectionActions() {
  const store = useContext(TasksPeriodSelectionStoreContext)
  return useStore(store, state => state.actions)
}

export function TasksPeriodSelectionStoreProvider(props: PropsWithChildren) {
  const [store] = useState(() =>
    createStore<TasksPeriodSelectionStoreShape>(set => ({
      isYearEndSelected: false,
      actions: {
        selectYearEnd: () => {
          set({ isYearEndSelected: true })
        },
        selectMonth: () => {
          set({ isYearEndSelected: false })
        },
      },
    })),
  )

  return (
    <TasksPeriodSelectionStoreContext.Provider value={store}>
      {props.children}
    </TasksPeriodSelectionStoreContext.Provider>
  )
}
