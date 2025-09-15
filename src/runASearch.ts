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

  fs.writeFileSync('results.html', await results.innerHTML());
  //await results.waitForSelector('a');
  //const hits = await results.locator('a').all();

  //console.log('Found', hits.length, 'links');

  //for (const hit of hits) {
  //console.log(await href.textContent());
  /*
    try {
      console.log(await href.getAttribute('href', { timeout: 1000 }));
    } catch (error) {
      console.error(error);
    }
    */
  //}
}
