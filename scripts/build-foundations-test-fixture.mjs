import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';

const state=JSON.parse(await readFile(new URL('../content/foundations/current.json',import.meta.url)));
if(state.revision===4){
  execFileSync(process.execPath,['scripts/build.mjs','--foundations-v3-fixture'],{stdio:'inherit'});
}
