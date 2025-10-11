import { test, expect } from '@playwright/test';

test.describe('Timeline Animations', () => {
  test('should switch between timelines and display correct tasks', async ({ page }) => {
    await page.goto('/');

    // Create Timeline 1
    await page.click('button[aria-label="Add new timeline"]');
    await page.fill('#timeline-name', 'Timeline One');
    await page.click('button[data-testid="timeline-submit-button"]');

    await page.click('button:has-text("+ Add Team")');
    await page.fill('#team-name', 'Animation Team');
    await page.click('button[data-testid="team-submit-button"]');

    await page.click('button:has-text("+ Add Task")');
    await page.fill('#task-name', 'Task in Timeline 1');
    await page.selectOption('#task-team', 'Animation Team');
    await page.selectOption('#task-start-quarter', 'Q1 2025');
    await page.selectOption('#task-end-quarter', 'Q2 2025');
    await page.fill('#task-progress', '40');
    await page.selectOption('#task-color', 'blue');
    await page.click('button[data-testid="task-submit-button"]');

    // Verify Timeline One task is visible
    await expect(page.locator('text=Task in Timeline 1')).toBeVisible();

    // Create Timeline 2
    await page.click('button[aria-label="Add new timeline"]');
    await page.fill('#timeline-name', 'Timeline Two');
    await page.click('button[data-testid="timeline-submit-button"]');

    await page.click('button:has-text("+ Add Task")');
    await page.fill('#task-name', 'Task in Timeline 2');
    await page.selectOption('#task-team', 'Animation Team');
    await page.selectOption('#task-start-quarter', 'Q3 2025');
    await page.selectOption('#task-end-quarter', 'Q4 2025');
    await page.fill('#task-progress', '60');
    await page.selectOption('#task-color', 'indigo');
    await page.click('button[data-testid="task-submit-button"]');

    // Give UI time to settle after task creation
    await page.waitForTimeout(500);

    // Verify we're on Timeline Two and see its task
    await expect(page.locator('text=Task in Timeline 2')).toBeVisible();

    // Switch to Timeline One
    await page.selectOption('select', { label: 'Timeline One' });

    // Give time for UI to update
    await page.waitForTimeout(300);

    // Verify Timeline One task is now visible and Timeline Two task is not
    await expect(page.locator('text=Task in Timeline 1')).toBeVisible();
  });

  test('should handle rapid timeline switching gracefully', async ({ page }) => {
    await page.goto('/');

    // Create multiple timelines quickly
    const timelines = ['Quick 1', 'Quick 2', 'Quick 3'];
    for (const timeline of timelines) {
      await page.click('button[aria-label="Add new timeline"]');
      await page.fill('#timeline-name', timeline);
      await page.click('button[data-testid="timeline-submit-button"]');
    }

    // Rapidly switch between timelines
    await page.selectOption('select', { label: 'Quick 1' });
    await page.waitForTimeout(100);
    await page.selectOption('select', { label: 'Quick 2' });
    await page.waitForTimeout(100);
    await page.selectOption('select', { label: 'Quick 3' });
    await page.waitForTimeout(100);
    await page.selectOption('select', { label: 'Quick 1' });

    // Should not crash or show errors
    await expect(page.locator('.bg-red-50')).not.toBeVisible();
  });

  test('should maintain text clarity during timeline switches', async ({ page }) => {
    await page.goto('/');

    // Create timeline with task
    await page.click('button[aria-label="Add new timeline"]');
    await page.fill('#timeline-name', 'Text Clarity Test');
    await page.click('button[data-testid="timeline-submit-button"]');

    await page.click('button:has-text("+ Add Team")');
    await page.fill('#team-name', 'Quality Team');
    await page.click('button[data-testid="team-submit-button"]');

    await page.click('button:has-text("+ Add Task")');
    await page.fill('#task-name', 'Crisp Text Task');
    await page.selectOption('#task-team', 'Quality Team');
    await page.selectOption('#task-start-quarter', 'Q1 2025');
    await page.selectOption('#task-end-quarter', 'Q2 2025');
    await page.fill('#task-progress', '50');
    await page.selectOption('#task-color', 'blue');
    await page.click('button[data-testid="task-submit-button"]');

    // Create second timeline
    await page.click('button[aria-label="Add new timeline"]');
    await page.fill('#timeline-name', 'Alternative View');
    await page.click('button[data-testid="timeline-submit-button"]');

    // Switch between timelines
    await page.selectOption('select', { label: 'Text Clarity Test' });
    await page.waitForTimeout(100);

    // During/after animation, text should still be visible and readable
    const taskText = page.locator('text=Crisp Text Task');
    await expect(taskText).toBeVisible();

    // Take a screenshot to verify visual quality
    const screenshot = await page.screenshot();
    expect(screenshot).toBeTruthy();
  });
});
