import fs from 'fs';
import { crawlAmazon } from './crawlAmazon';

interface CategoryStructure {
  [key: string]: any;
}

function walkCategories(
  categories: CategoryStructure,
  parentPath: string = ''
) {
  const results: string[] = [];

  for (const [key, value] of Object.entries(categories)) {
    const currentPath = parentPath ? `${parentPath} > ${key}` : key;

    if (Array.isArray(value)) {
      // If it's an array, these are leaf categories
      value.forEach(item => {
        results.push(`${currentPath} > ${item}`);
      });
    } else if (typeof value === 'object' && value !== null) {
      // If it's an object, recurse deeper
      results.push(...walkCategories(value, currentPath));
    } else {
      // If it's a primitive value
      results.push(currentPath);
    }
  }

  return results;
}

async function main() {
  const categories = fs.readFileSync('categories.json', 'utf-8');
  const categoryList = JSON.parse(categories);

  console.log('Walking through all categories:');
  console.log('================================');

  const allCategories = walkCategories(categoryList);

  for (let i = 0; i < allCategories.length; i++) {
    const currentPath = 'categories > ' + allCategories[i].replace('/', ' ');
    console.log(`${i + 1}. ${allCategories[i]}`);

    const dirs = currentPath.split(' > ');
    const fullPath = dirs.reduce((acc, dir) => {
      const path = acc.startsWith('.')
        ? acc + '/' + dir
        : '.' + acc + '/' + dir;
      if (!fs.existsSync(path)) {
        fs.mkdirSync(path);
      }
      return path;
    }, '');

    console.log(fullPath);

    await crawlAmazon(allCategories[i], fullPath);
    return;
  }

  console.log(`\nTotal categories found: ${allCategories.length}`);

  // Also save the flattened categories to a file
  fs.writeFileSync('flattened-categories.txt', allCategories.join('\n'));
  console.log('Saved flattened categories to flattened-categories.txt');
}

main();
