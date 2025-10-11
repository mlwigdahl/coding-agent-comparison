import { useState } from 'react';
import { AppProvider, useAppContext } from '@/context/AppContext';
import { Header } from '@/components/Header/Header';
import { TimelineGrid } from '@/components/Timeline/TimelineGrid';
import { Swimlane } from '@/components/Swimlane/Swimlane';
import { TaskModal } from '@/components/Modals/TaskModal';
import { TeamModal } from '@/components/Modals/TeamModal';
import { TimelineModal } from '@/components/Modals/TimelineModal';
import { useFileIO } from '@/hooks/useFileIO';
import { Task } from '@/types';

function AppContent() {
  const { state, setActiveTimeline, importData } = useAppContext();

  // Modal state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [timelineModalOpen, setTimelineModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | undefined>(undefined);
  const [taskModalMode, setTaskModalMode] = useState<'add' | 'edit'>('add');

  // File I/O hooks
  const { handleExport, handleImport, error, clearError } = useFileIO(state, importData);

  // Get active timeline
  const activeTimeline = state.timelines.find((t) => t.id === state.activeTimelineId);

  // Group tasks by team for the active timeline
  const tasksByTeam = state.teams.reduce((acc, team) => {
    acc[team.name] = activeTimeline?.tasks.filter((task) => task.team === team.name) || [];
    return acc;
  }, {} as Record<string, Task[]>);

  // Handlers
  const handleTimelineChange = (timelineId: string) => {
    setActiveTimeline(timelineId);
  };

  const handleAddTimeline = () => {
    setTimelineModalOpen(true);
  };

  const handleAddTeam = () => {
    setTeamModalOpen(true);
  };

  const handleAddTask = () => {
    setSelectedTask(undefined);
    setTaskModalMode('add');
    setTaskModalOpen(true);
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setTaskModalMode('edit');
    setTaskModalOpen(true);
  };

  const handleTaskModalClose = () => {
    setTaskModalOpen(false);
    setSelectedTask(undefined);
  };

  const handleTeamModalClose = () => {
    setTeamModalOpen(false);
  };

  const handleTimelineModalClose = () => {
    setTimelineModalOpen(false);
  };

  return (
    <div className="w-full h-full flex flex-col bg-gray-50">
      {/* Header */}
      <Header
        timelines={state.timelines}
        activeTimelineId={state.activeTimelineId}
        onTimelineChange={handleTimelineChange}
        onAddTimeline={handleAddTimeline}
        onAddTeam={handleAddTeam}
        onAddTask={handleAddTask}
        onExport={handleExport}
        onImport={handleImport}
      />

      {/* Error notification */}
      {error && (
        <div className="bg-red-50 border-b border-red-200 text-red-700 px-6 py-3">
          <div className="flex justify-between items-center">
            <span>{error}</span>
            <button
              onClick={clearError}
              className="text-red-700 hover:text-red-900 font-bold"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Timeline Grid */}
      <div className="flex-1 overflow-hidden">
        {activeTimeline ? (
          <TimelineGrid key={state.activeTimelineId}>
            {state.teams.map((team) => (
              <Swimlane
                key={`${state.activeTimelineId}-${team.name}`}
                teamName={team.name}
                tasks={tasksByTeam[team.name]}
                onTaskClick={handleTaskClick}
              />
            ))}
          </TimelineGrid>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <p className="text-lg mb-2">No timeline selected</p>
              <button
                onClick={handleAddTimeline}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
              >
                Create Your First Timeline
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={taskModalOpen}
        onClose={handleTaskModalClose}
        task={selectedTask}
        mode={taskModalMode}
      />

      <TeamModal
        isOpen={teamModalOpen}
        onClose={handleTeamModalClose}
      />

      <TimelineModal
        isOpen={timelineModalOpen}
        onClose={handleTimelineModalClose}
      />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
