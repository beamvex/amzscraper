import { Page } from 'playwright';
import fs from 'fs';

export async function runASearch(page: Page) {
  console.log('Running a search...');

  const searchBox = page.locator('#twotabsearchtextbox');

  await searchBox.fill('hello');

  await page.keyboard.press('Enter');

  await page.waitForSelector('div.s-result-list a');

  const results = await page.locator('div.s-result-list').first();

  //await page.waitForTimeout(2000);

  const hits = await results.locator('a h2').all();

  console.log('Found', hits.length, 'links');

  for (const hit of hits) {
    console.log(await hit.textContent());

    // Get the parent <a> element which contains the href
    const linkElement = hit.locator('xpath=..');
    const url =
      'https://www.amazon.com' + (await linkElement.getAttribute('href'));

    console.log(url);

    if (url) {
      await page.goto(url);

      await page.waitForSelector('span.navFooterBackToTopText');

      fs.writeFileSync('pdp.html', await page.content());

      return;
    }
    /*
    try {
      console.log(await href.getAttribute('href', { timeout: 1000 }));
    } catch (error) {
      console.error(error);
    }
    */
  }
}
