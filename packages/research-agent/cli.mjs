#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { Workspace, readProgramme, runLocalCommand, validateBundle, capabilities } from './src/runtime.mjs';
import { invariant, validateBudget, exactKeys, VERSION } from './src/protocol.mjs';
import { syncWorkspace, downloadBundle, getNotebookState } from './src/sync.mjs';
import { serveMCP } from './src/mcp.mjs';

const [command='help',...args]=process.argv.slice(2);const options={};
for(let i=0;i<args.length;i++){invariant(args[i].startsWith('--'),'Expected named --options');const name=args[i].slice(2);invariant(!Object.hasOwn(options,name),'Duplicate option '+name);if(['public-consent','share-usage','usage-public-consent','emergency','new-run','full'].includes(name))options[name]=true;else {invariant(args[i+1]&&!args[i+1].startsWith('--'),'Missing option value');options[name]=args[++i];}}
const workspace=new Workspace(options.workspace??'./openmath-research');
const write=value=>process.stdout.write(JSON.stringify(value,null,2)+'\n');
const read=async file=>{const bytes=await fs.readFile(file);invariant(bytes.length<=76*1024*1024,'Input file too large');return JSON.parse(bytes.toString('utf8'));};
const save=async(file,value)=>{await fs.writeFile(file,JSON.stringify(value,null,2)+'\n',{mode:0o600});write({saved:path.resolve(file)});};
const requireOption=name=>{invariant(typeof options[name]==='string','Missing --'+name);return options[name];};
try{
  if(command==='help')process.stdout.write(`OpenMath Research Agent ${VERSION} — Node 20+, no dependencies\n\nstart --config run-config.json --workspace ./research\ninit --programme programme.json --workspace ./research\ncontext --workspace ./research [--output context.json]\nread-source --workspace ./research --source SOURCE_ID [--offset 0] [--max-bytes 16384]\nread-artifact --workspace ./research --hash SHA256 [--offset 0] [--max-bytes 16384]\nhistory --workspace ./research [--offset 0] [--limit 20]\nrecord --workspace ./research --input step.json\nrun --workspace ./research --adapter trusted-adapter.json [--new-run]\ncheckpoint --workspace ./research [--reason completed] [--emergency]\nexport --workspace ./research --output handoff.json [--share-usage]\nimport --workspace ./fresh-research --input handoff.json\nresume --bundle handoff.json --workspace ./fresh-research\nmcp --workspace ./research\nstop --workspace ./research\nrecover --workspace ./research\nstate --project bedford-taylor [--origin https://…]\npull --hash <bundle-sha256> --output handoff.json [--origin https://…]\nsync --workspace ./research --public-consent [--share-usage] [--origin https://…]\ncapabilities\n\nYour existing AI client supplies reasoning. An optional explicit trusted local\ncommand runs automatically. Strict limits cover adapter dispatches and runner\ntime; model tokens are advisory. No API keys or model calls are built in.\n`);
  else if(command==='capabilities')write(capabilities());
  else if(command==='start'){
    const configFile=path.resolve(requireOption('config'));const config=await read(configFile);
    exactKeys(config,['schema_version','project_id','programme_id','programme_url','focus_source_id','budget','checkpoint_file','adapter_file'],['schema_version','project_id','programme_id','programme_url','budget']);
    invariant(config.schema_version==='openmath-research-run-config/v1','Unsupported run config');validateBudget(config.budget);
    const programme=await readProgramme(config.programme_url);invariant(programme.project_id===config.project_id&&programme.programme_id===config.programme_id,'Run config scope mismatch');
    await workspace.initialize(programme,{budget:config.budget,focus_source_id:config.focus_source_id??null});
    if(config.checkpoint_file)await workspace.importBundle(await read(path.resolve(path.dirname(configFile),config.checkpoint_file)));
    if(config.adapter_file)write(await runLocalCommand(workspace,await read(path.resolve(path.dirname(configFile),config.adapter_file))));
    else write({initialized:true,workspace:workspace.directory,mode:'existing_ai_client',context:await workspace.context(),next:'Attach this workspace through the mcp command, or provide an explicit trusted --adapter file to run. No model has been started.'});
  }
  else if(command==='init')write(await workspace.initialize(await readProgramme(requireOption('programme'))));
  else if(command==='resume'){
    const bundle=await read(requireOption('bundle'));const checked=validateBundle(bundle);
    await workspace.initialize(bundle.programme,{sourceBytes:new Map([...checked.objects].map(([key,value])=>[key,value.bytes]))});write(await workspace.importBundle(bundle));
  }
  else if(command==='context'){const result=await workspace.context({mode:options.full?'full':'overview',max_bytes:options['max-bytes']?Number(options['max-bytes']):options.full?24*1024*1024:24576});if(options.output)await save(options.output,result);else write(result);}
  else if(command==='read-source')write(await workspace.readSource({source_id:requireOption('source'),offset:Number(options.offset??0),max_bytes:Number(options['max-bytes']??16384)}));
  else if(command==='read-artifact')write(await workspace.readObject({sha256:requireOption('hash'),offset:Number(options.offset??0),max_bytes:Number(options['max-bytes']??16384)}));
  else if(command==='history')write(await workspace.history({offset:Number(options.offset??0),limit:Number(options.limit??20)}));
  else if(command==='record')write(await workspace.recordStep(await read(requireOption('input'))));
  else if(command==='checkpoint')write(await workspace.checkpoint({stop_reason:options.reason??'checkpoint',emergency:options.emergency??false}));
  else if(command==='export')await save(requireOption('output'),await workspace.exportBundle({share_usage:options['share-usage']??false}));
  else if(command==='import')write(await workspace.importBundle(await read(requireOption('input'))));
  else if(command==='stop')write(await workspace.requestStop());
  else if(command==='recover')write(await workspace.recover());
  else if(command==='run'){
    const controller=new AbortController();process.once('SIGINT',()=>controller.abort());process.once('SIGTERM',()=>controller.abort());
    const result=await runLocalCommand(workspace,await read(requireOption('adapter')),{signal:controller.signal,new_run:options['new-run']??false});write(result);if(result.reason==='execution_failure')process.exitCode=1;
  }
  else if(command==='mcp')await serveMCP(workspace);
  else if(command==='state')write(await getNotebookState(requireOption('project'),{origin:options.origin}));
  else if(command==='pull')await save(requireOption('output'),await downloadBundle(requireOption('hash'),{origin:options.origin}));
  else if(command==='sync')write(await syncWorkspace(workspace,{origin:options.origin,token:process.env.OPENMATH_NOTEBOOK_TOKEN,public_consent:options['public-consent']??false,share_usage:options['share-usage']??false,usage_public_consent:options['usage-public-consent']??false}));
  else throw new Error('Unknown command; use help');
}catch(error){process.stderr.write('OpenMath: '+error.message+'\n');process.exitCode=1;}
