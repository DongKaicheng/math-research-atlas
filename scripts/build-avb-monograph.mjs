import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {loadAvbMonograph,avbMonographFile} from '../lib/avb-monograph.mjs';

/** Publish an immutable reading edition alongside the unchanged canonical one. */
export async function buildAvbMonograph({root,output,base=''}){
 const book=await loadAvbMonograph(root),F=book.manifest.fixedPath;
 const destination=path.join(output,F.slice(1));
 await mkdir(destination,{recursive:true});
 for(const item of book.manifest.files){
  const target=path.join(destination,item.publicPath);
  await mkdir(path.dirname(target),{recursive:true});
  await cp(path.join(book.directory,item.path),target);
 }
 await writeFile(path.join(destination,'manifest.json'),book.manifestBytes);
 const routes=book.manifest.routes.map(item=>item.route);
 return {book,routes,indexableRoutes:routes,searchIndex:book.manifest.routes.map(item=>({title:item.title+' — R9 monograph',summary:'Complete source-reviewed reading text, with its stated restricted or conditional hypotheses.',keywords:['AVB','R9','Riemann–Roch','proof'],link:base+item.route,category:'research',project:'adelic-riemann-roch'}))};
}
