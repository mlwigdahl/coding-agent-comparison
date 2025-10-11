import { test, expect } from '@playwright/test';

test.describe('Import/Export Workflow', () => {
  test('should export timeline data', async ({ page }) => {
    await page.goto('/');

    // Step 1: Create timeline with team and task
    await page.click('button[aria-label="Add new timeline"]');
    await page.fill('#timeline-name', 'Export Timeline');
    await page.click('button[data-testid="timeline-submit-button"]');

    await page.click('button:has-text("+ Add Team")');
    await page.fill('#team-name', 'Backend Team');
    await page.click('button[data-testid="team-submit-button"]');

    await page.click('button:has-text("+ Add Task")');
    await page.fill('#task-name', 'API Development');
    await page.selectOption('#task-team', 'Backend Team');
    await page.selectOption('#task-start-quarter', 'Q2 2025');
    await page.selectOption('#task-end-quarter', 'Q3 2025');
    await page.fill('#task-progress', '75');
    await page.selectOption('#task-color', 'blue');
    await page.click('button[data-testid="task-submit-button"]');

    // Verify task is visible
    await expect(page.locator('text=API Development')).toBeVisible();
    await expect(page.locator('text=75%')).toBeVisible();

    // Step 2: Export data (initiates download)
    const downloadPromise = page.waitForEvent('download');
    await page.click('button[data-testid="export-button"]');
    const download = await downloadPromise;

    // Verify download occurred
    expect(download.suggestedFilename()).toMatch(/gantt-timeline-.*\.json/);
  });

  test('should allow multiple timelines and teams', async ({ page }) => {
    await page.goto('/');

    // Create first timeline
    await page.click('button[aria-label="Add new timeline"]');
    await page.fill('#timeline-name', 'Timeline A');
    await page.click('button[data-testid="timeline-submit-button"]');

    // Create teams
    await page.click('button:has-text("+ Add Team")');
    await page.fill('#team-name', 'Team Alpha');
    await page.click('button[data-testid="team-submit-button"]');

    await page.click('button:has-text("+ Add Team")');
    await page.fill('#team-name', 'Team Beta');
    await page.click('button[data-testid="team-submit-button"]');

    // Add task to Timeline A
    await page.click('button:has-text("+ Add Task")');
    await page.fill('#task-name', 'Task A1');
    await page.selectOption('#task-team', 'Team Alpha');
    await page.selectOption('#task-start-quarter', 'Q1 2025');
    await page.selectOption('#task-end-quarter', 'Q1 2025');
    await page.fill('#task-progress', '50');
    await page.selectOption('#task-color', 'blue');
    await page.click('button[data-testid="task-submit-button"]');

    // Verify Task A1 is visible
    await expect(page.locator('text=Task A1')).toBeVisible();

    // Create second timeline
    await page.click('button[aria-label="Add new timeline"]');
    await page.fill('#timeline-name', 'Timeline B');
    await page.click('button[data-testid="timeline-submit-button"]');

    // Add task to Timeline B
    await page.click('button:has-text("+ Add Task")');
    await page.fill('#task-name', 'Task B1');
    await page.selectOption('#task-team', 'Team Beta');
    await page.selectOption('#task-start-quarter', 'Q2 2025');
    await page.selectOption('#task-end-quarter', 'Q2 2025');
    await page.fill('#task-progress', '25');
    await page.selectOption('#task-color', 'indigo');
    await page.click('button[data-testid="task-submit-button"]');

    // Verify both timelines exist in selector
    const timelineSelect = page.locator('select');
    await expect(timelineSelect).toContainText('Timeline A');
    await expect(timelineSelect).toContainText('Timeline B');

    // Verify both teams exist
    await expect(page.locator('text=Team Alpha')).toBeVisible();
    await expect(page.locator('text=Team Beta')).toBeVisible();

    // Verify current timeline has Task B1
    await expect(page.locator('text=Task B1')).toBeVisible();

    // Switch to Timeline A and verify its task
    await page.selectOption('select', { label: 'Timeline A' });
    await page.waitForTimeout(500);
    await expect(page.locator('text=Task A1')).toBeVisible();
  });
});
