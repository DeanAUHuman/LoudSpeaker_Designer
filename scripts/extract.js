// Pulls the pure maths cores out of index.html into Node modules for testing.
const fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const cut = (a, b)=> h.slice(h.indexOf(a), h.indexOf(b));
fs.mkdirSync(path.join(__dirname, '..', 'build'), { recursive:true });
fs.writeFileSync(path.join(__dirname, '..', 'build', 'meh-core.js'), cut('// MEH-CORE-START', '// MEH-CORE-END') +
  '\nmodule.exports={computeMEH,mehSolve,MEH_BASE,MEH_PRESETS,MEH_CD_LIB,MEH_CONE_LIB,mehTunePortDia,mehConflict,mehPlacePorts,mehAutoDesign};\n');
fs.writeFileSync(path.join(__dirname, '..', 'build', 'lib-core.js'), cut('// LIB-CORE-START', '// LIB-CORE-END') +
  '\nmodule.exports={libParseAny,libParseText,libClean,libMerge,libSealed,libKey,libFromExport};\n');
console.log('extracted build/meh-core.js and build/lib-core.js');
