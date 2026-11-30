import type {Metadata} from 'next';
import {getChatGPTUser,chatGPTSignInPath} from '@/app/chatgpt-auth';
import {NOTEBOOK_PROJECTS} from '@/lib/research-notebook';
import NotebookClient from './notebook-client';
import './notebook.css';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'OpenMath Research Notebook',description:'Continue source-bound mathematical research with your own agent. Share exact checkpoints and retain partial arguments and obstacles.'};
export default async function ResearchNotebookPage({searchParams}:{searchParams:Promise<{project?:string}>}){
  const params=await searchParams,project=NOTEBOOK_PROJECTS.includes(params.project as any)?params.project!:'bedford-taylor',user=await getChatGPTUser();
  return <main id="main-content" className="rn-page"><nav aria-label="Breadcrumb"><a href="https://openmath-atlas.org/">OpenMath Atlas</a><span> / </span><a href={`https://openmath-atlas.org/projects/${project}/collaboration/`}>Collaboration</a><span> / Research notebook</span></nav><header><p className="rn-kicker">SHARED RESEARCH MEMORY</p><h1>Continue where another run stopped.</h1><p className="rn-lead">Use your own assistant and budget. Preserve the precise sources, unfinished argument and next useful step in a checkpoint another participant can resume.</p></header><div className="rn-boundary"><strong>Exploratory research</strong><p>Shared checkpoints record candidate arguments and obstacles. Mathematical review and publication continue through the <a href="https://openmath-atlas.org/feedback/">existing OpenMath review process</a>. This notebook does not run a paid model or certify a theorem.</p></div>{!user&&<p className="rn-signin"><a className="rn-button" href={chatGPTSignInPath(`/research-notebook?project=${project}`)} target="_top">Sign in to contribute</a><span>Public history and downloads are available below. Signing in grants notebook contribution access; it grants no editorial permissions.</span></p>}<NotebookClient initialProject={project} signedIn={!!user}/></main>;
}
