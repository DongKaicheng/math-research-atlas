import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
test('Open notebook core passes the production SQL and authority cases',()=>{
  const childEnv={...process.env};delete childEnv.NODE_TEST_CONTEXT;
  const output=execFileSync(process.execPath,['packages/research-notebook/tests/run-research-notebook.mjs'],{cwd:root,encoding:'utf8',timeout:60000,env:childEnv});
  assert.match(output,/tests [1-9]\d*/);assert.match(output,/fail 0/);
});
test('Hosted-core protocol is the exact agent protocol, not a divergent validator',()=>{
  assert.deepEqual(readFileSync(path.join(root,'packages/research-notebook/lib/research-agent-protocol/protocol.mjs')),readFileSync(path.join(root,'packages/research-agent/src/protocol.mjs')));
});
