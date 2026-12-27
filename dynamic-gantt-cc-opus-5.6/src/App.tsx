import { Clock, Users } from 'lucide-react';
import { useReducer, useState } from 'react';
import styles from './App.module.css';
import { AppHeader } from './components/AppHeader';
import { ImportErrorModal } from './components/ImportErrorModal';
import { NameModal } from './components/NameModal';
import { TaskModal } from './components/TaskModal';
import { TimelineGrid } from './components/TimelineGrid';
import { parseProjectFile, serializeProject } from './domain/projectFile';
import { createInitialProject, getActiveTasks, projectReducer } from './domain/projectReducer';
import type { ProjectAction } from './domain/projectReducer';
import type { Task } from './domain/types';
import { useSwitchAnimation } from './hooks/useSwitchAnimation';
import { downloadText } from './lib/download';
import { log } from './lib/logger';

type OpenDialog =
  | { kind: 'none' }
  | { kind: 'addTask' }
  | { kind: 'editTask'; taskName: string }
  | { kind: 'addTimeline' }
  | { kind: 'addTeam' }
  | { kind: 'importError'; errors: string[] };

export function App() {
  const [project, dispatch] = useReducer(projectReducer, undefined, createInitialProject);
  const [dialog, setDialog] = useState<OpenDialog>({ kind: 'none' });
  const { isSwitching, beginSwitch } = useSwitchAnimation();

  const tasks = getActiveTasks(project);
  const timelineNames = project.timelines.map((timeline) => timeline.name);
  const closeDialog = () => setDialog({ kind: 'none' });

  function perform(action: ProjectAction) {
    log.debug('action', action.type);
    dispatch(action);
  }

  function handleTimelineSelect(name: string) {
    // Same handler, same commit: the browser sees new positions and the transition together.
    perform({ type: 'timelineSelected', name });
    beginSwitch();
  }

  function handleExport() {
    const now = new Date();
    const filename = `project-timelines-${now.toISOString().slice(0, 10)}.json`;
    downloadText(filename, serializeProject(project, now));
    log.info('exported', { timelines: project.timelines.length, teams: project.teams.length });
  }

  async function handleImport(file: File) {
    let text: string;
    try {
      text = await file.text();
    } catch (error) {
      log.error('could not read import file', error);
      setDialog({ kind: 'importError', errors: ['The file could not be read.'] });
      return;
    }
    const result = parseProjectFile(text);
    if (!result.ok) {
      log.warn('import rejected', result.errors);
      setDialog({ kind: 'importError', errors: result.errors });
      return;
    }
    perform({ type: 'projectReplaced', project: result.project });
    log.info('imported', {
      timelines: result.project.timelines.length,
      teams: result.project.teams.length,
    });
  }

  function renderTaskModal(task: Task | null) {
    return (
      <TaskModal
        task={task}
        teams={project.teams}
        otherTaskNames={tasks.filter((t) => t !== task).map((t) => t.name)}
        onSave={(saved) => {
          perform({ type: 'taskSaved', originalName: task?.name ?? null, task: saved });
          closeDialog();
        }}
        onDelete={() => {
          if (task) perform({ type: 'taskDeleted', name: task.name });
          closeDialog();
        }}
        onClose={closeDialog}
      />
    );
  }

  function renderDialog() {
    switch (dialog.kind) {
      case 'none':
        return null;
      case 'addTask':
        return renderTaskModal(null);
      case 'editTask': {
        const task = tasks.find((t) => t.name === dialog.taskName);
        return task ? renderTaskModal(task) : null;
      }
      case 'addTimeline':
        return (
          <NameModal
            icon={<Clock />}
            title="Add New Timeline"
            label="Timeline Name"
            saveLabel="Save Timeline"
            takenNames={timelineNames}
            onSave={(name) => {
              perform({ type: 'timelineAdded', name });
              closeDialog();
            }}
            onClose={closeDialog}
          />
        );
      case 'addTeam':
        return (
          <NameModal
            icon={<Users />}
            title="Add New Team"
            label="Team Name"
            saveLabel="Save Team"
            takenNames={project.teams}
            onSave={(name) => {
              perform({ type: 'teamAdded', name });
              closeDialog();
            }}
            onClose={closeDialog}
          />
        );
      case 'importError':
        return <ImportErrorModal errors={dialog.errors} onClose={closeDialog} />;
    }
  }

  return (
    <div className={styles.app}>
      <AppHeader
        timelineNames={timelineNames}
        activeTimeline={project.activeTimeline}
        canAddTask={project.teams.length > 0}
        onTimelineSelect={handleTimelineSelect}
        onAddTimeline={() => setDialog({ kind: 'addTimeline' })}
        onExport={handleExport}
        onImport={handleImport}
        onAddTeam={() => setDialog({ kind: 'addTeam' })}
        onAddTask={() => setDialog({ kind: 'addTask' })}
      />
      <TimelineGrid
        teams={project.teams}
        tasks={tasks}
        isSwitching={isSwitching}
        onTaskClick={(taskName) => setDialog({ kind: 'editTask', taskName })}
      />
      {renderDialog()}
    </div>
  );
}
