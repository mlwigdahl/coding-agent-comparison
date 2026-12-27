import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, test } from 'vitest';
import example from '../tests/fixtures/example-project.json?raw';
import { App } from './App';
import { QUARTER_LABELS } from './domain/quarters';

const button = (name: string) => screen.getByRole('button', { name });
const pill = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name},`) });
const dialog = () => within(screen.getByRole('dialog'));
const optionsOf = (label: string) =>
  within(dialog().getByLabelText(label))
    .getAllByRole('option')
    .map((option) => option.textContent);

async function importText(text: string) {
  await userEvent.upload(
    screen.getByLabelText('Import file'),
    new File([text], 'project.json', { type: 'application/json' }),
  );
}

describe('on first load', () => {
  beforeEach(() => void render(<App />));

  test('shows the header, the grid and a hint', () => {
    expect(
      screen.getByRole('heading', { name: 'Dynamic Project Timeline - Quarterly View' }),
    ).toBeInTheDocument();
    for (const name of ['New timeline', 'Export', 'Import', 'Add Team']) {
      expect(button(name)).toBeEnabled();
    }
    expect(button('Add Task')).toBeDisabled();
    expect(button('Add Task')).toHaveAttribute('title', 'Add a team first');
    expect(screen.getAllByTestId('quarter-cell').map((cell) => cell.textContent)).toEqual(
      QUARTER_LABELS,
    );
    expect(screen.getByText('Add a team or import a file to get started.')).toBeInTheDocument();
  });

  test('adds a team with a trimmed name', async () => {
    await userEvent.click(button('Add Team'));
    expect(dialog().getByRole('heading')).toHaveTextContent('Add New Team');
    await userEvent.type(dialog().getByLabelText('Team Name'), '  Core  ');
    await userEvent.click(dialog().getByRole('button', { name: 'Save Team' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('swimlane').textContent).toBe('Core (0)');
    expect(button('Add Task')).toBeEnabled();
  });
});

describe('with the example project', () => {
  beforeEach(async () => {
    render(<App />);
    await importText(example);
    await screen.findByText('Pet Fish');
  });

  test('shows teams with counts, and tasks with percentages', () => {
    expect(screen.getAllByTestId('swimlane').map((lane) => lane.textContent)).toEqual([
      'Pet Fish (2)',
      'Infrastructure (1)',
    ]);
    expect(pill('Onboarding Flow')).toHaveTextContent('Onboarding Flow90%');
  });

  test('adds an empty timeline, rejecting blank and duplicate names', async () => {
    await userEvent.click(button('New timeline'));
    expect(dialog().getByRole('heading')).toHaveTextContent('Add New Timeline');
    const save = dialog().getByRole('button', { name: 'Save Timeline' });
    await userEvent.click(save);
    expect(dialog().getByRole('alert')).toHaveTextContent('Name is required.');
    const input = dialog().getByLabelText('Timeline Name');
    await userEvent.type(input, 'Main Timeline ');
    await userEvent.click(save);
    expect(dialog().getByRole('alert')).toHaveTextContent('"Main Timeline" already exists.');
    await userEvent.clear(input);
    await userEvent.type(input, 'Plan C{Enter}');
    expect(screen.getByLabelText('Timeline')).toHaveValue('Plan C');
    expect(screen.queryAllByTestId('task-pill')).toHaveLength(0);
    expect(screen.getAllByTestId('swimlane')).toHaveLength(2);
  });

  test('edit dialog is filled in with the task', async () => {
    await userEvent.click(pill('Dispense -- Basic'));
    expect(dialog().getByRole('heading')).toHaveTextContent('Edit Task');
    expect(dialog().getByLabelText('Task Name')).toHaveValue('Dispense -- Basic');
    expect(dialog().getByLabelText('Team')).toHaveDisplayValue('Pet Fish');
    expect(dialog().getByLabelText('Start Quarter')).toHaveDisplayValue('Q3 2025');
    expect(dialog().getByLabelText('End Quarter')).toHaveDisplayValue('Q4 2025');
    expect(dialog().getByLabelText('Progress (%)')).toHaveValue(0);
    expect(dialog().getByLabelText('Color Theme')).toHaveDisplayValue('Indigo');
    expect(optionsOf('Team')).toEqual(['Pet Fish', 'Infrastructure']);
    expect(optionsOf('Start Quarter')).toEqual(QUARTER_LABELS);
    expect(optionsOf('End Quarter')).toEqual(QUARTER_LABELS);
    expect(optionsOf('Color Theme')).toEqual(['Blue', 'Indigo']);
    expect(
      dialog()
        .getAllByRole('button')
        .map((b) => b.textContent?.trim()),
    ).toEqual(['Update Task', 'Delete', 'Cancel']);
  });

  test('add dialog has defaults, and Delete there adds nothing', async () => {
    await userEvent.click(button('Add Task'));
    expect(dialog().getByRole('heading')).toHaveTextContent('Add Task');
    expect(dialog().getByLabelText('Task Name')).toHaveValue('');
    expect(dialog().getByLabelText('Team')).toHaveDisplayValue('Pet Fish');
    expect(dialog().getByLabelText('Start Quarter')).toHaveDisplayValue('Q1 2025');
    expect(dialog().getByLabelText('End Quarter')).toHaveDisplayValue('Q1 2025');
    expect(dialog().getByLabelText('Progress (%)')).toHaveValue(0);
    expect(dialog().getByLabelText('Color Theme')).toHaveDisplayValue('Blue');
    await userEvent.type(dialog().getByLabelText('Task Name'), 'Temp');
    await userEvent.click(dialog().getByRole('button', { name: 'Delete' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('task-pill')).toHaveLength(3);
  });

  test('invalid edits show errors under their fields and are not saved', async () => {
    await userEvent.click(pill('Onboarding Flow'));
    const name = dialog().getByLabelText('Task Name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Signature Capture');
    await userEvent.selectOptions(dialog().getByLabelText('Start Quarter'), 'Q4 2025');
    const progress = dialog().getByLabelText('Progress (%)');
    await userEvent.clear(progress);
    await userEvent.type(progress, '101');
    await userEvent.click(dialog().getByRole('button', { name: 'Update Task' }));

    expect(name).toHaveAccessibleDescription('"Signature Capture" already exists.');
    expect(dialog().getByLabelText('End Quarter')).toHaveAccessibleDescription(
      'End quarter must not be before start quarter.',
    );
    expect(progress).toHaveAccessibleDescription('Enter a whole number from 0 to 100.');

    await userEvent.click(dialog().getByRole('button', { name: 'Cancel' }));
    expect(pill('Onboarding Flow')).toHaveTextContent('90%');
  });

  test('a rejected import lists the problems and keeps the data', async () => {
    await importText('{ nope');
    expect(await screen.findByText('The file is not valid JSON.')).toBeInTheDocument();
    await userEvent.click(button('Close'));
    expect(screen.getAllByTestId('task-pill')).toHaveLength(3);

    const bad = JSON.parse(example) as { swimlanes: unknown[] };
    bad.swimlanes.push(...Array<number>(12).fill(1));
    await importText(JSON.stringify(bad));
    expect(await screen.findByText('…and 2 more')).toBeInTheDocument();
  });
});
