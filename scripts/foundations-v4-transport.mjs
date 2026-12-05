import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {escape,link} from './foundations-layout.mjs';

const resourcePath='/projects/foundations/editions/version-4/reading-data/';
const marker=/\bdata-foundations-source="([a-f\d]{64})" data-source-bytes="(\d+)"/;
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');

export async function packFoundationsReading({output,route,url,fallBack}){
  const target=path.join(output,route,route.endsWith('/')?'index.html':'');
  const contents=await readFile(target);
  if(contents.length<3600)return;
  const html=contents.toString('utf8');
  if(marker.test(html))throw Error('Already packed '+route);
  const head=html.match(/^[\s\S]*?<\/head>/i)?.[0];
  if(!head)throw Error('Missing HTML head '+route);
  // The complete page and all its scripts are restored together. The loading
  // page keeps its title, canonical, static navigation and PDF fallbacks.
  const initial=head.replace(/<script\b(?![^>]*type="application\/ld\+json")[^>]*>[\s\S]*?<\/script>/gi,'');
  const nav=html.match(/<header class="site-header">[\s\S]*?<\/header>/)?.[0]??'';
  const title=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??html.match(/<title>([\s\S]*?)<\/title>/)?.[1]??'Non-Archimedean Foundations';
  const id=digest(contents),dir=path.join(output,resourcePath);
  await mkdir(dir,{recursive:true});
  const compressed=gzipSync(contents,{level:6});compressed[9]=255;
  await writeFile(path.join(dir,id+'.html.gz'),compressed);
  const dataTag=' data-foundations-source="'+id+'" data-source-bytes="'+contents.length+'" data-asset-root="'+escape(url(resourcePath))+'"';
  const oldPdf=html.match(/href="([^"]*\/projects\/foundations\/editions\/sealed-(?:1097|1174)\/reader-en\.pdf#[^"]+)"/)?.[1];
  const pdf=fallBack.includes('#page=') || !oldPdf ? url(fallBack) : oldPdf;
  const record='<p>'+link(pdf,'Read in the English PDF')+' · '+link(url('/projects/foundations/editions/version-4/Foundations-Version-4-HTML.zip'),'Download the complete offline book')+'</p>';
  const intro=html.match(/<nav class="tag-actions page-actions"[^>]*>[\s\S]*?<\/nav>/)?.[0]??'';
  const wrapper=initial+'<body>'+nav+'<main id="main" class="wrap document-page"><h1>'+title+'</h1>'+intro+'<p role="status" id="v4-reader-status">Opening the mathematical text…</p>'+record+'</main><script src="'+escape(url('/assets/foundations-v4-reader.js'))+'"'+dataTag+'></script></body></html>';
  await writeFile(target,wrapper);
}

export async function unpackFoundationsReading(output,html){
  const match=html.match(marker);
  if(!match)return html;
  const payload=await readFile(path.join(output,resourcePath,match[1]+'.html.gz'));
  const bytes=gunzipSync(payload);
  if(bytes.length!==Number(match[2]) || digest(bytes)!==match[1])throw Error('Incorrect Foundations reading bytes '+match[1]);
  return bytes.toString('utf8');
}
