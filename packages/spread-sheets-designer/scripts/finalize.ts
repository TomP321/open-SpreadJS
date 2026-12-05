import fs from 'node:fs';
fs.mkdirSync('styles', { recursive: true });
const css = fs.readFileSync('lib/styles.css', 'utf8');
for (const name of [
  'gc.spread.sheets.designer.min.css',
  'gc.spread.sheets.designer.light.min.css',
  'gc.spread.sheets.designer.dark.min.css',
]) {
  fs.writeFileSync(`styles/${name}`, css);
}
