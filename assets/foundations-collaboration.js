import {createRunConfig,validateResearchState} from './research-continuation.js';

const form=document.querySelector('#collaboration-filter');
if(form){
  const groups=[...document.querySelectorAll('[data-task-group]')];
  const tasks=[...document.querySelectorAll('[data-foundations-task]')];
  const query=form.elements.namedItem('query'), status=form.elements.namedItem('status');
  const output=form.querySelector('output');
  const normalize=value=>value.trim().normalize('NFKC').toLowerCase();
  const text=new Map(tasks.map(row=>[row,normalize(row.firstElementChild.textContent+' '+row.closest('details').querySelector('summary').textContent)]));
  const filter=()=>{
    const term=normalize(query.value);
    let count=0;
    for(const group of groups){
      const selected=!status.value || status.value===group.id;
      let visible=false;
      for(const chapter of group.querySelectorAll('[data-task-chapter]')){
        let matches=0;
        for(const row of chapter.querySelectorAll('[data-foundations-task]')){
          row.hidden=!selected || !text.get(row).includes(term);
          if(!row.hidden)matches++;
        }
        chapter.hidden=!matches;
        if(term || status.value)chapter.open=Boolean(term && matches);
        visible ||= matches>0;
        count+=matches;
      }
      group.hidden=!visible;
    }
    output.textContent=count.toLocaleString()+' matching Tags';
  };
  form.hidden=false;
  form.addEventListener('input',filter);
  form.addEventListener('submit',event=>event.preventDefault());
  filter();
  function revealTarget(){
    const item=document.getElementById(location.hash.slice(1));
    if(!item)return;
    if(item.matches('[data-foundations-task]')){
      if(item.hidden){query.value='';status.value='';filter();}
      item.closest('details').open=true;
      item.scrollIntoView();
    }else if(item.matches('[data-task-group]') && item.hidden){
      query.value='';status.value='';filter();item.scrollIntoView();
    }
  }
  revealTarget();
  addEventListener('hashchange',revealTarget);
  const page=document.querySelector('link[rel="canonical"]').href;
  for(const button of document.querySelectorAll('[data-run-tag]'))button.hidden=false;
  document.addEventListener('click',event=>{
    const button=event.target.closest('button[data-run-tag]');
    if(!button)return;
    const id=button.dataset.runTag;
    const run=createRunConfig({project:'foundations',links:{page},tasks:[{id}]},{focusSourceId:id,programmeId:'foundations-research'});
    const href=URL.createObjectURL(new Blob([JSON.stringify(run,null,2)+'\n'],{type:'application/json'})),download=document.createElement('a');
    download.href=href;download.download='run-config.json';download.click();
    setTimeout(()=>URL.revokeObjectURL(href),1000);
  });
}

const notebook=document.getElementById('shared-notebook');
if(notebook){
  const {stateUrl,edition,support}=notebook.dataset;
  const status=document.getElementById('notebook-status');
  fetch(stateUrl,{credentials:'omit',signal:AbortSignal.timeout(10000)}).then(async response=>{
    if(!response.ok)throw Error('Notebook unavailable');
    const state=validateResearchState(await response.json(),{project_id:'foundations',programme_id:'foundations-research',edition,source_support_sha256:support});
    if(!Number.isSafeInteger(state.current_checkpoint_count) || state.current_checkpoint_count<0)throw Error('Invalid checkpoint count');
    status.textContent=state.current_checkpoint_count.toLocaleString()+' shared checkpoint'+(state.current_checkpoint_count===1?'':'s')+' for this edition.';
    notebook.querySelector('p[hidden]').hidden=false;
  }).catch(()=>{
    status.textContent='Shared history could not be verified for this edition. You can export a local checkpoint or submit your contribution through the Tag’s public feedback link.';
  });
}
