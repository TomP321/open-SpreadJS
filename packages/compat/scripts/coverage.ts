import fs from 'node:fs';
// @ts-expect-error jsdom is a development-only DOM host without declarations in this workspace.
import { JSDOM } from 'jsdom';
const { window: coverageWindow } = new JSDOM();
Object.assign(globalThis, { window: coverageWindow, document: coverageWindow.document, HTMLElement: coverageWindow.HTMLElement, HTMLInputElement: coverageWindow.HTMLInputElement, HTMLTextAreaElement: coverageWindow.HTMLTextAreaElement, AbortController: coverageWindow.AbortController });
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { compatRoot, repoRoot, extract, type Entry } from './inventory.js';
import { countCoverage } from './coverage-counts.ts';
import { writeCoverageReport } from './coverage-report.ts';

const inventory = JSON.parse(fs.readFileSync(path.join(compatRoot, 'api-inventory.json'), 'utf8')) as {
  entries: Entry[];
};
const declarations = extract(path.join(repoRoot, 'packages/spread-sheets/dist/gc.spread.sheets.d.ts'));
const declared = new Map(declarations.entries.map((e) => [`${e.kind}:${e.path}`, e]));
const { GC } = (await import(
  pathToFileURL(path.join(repoRoot, 'packages/spread-sheets/dist/gc.spread.sheets.esm.js')).href
)) as { GC: object };
// IO is a separately installed add-on, just as in the reference. Reflect it
// after loading its side effects; core-only absence has distribution tests.
await import(pathToFileURL(path.join(repoRoot, 'packages/spread-sheets-io/dist/gc.spread.sheets.io.esm.js')).href);
const { namespaces, gaps, missing } = countCoverage(GC, inventory.entries, declared);
writeCoverageReport(repoRoot, namespaces, gaps, missing);
