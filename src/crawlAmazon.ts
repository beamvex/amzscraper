import { chromium } from 'playwright';
import { runASearch } from './runASearch';

async function getBrowserPage() {
  const browser = await chromium.connectOverCDP('http://localhost:2046');

  // Get the default context and page
  const contexts = browser.contexts();
  let page;

  if (contexts.length > 0) {
    const pages = contexts[0].pages();
    page = pages.length > 0 ? pages[0] : await contexts[0].newPage();
  } else {
    const context = await browser.newContext();
    page = await context.newPage();
  }
  return { page, browser };
}

export async function crawlAmazon(searchTerm: string, fullPath: string) {
  try {
    // Connect to existing Chrome browser on localhost:2046
    var { page, browser } = await getBrowserPage();

    // Navigate to amazon.com
    console.log('Navigating to amazon.com...');
    await page.goto('https://amazon.com');

    console.log('Successfully navigated to Amazon!');
    console.log('Page title:', await page.title());

    await runASearch(page, searchTerm, fullPath);

    // Keep the connection alive for a moment to see the result
    await page.waitForTimeout(2000);

    await browser.close();
  } catch (error) {
    console.error('Error connecting to browser or navigating:', error);
  }
}
