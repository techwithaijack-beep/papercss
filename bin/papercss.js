#!/usr/bin/env node
import { PaperPage, describeSelection } from '../src/papercss.js';

const [, , filePath, ...selectorParts] = process.argv;
if (!filePath || selectorParts.length === 0) {
  console.error('Usage: papercss <liteparse-json> <selector-expression>');
  console.error('Example: papercss tmp/liteparse_exp/report.json "phrase:Executive Summary|line"');
  process.exit(1);
}

const page = PaperPage.fromLiteParseFile(filePath, 1);
const expression = selectorParts.join(' ');
let selection = page.all();
for (const step of expression.split('|')) {
  const trimmed = step.trim();
  if (!trimmed) continue;
  const [command, ...rest] = trimmed.split(':');
  const argument = rest.join(':');
  if (command === 'text') selection = page.text(argument);
  else if (command === 'phrase') selection = page.phrase(argument);
  else if (command === 'rightOf') selection = selection.rightOf(page.text(argument));
  else if (command === 'leftOf') selection = selection.leftOf(page.text(argument));
  else if (command === 'below') selection = selection.below(page.text(argument));
  else if (command === 'above') selection = selection.above(page.text(argument));
  else if (command === 'sameLineAs') selection = selection.sameLineAs(page.text(argument));
  else if (command === 'near') { const [query, maxDistance = '120'] = argument.split('@'); selection = selection.near(page.text(query), Number(maxDistance)); }
  else if (command === 'closestTo') { const [query, limit = '1'] = argument.split('@'); selection = selection.closestTo(page.text(query), Number(limit)); }
  else if (command === 'line') selection = selection.line();
  else { console.error(`Unknown command: ${command}`); process.exit(1); }
}
console.log(JSON.stringify(describeSelection(selection), null, 2));
