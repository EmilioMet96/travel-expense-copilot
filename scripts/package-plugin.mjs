import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const pluginDirectory = path.join(root, 'plugin');
const manifestPath = path.join(pluginDirectory, 'manifest.json');
const manifestText = fs.readFileSync(manifestPath, 'utf8');
const forbiddenTokens = [
  'REPLACE_WITH_APP_GUID',
  'REPLACE_WITH_PUBLISHER_NAME',
  'REPLACE-WITH-TENANT',
  'https://example.invalid'
];

const unresolved = forbiddenTokens.filter((token) => manifestText.includes(token));
if (unresolved.length > 0) {
  console.error(
    `Refusing to package an undeployable template. Replace: ${unresolved.join(', ')}`
  );
  process.exit(1);
}

const required = [
  'manifest.json',
  'color.png',
  'outline.png',
  'skills/travel-expense-review/SKILL.md'
];
for (const relativePath of required) {
  if (!fs.existsSync(path.join(pluginDirectory, relativePath))) {
    throw new Error(`Missing required package file: ${relativePath}`);
  }
}

const output = path.join(root, 'travel-expense-cowork-plugin.zip');
if (fs.existsSync(output)) fs.unlinkSync(output);

const files = [
  './manifest.json',
  './color.png',
  './outline.png',
  './skills'
].join(', ');
const command = `Compress-Archive -Path ${files} -DestinationPath '${output.replaceAll("'", "''")}'`;
const result = spawnSync(
  'powershell.exe',
  ['-NoProfile', '-NonInteractive', '-Command', command],
  { cwd: pluginDirectory, stdio: 'inherit' }
);

if (result.status !== 0) process.exit(result.status ?? 1);
console.log(`Created ${output}`);
