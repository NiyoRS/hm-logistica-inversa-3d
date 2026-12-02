import {mkdir,cp,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(fileURLToPath(import.meta.url));
const build=path.join(root,'node_modules','three','build');
try {
 await mkdir(path.join(root,'vendor','three'),{recursive:true});
 await cp(build,path.join(root,'vendor','three'),{recursive:true});
 await cp(path.join(root,'node_modules','three','LICENSE'),path.join(root,'vendor','three','LICENSE'));
 const html=path.join(root,'index.html');
 const original=await readFile(html,'utf8');
 await writeFile(html,original.replace('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js','./vendor/three/three.module.js'));
 console.log('Biblioteca copiada y ruta local configurada. Abre con Live Server sin internet.');
} catch(e){console.error('No se pudo preparar el modo local. Ejecuta npm install con conexión antes de npm run offline.',e.message);process.exitCode=1;}
