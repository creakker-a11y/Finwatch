import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const outputDirectory = process.argv[2] ?? 'dist-web';
const indexPath = join(outputDirectory, 'index.html');
const html = await readFile(indexPath, 'utf8');
const relativeHtml = html.replace(
  /(src|href)="\/(?!\/)/g,
  (_, attribute) => `${attribute}="./`,
);

await writeFile(indexPath, relativeHtml);
