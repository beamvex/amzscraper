import { Page } from 'playwright';
import fs from 'fs';
import { extractAmazonProductData, htmlToJson } from './htmlToJson';

export async function runASearch(
  page: Page,
  searchTerm: string,
  outputDir: string
) {
  console.log('Running a search...');

  const searchBox = page.locator('#twotabsearchtextbox');

  await searchBox.fill(searchTerm);

  await page.keyboard.press('Enter');

  await page.waitForSelector('div.s-result-list a');

  const results = await page.locator('div.s-result-list').first();

  const hits = await results.locator('a h2').all();

  console.log('Found', hits.length, 'links');

  const resultData: Array<Record<string, any>> = [];

  for (const hit of hits) {
    //console.log(await hit.textContent());

    // Get the parent <a> element which contains the href
    const linkElement = hit.locator('xpath=..');
    const url =
      'https://www.amazon.com' + (await linkElement.getAttribute('href'));

    //console.log(url);

    resultData.push({
      url: url,
      title: await hit.textContent(),
    });

    //await crawlProductPage(page, url);
  }

  fs.writeFileSync(
    outputDir + '/results.json',
    JSON.stringify(resultData, null, 2)
  );
}

async function crawlProductPage(page: Page, url: string) {
  if (url) {
    await page.goto(url);

    await page.waitForSelector('span.navFooterBackToTopText');

    const htmlContent = await page.content();
    fs.writeFileSync('pdp.html', htmlContent);

    // Extract structured data from the product page
    const productData = extractAmazonProductData(htmlContent);
    console.log(
      'Extracted product data:',
      JSON.stringify(productData, null, 2)
    );

    // Save structured data as JSON
    fs.writeFileSync('product-data.json', JSON.stringify(productData, null, 2));

    // Also convert full HTML to JSON structure (optional, for debugging)
    const htmlJson = htmlToJson(htmlContent, {
      includeAttributes: true,
      includeTextNodes: true,
      maxDepth: 500,
      excludeTags: ['script', 'style', 'noscript', 'meta', 'link'],
    });
    fs.writeFileSync('html-structure.json', JSON.stringify(htmlJson, null, 2));

    // walk json and save all text content to one text file
    const textContent = walkJson(htmlJson);
    fs.writeFileSync('text-content.txt', textContent);
  }
}

function walkJson(htmlJson: any) {
  let textContent = '';
  for (const [key, value] of Object.entries(htmlJson)) {
    if (key === 'textContent') {
      textContent += value + '\n';
    } else if (typeof value === 'object' && value !== null) {
      textContent += walkJson(value);
    }
  }
  return textContent;
}
