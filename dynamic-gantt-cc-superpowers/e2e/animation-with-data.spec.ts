import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('test animations with imported data', async ({ page }) => {
  // Prepare test data with tasks in different positions
  const testData = {
    scenarios: [
      {
        name: "Main Timeline",
        tasks: [
          {
            name: "Onboarding Flow",
            swimlane: "Pet Fish",
            startQuarter: "Q1 2025",
            endQuarter: "Q3 2025",
            progress: 90,
            color: "blue"
          }
        ]
      },
      {
        name: "Aggressive Timeline",
        tasks: [
          {
            name: "Onboarding Flow",
            swimlane: "Pet Fish",
            startQuarter: "Q1 2025",
            endQuarter: "Q2 2025",
            progress: 100,
            color: "blue"
          }
        ]
      }
    ],
    activeScenario: "Main Timeline",
    swimlanes: ["Pet Fish"],
    exportDate: new Date().toISOString()
  };

  // Create a temporary file for import
  const tempFile = path.join(process.cwd(), 'test-timeline-data.json');
  fs.writeFileSync(tempFile, JSON.stringify(testData, null, 2));

  await page.goto('http://localhost:5173/');
  await page.waitForSelector('text=Dynamic Project Timeline');

  // Import the data
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.click('button:has-text("Import")')
  ]);
  await fileChooser.setFiles(tempFile);

  // Wait for import to complete
  await page.waitForSelector('text=Onboarding Flow');

  // Get initial position (Main Timeline: Q1-Q3)
  const taskBar = page.locator('[data-testid="taskbar-container"]').first();
  const initialBox = await taskBar.boundingBox();
  console.log('Initial position (Q1-Q3):', initialBox);

  // Switch to Aggressive Timeline (Q1-Q2 - should be shorter/different position)
  await page.selectOption('select', 'Aggressive Timeline');

  // Check position changes over time
  await page.waitForTimeout(100);
  const earlyBox = await taskBar.boundingBox();
  console.log('Early position (100ms):', earlyBox);

  await page.waitForTimeout(1000);
  const midBox = await taskBar.boundingBox();
  console.log('Mid position (1s):', midBox);

  await page.waitForTimeout(1100);
  const finalBox = await taskBar.boundingBox();
  console.log('Final position (2.1s):', finalBox);

  // Verify width changed (Q3 is shorter than Q1-Q3)
  if (initialBox && finalBox) {
    console.log('Width change:', initialBox.width, '->', finalBox.width);
    expect(initialBox.width).toBeGreaterThan(finalBox.width);
  }

  // Clean up
  fs.unlinkSync(tempFile);
});
