import {build} from 'esbuild';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,resolve,join} from 'node:path';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
process.env.MATH_ATLAS_TEST_ROOT=root;
const result=await build({absWorkingDir:root,entryPoints:['tests/research-notebook-suite.mjs'],bundle:true,write:false,platform:'node',format:'esm',target:'node24',logLevel:'silent'});
const directory=await mkdtemp(join(tmpdir(),'openmath-notebook-tests-'));
const file=join(directory,'compiled-tests.mjs');await writeFile(file,result.outputFiles[0].contents);
try{await import(pathToFileURL(file).href);}finally{await rm(directory,{recursive:true,force:true});}
