// Writes CHANGELOG.md from the CHANGELOG list in index.html (run: npm run changelog).
const fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), k = 'const CHANGELOG = ', i = h.indexOf(k + '[');
let d = 0, j = i + k.length; for(; j < h.length; j++){ const c = h[j]; if(c==='[') d++; else if(c===']'){ d--; if(!d) break; } }
const WHO_REQ = 'Dean Hawes', WHO_BUILT = 'Claude (Anthropic)';
const CL = eval(h.slice(i + k.length, j + 1));
let o = '# Changelog\n\nNewest first. Generated from the CHANGELOG list in index.html. *Requested* is who asked for the change; *built* is who wrote it.\n';
CL.forEach(v=>{ o += `\n## v${v.v} — ${v.date}\n\nRequested by ${v.req || WHO_REQ} · built by ${v.by || WHO_BUILT}\n\n` + v.items.map(x=> '- ' + String(x).replace(/<[^>]+>/g, '')).join('\n') + '\n'; });
fs.writeFileSync(path.join(__dirname, '..', 'CHANGELOG.md'), o); console.log('CHANGELOG.md:', CL.length, 'versions, newest', CL[0].v);
