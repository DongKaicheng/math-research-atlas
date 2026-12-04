import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {avbMathMacros} from './avb-math.mjs';
import {renderCompactMath} from './avb-static-math.mjs';
import {localPath, localReadingPath, adelicReadingPath} from './avb-reader-paths.mjs';

const siteOrigin = 'https://openmath-atlas.org';
const entities = {'&amp;':'&', '&lt;':'<', '&gt;':'>', '&quot;':'"', '&#39;':"'", '&#x27;':"'"};
const decode = value => value.replace(/&(?:amp|lt|gt|quot|#39|#x27);/g, entity => entities[entity]);
const escape = value => value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

function relativeHref(fromRoute, to) {
  if (fromRoute === to.pathname && to.hash && !to.search) return to.hash;
  let relative = path.posix.relative(fromRoute, to.pathname);
  if (!relative) relative = './';
  else if (to.pathname.endsWith('/')) relative += '/';
  return relative+to.search+to.hash;
}

export async function buildStaticBooks({output, book, localChapters, origin}) {
  const readings = [
    {fixed:localPath, current:localReadingPath, chapters:localChapters,
      macros:{'\\longhookrightarrow':'\\hookrightarrow'}},
    {fixed:book.manifest.fixedPath, current:adelicReadingPath, chapters:book.chapters, macros:avbMathMacros},
  ];
  const routes = [];
  for (const {fixed, current, chapters, macros} of readings) {
    const destinations = new Map([['/',current+'/'], ...chapters.map(({slug}) => {
      const chapter = '/chapters/'+slug+'/';
      return [chapter,current+chapter];
    })]);
    if (fixed === book.manifest.fixedPath) destinations.set('/scope/',current+'/scope/');
    for (const [suffix, route] of destinations) {
      const sourceRoute = fixed+suffix;
      const source = await readFile(path.join(output,sourceRoute,'index.html'),'utf8');
      const projectLink = (href, canonical = false) => {
        const target = new URL(decode(href),siteOrigin+sourceRoute);
        if (target.origin !== siteOrigin) return href;
        const dest = target.pathname.startsWith(fixed+'/') && destinations.get(target.pathname.slice(fixed.length));
        if (dest) target.pathname = dest;
        return escape(canonical ? origin+target.pathname : relativeHref(route,target));
      };
      // Resources and exact downloads keep their original destinations. Internal
      // reading links follow the same chapter and anchor in the static edition.
      let html = source.replace(/<script\b[^>]*\ssrc="[^"]*(?:reader\.m?js|avb-katex\.min\.js)"[^>]*><\/script>/g,'')
        .replace(/<(a|link)\b[^>]+>/g, tag => tag.replace(/href="([^"]+)"/,
          (_,href) => 'href="'+projectLink(href,tag.includes('rel="canonical"'))+'"'))
        .replace('</head>','<link rel="stylesheet" href="'+relativeHref(route,new URL('/assets/avb-static-math.css',siteOrigin))+'"></head>');
      html = html.replace(/<span class="avb-math(?: display)?" data-display="(true|false)"(?: data-numbered-tex="([^"]*)")?>([\s\S]*?)<\/span>/g,
        (_,flag,numbered,sourceTex) => {
          const display = flag === 'true';
          // These are HTML documents. Single-token attribute values on the new
          // MathML nodes need no quotes; self-closing syntax is left intact.
          const tex = decode(numbered ?? sourceTex);
          const math = renderCompactMath(tex,display,{macros,retainAnnotation:!!numbered})
            .replace(/<m[a-z]*\b[^>]*>/g,tag=>tag.replace(/ ([a-z]+)="([\w.-]+)"(?=[\s>])/g,' $1=$2'));
          // The local edition already supplies a labelled, keyboard-scrollable wrapper.
          // WebKit sizes native inline MathML to its contents even when max-width is set.
          // Isolate compound or long inline expressions in an HTML scroll container.
          if (!display && tex.length >= 24) {
            return '<span class="avb-inline-equation" tabindex="0">'+math+'</span>';
          }
          if (display && fixed === localPath) return math;
          return display ? '<span class="avb-book-equation" tabindex="0" role="region" aria-label="Mathematical formula">'+math+'</span>' : math;
        });
      if (html.includes('class="avb-math')) throw Error('Unrendered formula on '+sourceRoute);
      html = html.replace(/(<nav class="book-nav"[^>]*>)/,'$1<a href="'+relativeHref(route,new URL(siteOrigin+sourceRoute))+'">Fixed edition</a>');
      const directory = path.join(output,route);
      await mkdir(directory,{recursive:true});
      await writeFile(path.join(directory,'index.html'),html);
      routes.push(route);
    }
  }
  return routes;
}
