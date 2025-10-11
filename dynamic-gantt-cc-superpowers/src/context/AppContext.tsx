import { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, Task, Timeline } from '@/types';

// Action types
type Action =
  | { type: 'ADD_TEAM'; payload: string }
  | { type: 'DELETE_TEAM'; payload: string }
  | { type: 'ADD_TIMELINE'; payload: string }
  | { type: 'DELETE_TIMELINE'; payload: string }
  | { type: 'SET_ACTIVE_TIMELINE'; payload: string }
  | { type: 'ADD_TASK'; payload: Omit<Task, 'id'> }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'IMPORT_DATA'; payload: AppState }
  | { type: 'RESET' };

// Initial state
const initialState: AppState = {
  teams: [],
  timelines: [],
  activeTimelineId: null,
};

// Reducer
function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_TEAM': {
      return {
        ...state,
        teams: [...state.teams, { name: action.payload }],
      };
    }

    case 'DELETE_TEAM': {
      const teamName = action.payload;

      // Remove team
      const teams = state.teams.filter((t) => t.name !== teamName);

      // Remove all tasks with this team from all timelines
      const timelines = state.timelines.map((timeline) => ({
        ...timeline,
        tasks: timeline.tasks.filter((task) => task.team !== teamName),
      }));

      return {
        ...state,
        teams,
        timelines,
      };
    }

    case 'ADD_TIMELINE': {
      const newTimeline: Timeline = {
        id: `timeline-${Date.now()}-${Math.random()}`,
        name: action.payload,
        tasks: [],
      };

      return {
        ...state,
        timelines: [...state.timelines, newTimeline],
        activeTimelineId: state.activeTimelineId || newTimeline.id,
      };
    }

    case 'DELETE_TIMELINE': {
      const timelines = state.timelines.filter((t) => t.id !== action.payload);

      let activeTimelineId = state.activeTimelineId;
      if (activeTimelineId === action.payload) {
        activeTimelineId = timelines[0]?.id || null;
      }

      return {
        ...state,
        timelines,
        activeTimelineId,
      };
    }

    case 'SET_ACTIVE_TIMELINE': {
      return {
        ...state,
        activeTimelineId: action.payload,
      };
    }

    case 'ADD_TASK': {
      if (!state.activeTimelineId) {
        return state;
      }

      const newTask: Task = {
        ...action.payload,
        id: `task-${Date.now()}-${Math.random()}`,
      };

      const timelines = state.timelines.map((timeline) =>
        timeline.id === state.activeTimelineId
          ? {
              ...timeline,
              tasks: [...timeline.tasks, newTask],
            }
          : timeline
      );

      return {
        ...state,
        timelines,
      };
    }

    case 'UPDATE_TASK': {
      if (!state.activeTimelineId) {
        return state;
      }

      const timelines = state.timelines.map((timeline) =>
        timeline.id === state.activeTimelineId
          ? {
              ...timeline,
              tasks: timeline.tasks.map((task) =>
                task.id === action.payload.id ? action.payload : task
              ),
            }
          : timeline
      );

      return {
        ...state,
        timelines,
      };
    }

    case 'DELETE_TASK': {
      if (!state.activeTimelineId) {
        return state;
      }

      const timelines = state.timelines.map((timeline) =>
        timeline.id === state.activeTimelineId
          ? {
              ...timeline,
              tasks: timeline.tasks.filter((task) => task.id !== action.payload),
            }
          : timeline
      );

      return {
        ...state,
        timelines,
      };
    }

    case 'IMPORT_DATA': {
      return action.payload;
    }

    case 'RESET': {
      return initialState;
    }

    default:
      return state;
  }
}

// Context
interface AppContextValue {
  state: AppState;
  addTeam: (name: string) => void;
  deleteTeam: (name: string) => void;
  addTimeline: (name: string) => void;
  deleteTimeline: (id: string) => void;
  setActiveTimeline: (id: string) => void;
  addTask: (task: Omit<Task, 'id'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  importData: (data: AppState) => void;
  reset: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const value: AppContextValue = {
    state,
    addTeam: (name) => dispatch({ type: 'ADD_TEAM', payload: name }),
    deleteTeam: (name) => dispatch({ type: 'DELETE_TEAM', payload: name }),
    addTimeline: (name) => dispatch({ type: 'ADD_TIMELINE', payload: name }),
    deleteTimeline: (id) => dispatch({ type: 'DELETE_TIMELINE', payload: id }),
    setActiveTimeline: (id) => dispatch({ type: 'SET_ACTIVE_TIMELINE', payload: id }),
    addTask: (task) => dispatch({ type: 'ADD_TASK', payload: task }),
    updateTask: (task) => dispatch({ type: 'UPDATE_TASK', payload: task }),
    deleteTask: (id) => dispatch({ type: 'DELETE_TASK', payload: id }),
    importData: (data) => dispatch({ type: 'IMPORT_DATA', payload: data }),
    reset: () => dispatch({ type: 'RESET' }),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
