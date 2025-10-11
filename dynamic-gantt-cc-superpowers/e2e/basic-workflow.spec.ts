import { test, expect } from '@playwright/test';

test.describe('Basic Workflow', () => {
  test('should create team, create task, and view on timeline', async ({ page }) => {
    // Navigate to the app
    await page.goto('/');

    // Step 1: Create a timeline first
    await page.click('button[aria-label="Add new timeline"]');
    await page.fill('#timeline-name', 'My First Timeline');
    await page.click('button[data-testid="timeline-submit-button"]');

    // Verify timeline was created
    await expect(page.locator('select')).toContainText('My First Timeline');

    // Step 2: Create a team
    await page.click('button:has-text("+ Add Team")');
    await page.fill('#team-name', 'Engineering');
    await page.click('button[data-testid="team-submit-button"]');

    // Verify team appears in the timeline grid
    await expect(page.locator('text=Engineering')).toBeVisible();

    // Step 3: Create a task
    await page.click('button:has-text("+ Add Task")');

    // Fill out task form
    await page.fill('#task-name', 'Build Feature X');
    await page.selectOption('#task-team', 'Engineering');
    await page.selectOption('#task-start-quarter', 'Q1 2025');
    await page.selectOption('#task-end-quarter', 'Q2 2025');
    await page.fill('#task-progress', '50');
    await page.selectOption('#task-color', 'blue');
    await page.click('button[data-testid="task-submit-button"]');

    // Step 4: Verify task appears on timeline
    await expect(page.locator('text=Build Feature X')).toBeVisible();

    // Verify task shows progress
    await expect(page.locator('text=50%')).toBeVisible();
  });

  test('should handle empty state gracefully', async ({ page }) => {
    await page.goto('/');

    // Should show no timeline selected message
    await expect(page.locator('text=No timeline selected')).toBeVisible();
    await expect(page.locator('text=Create Your First Timeline')).toBeVisible();

    // Click to create first timeline
    await page.click('button:has-text("Create Your First Timeline")');

    // Fill the form
    await page.fill('#timeline-name', 'Initial Timeline');
    await page.click('button[data-testid="timeline-submit-button"]');

    // Should now show the timeline grid (no more empty state)
    await expect(page.locator('text=No timeline selected')).not.toBeVisible();
  });

  test('should allow editing an existing task', async ({ page }) => {
    await page.goto('/');

    // Setup: Create timeline, team, and task
    await page.click('button[aria-label="Add new timeline"]');
    await page.fill('#timeline-name', 'Edit Test Timeline');
    await page.click('button[data-testid="timeline-submit-button"]');

    await page.click('button:has-text("+ Add Team")');
    await page.fill('#team-name', 'QA Team');
    await page.click('button[data-testid="team-submit-button"]');

    await page.click('button:has-text("+ Add Task")');
    await page.fill('#task-name', 'Test Feature');
    await page.selectOption('#task-team', 'QA Team');
    await page.selectOption('#task-start-quarter', 'Q1 2025');
    await page.selectOption('#task-end-quarter', 'Q1 2025');
    await page.fill('#task-progress', '0');
    await page.selectOption('#task-color', 'indigo');
    await page.click('button[data-testid="task-submit-button"]');

    // Click on the task to edit it (use the task bar container)
    await page.locator('[data-testid="taskbar-container"]').first().click();

    // Update progress to 100%
    await page.fill('#task-progress', '100');
    await page.click('button[data-testid="task-submit-button"]');

    // Verify updated progress
    await expect(page.locator('text=100%')).toBeVisible();
  });

  test('should validate task form inputs', async ({ page }) => {
    await page.goto('/');

    // Setup: Create timeline and team
    await page.click('button[aria-label="Add new timeline"]');
    await page.fill('#timeline-name', 'Validation Timeline');
    await page.click('button[data-testid="timeline-submit-button"]');

    await page.click('button:has-text("+ Add Team")');
    await page.fill('#team-name', 'Dev Team');
    await page.click('button[data-testid="team-submit-button"]');

    // Open task modal
    await page.click('button:has-text("+ Add Task")');

    // Try to submit without filling required fields
    await page.click('button[data-testid="task-submit-button"]');

    // Should show validation errors
    await expect(page.locator('text=Task name is required')).toBeVisible();
  });
});
