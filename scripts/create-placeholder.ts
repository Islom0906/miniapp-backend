import * as fs from 'fs-extra';
import * as path from 'path';

const hex = '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63601805a3001400020d0a11110000000049454e44ae426082';

export function createPlaceholder(outputPath: string) {
  const buffer = Buffer.from(hex, 'hex');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Created placeholder image at: ${outputPath}`);
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const targetPath = args[0] || path.join(__dirname, '../medias/placeholder.png');
  createPlaceholder(targetPath);
}
