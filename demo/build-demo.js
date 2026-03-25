import fs from 'node:fs';
import path from 'node:path';
import { PaperPage, describeSelection } from '../src/papercss.js';

const root = path.resolve(import.meta.dirname, '..');
const sourceJson = path.resolve(root, '../tmp/liteparse_exp/report.json');
const outDir = path.join(root, 'out/demo');
const docsDir = path.join(root, 'docs');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(docsDir, { recursive: true });
const page = PaperPage.fromLiteParseFile(sourceJson, 1);
const scenarios = [
  { label: 'Section header on the same line as numbering', code: `page.phrase('Executive Summary').line()`, selection: page.phrase('Executive Summary').line(), color: '#6ee7b7' },
  { label: 'Everything to the right of the section number', code: `page.all().rightOf(page.text('1.')).sameLineAs(page.text('Summary'))`, selection: page.all().rightOf(page.text('1.')).sameLineAs(page.text('Summary')), color: '#f59e0b' },
  { label: 'The capability list under customer needs', code: `page.all().below(page.text('can:')).above(page.text('A suitable'))`, selection: page.all().below(page.text('can:')).above(page.text('A suitable')), color: '#60a5fa' }
];
function boxSvg(selection, color) { return selection.items.map((item) => `<rect x="${item.x1.toFixed(1)}" y="${item.y1.toFixed(1)}" width="${(item.x2-item.x1).toFixed(1)}" height="${(item.y2-item.y1).toFixed(1)}" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-width="1.5" rx="2" />`).join('\n'); }
const hero = scenarios[0].selection;
const heroSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
  <rect width="1600" height="900" fill="#09111f"/>
  <rect x="60" y="60" width="1480" height="780" rx="28" fill="#101827" stroke="#243042"/>
  <text x="110" y="135" fill="#9bd1ff" font-family="Inter, Arial, sans-serif" font-size="30" font-weight="700">PaperCSS</text>
  <text x="110" y="185" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="48" font-weight="800">CSS-style selectors for OCR boxes</text>
  <text x="110" y="230" fill="#a8b3c7" font-family="Inter, Arial, sans-serif" font-size="26">Built from tonight's LiteParse bounding boxes on a real PDF page.</text>
  <rect x="110" y="280" width="640" height="460" rx="18" fill="#0b1220" stroke="#22304a"/>
  <image x="130" y="300" width="600" height="420" href="../tmp/liteparse_exp/screenshots/page_1.png" preserveAspectRatio="xMidYMid meet"/>
  <svg x="130" y="300" width="600" height="420" viewBox="0 0 612 792">${boxSvg(hero, '#6ee7b7')}</svg>
  <rect x="810" y="290" width="620" height="180" rx="18" fill="#0b1220" stroke="#22304a"/>
  <text x="850" y="345" fill="#f8fafc" font-family="IBM Plex Mono, monospace" font-size="28">page.phrase('Executive Summary').line()</text>
  <text x="850" y="395" fill="#6ee7b7" font-family="Inter, Arial, sans-serif" font-size="24">Matched ${hero.length} OCR boxes on the same semantic line.</text>
  <text x="850" y="435" fill="#a8b3c7" font-family="Inter, Arial, sans-serif" font-size="22">This turns page geometry into a developer-friendly query surface.</text>
  <rect x="810" y="510" width="620" height="220" rx="18" fill="#0b1220" stroke="#22304a"/>
  <text x="850" y="560" fill="#f59e0b" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="700">Shocking angle</text>
  <text x="850" y="595" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="22">You can target a PDF header like a frontend developer targets a DOM node.</text>
  <text x="850" y="640" fill="#60a5fa" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="700">Contrarian take</text>
  <text x="850" y="675" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="22">The missing layer in Document AI is often selectors, not another extraction model.</text>
</svg>`;
fs.writeFileSync(path.join(docsDir, 'papercss-card.svg'), heroSvg);
const html = `<!doctype html><html><head><meta charset="utf-8" /><title>PaperCSS demo</title><style>body{font-family:Inter,Arial,sans-serif;background:#09111f;color:#f8fafc;margin:0}.wrap{max-width:1400px;margin:0 auto;padding:32px}h1{font-size:48px;margin-bottom:8px}p{color:#b8c2d6;font-size:18px}.grid{display:grid;grid-template-columns:1.1fr 0.9fr;gap:24px;align-items:start}.panel{background:#101827;border:1px solid #243042;border-radius:20px;padding:20px}.stage{position:relative;background:#0b1220;border-radius:16px;overflow:hidden}.stage img{display:block;width:100%}.overlay{position:absolute;inset:0}.tabs{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:16px}button{background:#182235;border:1px solid #2b3a55;color:#f8fafc;padding:10px 14px;border-radius:999px;cursor:pointer}button.active{background:#2563eb;border-color:#2563eb}pre{background:#0b1220;border:1px solid #22304a;padding:16px;border-radius:16px;overflow:auto;color:#dbeafe}.meta{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0}.meta .card{background:#0b1220;border:1px solid #22304a;border-radius:16px;padding:14px}.pill{display:inline-block;background:#12213b;color:#9bd1ff;padding:6px 10px;border-radius:999px;margin-right:8px}</style></head><body><div class="wrap"><div class="pill">LiteParse</div><div class="pill">Spatial selectors</div><div class="pill">Real PDF page</div><h1>PaperCSS</h1><p>I used real LiteParse boxes from a customer-style PDF and turned them into a selector engine. Weird finding: the moment OCR data feels queryable like a DOM, debugging document logic gets much less cursed.</p><div class="grid"><div class="panel"><div class="tabs" id="tabs"></div><div class="stage"><img src="../../tmp/liteparse_exp/screenshots/page_1.png" alt="source page" /><svg class="overlay" id="overlay" viewBox="0 0 612 792"></svg></div></div><div class="panel"><h2>Builder notes</h2><p><strong>Shocking angle:</strong> you can query a PDF like a DOM.</p><p><strong>Contrarian take:</strong> developers do not just need better OCR models — they need better geometry tooling.</p><p><strong>\"I didn't know OCR can do this\" moment:</strong> a line-level selector can lift a numbered header from raw boxes without hand-labeling templates.</p><div class="meta"><div class="card"><strong id="count"></strong><br/>matched boxes</div><div class="card"><strong id="text"></strong><br/>text preview</div><div class="card"><strong>Page 1</strong><br/>LiteParse input</div></div><pre id="code"></pre><pre id="json"></pre></div></div></div><script>const scenarios=${JSON.stringify(scenarios.map((scenario) => ({ label: scenario.label, code: scenario.code, data: describeSelection(scenario.selection), color: scenario.color })))};const tabs=document.getElementById('tabs');const overlay=document.getElementById('overlay');const code=document.getElementById('code');const json=document.getElementById('json');const count=document.getElementById('count');const text=document.getElementById('text');function render(index){const scenario=scenarios[index];[...tabs.children].forEach((node,idx)=>node.classList.toggle('active',idx===index));overlay.innerHTML=scenario.data.items.map((item)=>'<rect x="'+item.x1.toFixed(1)+'" y="'+item.y1.toFixed(1)+'" width="'+(item.x2-item.x1).toFixed(1)+'" height="'+(item.y2-item.y1).toFixed(1)+'" fill="'+scenario.color+'" fill-opacity="0.18" stroke="'+scenario.color+'" stroke-width="1.5" rx="2"></rect>').join('');code.textContent=scenario.code;json.textContent=JSON.stringify(scenario.data,null,2);count.textContent=scenario.data.count;text.textContent=scenario.data.text.slice(0,64)||'(empty)';}scenarios.forEach((scenario,index)=>{const button=document.createElement('button');button.textContent=scenario.label;button.onclick=()=>render(index);tabs.appendChild(button);});render(0);</script></body></html>`;
fs.writeFileSync(path.join(outDir, 'index.html'), html);
fs.copyFileSync(sourceJson, path.join(outDir, 'report.json'));
