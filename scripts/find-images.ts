import * as fs from 'fs-extra';
import * as path from 'path';

function walk(dir: string): string[] {
  let results: string[] = [];
  try {
    const list = fs.readdirSync(dir);
    list.forEach(file => {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat && stat.isDirectory()) {
        results = results.concat(walk(fullPath));
      } else {
        if (file.endsWith('.jpg') || file.endsWith('.png') || file.endsWith('.jpeg')) {
          results.push(fullPath);
        }
      }
    });
  } catch (err) {
    // Ignore permission errors on some directories
  }
  return results;
}

const brainDir = '/home/islom/WebstormProjects/miniapp-backend';
try {
  const list = fs.readdirSync(brainDir);
  const images: string[] = [];
  list.forEach(file => {
    if (file === 'node_modules' || file === '.git' || file === '.idea') return;
    const fullPath = path.join(brainDir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      images.push(...walk(fullPath));
    } else if (file.endsWith('.jpg') || file.endsWith('.png') || file.endsWith('.jpeg')) {
      images.push(fullPath);
    }
  });
  console.log('Found images:');
  images.forEach(img => console.log(img));
} catch (e) {
  console.error(e);
}
