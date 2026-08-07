import * as fs from 'fs-extra';
import * as path from 'path';

function walk(dir: string, fileList: string[] = []): string[] {
  try {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      let stat;
      try {
        stat = fs.statSync(filePath);
      } catch (e) {
        continue;
      }
      if (stat.isDirectory()) {
        // Skip some system or node_modules dirs if any, but search brain
        if (file !== 'node_modules' && file !== '.git') {
          walk(filePath, fileList);
        }
      } else {
        const ext = path.extname(file).toLowerCase();
        if (ext === '.jpg' || ext === '.png' || ext === '.jpeg') {
          fileList.push(filePath);
        }
      }
    }
  } catch (e) {
    // Ignore error
  }
  return fileList;
}

const brainDir = '/home/islom/.gemini/antigravity-cli/brain';
console.log('Searching for images in brain dir...');
const images = walk(brainDir);
console.log(`Found ${images.length} images:`);
images.forEach(img => {
  console.log(img);
});
