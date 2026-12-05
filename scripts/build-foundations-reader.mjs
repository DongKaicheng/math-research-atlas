import {version4Home} from './foundations-version4.mjs';
import {collaborationRoute, contentsRoute, coverageRoute, escape, foundationsPdfLink, foundationsSearchForm, foundationsShell, link, project} from './foundations-layout.mjs';
import {companionRoute,indexedDownloadRoute} from './foundations-reading-companion.mjs';
import {bookDownload} from './foundations-book-version.mjs';

export const foundationsContentsRoute = contentsRoute;

export function foundationsHome({release, title, description, history, url, canonical, redirect, brand}) {
  if(release.version4)return version4Home({book:release.version4,title,url,canonical,description,redirect,brand});
  const book = release.bookVersion;
  const current = book?.pointer ?? release.update?.current ?? release.current;
  const reader = book ? bookDownload(book,book.manifest.downloads[0].file,url) : url(release.update?.readerPath ?? release.meta.reader.path);
  const fixed = project+'editions/'+current.edition+'/';
  const context = {project:current.project, version:current.edition, page:url(project)};
  const feedback = url('/feedback/')+'?'+new URLSearchParams(context);
  const earlier = history.map(({revision}) => link(url(project+'versions/'+revision+'/'),'Version '+revision)).join(' · ');
  const schema = JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:title,
    url:canonical(project),description,isPartOf:{'@id':canonical('/')+'#website'},
    about:['Non-Archimedean geometry','Berkovich analytic spaces','Formal models','Tropical geometry','Skeleta']}).replaceAll('<','\\u003c');

  return foundationsShell(project,title,`
    <header class="foundation-hero" id="main-content">
      <h1>${escape(title)}</h1>
      <p class="page-lead">An open reference for definitions, theorems and proofs in non-Archimedean geometry.</p>
      ${foundationsSearchForm({id:'foundations-query',url})}
      ${book ? '<p class="reader-download">'+link(url(indexedDownloadRoute),'Download the indexed English PDF')+' · '+link(url(companionRoute),'Reading companion')+'</p>'+foundationsPdfLink(reader).replace('Download the English PDF','Original version 3 PDF') : foundationsPdfLink(reader)}
      ${book ? '<p>'+link(url(book.root),book.pointer.state==='candidate'?'Version 3 release candidate':'Version 3 and offline HTML source')+'</p>' : ''}
    </header>
    <div class="home-information">
      <section id="motivation"><h2>About the project</h2>
        <p id="questions">The book starts with valued fields, Banach and affinoid algebras, and Berkovich analytic spaces. It develops reduction, formal models, analytic curves and skeleta, then uses tropical geometry to study differential forms, currents, metrics and intersection products.</p>
        <p id="results">Permanent NAG Tags link entries to their statements, arguments and proof status, including the hypotheses under which a result can be used.</p>
        ${release.update ? `<p class="page-actions">${link(url(coverageRoute+'#accepted-result-counts'),'Coverage and original scopes')}
          ${link(url((release.update.fixed)+'logic/'),'Proof map')}</p>` : ''}
      </section>
      <section aria-labelledby="ai-disclosure"><h2 id="ai-disclosure">AI disclosure</h2>
        <p>AI generated most of the mathematical content in this project. We welcome readers to use AI to develop and check proofs for ${link(url(book ? collaborationRoute+'#open' : coverageRoute),'open NAG Tags')}.</p>
        <p>For a proposed proof, include the Tag, the exact hypotheses, an argument for the missing step and any references. Please say how you used AI.</p>
      </section>
      <section id="feedback"><h2>Feedback and corrections</h2>
        <p>Send corrections, suggestions and proposed proofs through the shared OpenMath feedback page. Include the NAG number when available.</p>
        <p class="home-feedback-links">${link(feedback,'Open project feedback')}</p>
      </section>
    </div>
    <footer class="foundation-editions" id="programme"><span id="editions"></span>
      <span>${link(url(fixed),'Fixed edition')}</span>
      ${earlier ? `<span>${earlier}</span>` : ''}
      <span>${link(url(project+'acknowledgements/'),'Acknowledgements')}</span>
    </footer>`,{url,canonical:canonical(project),description,layout:'foundations-home',currentNavigation:Boolean(book),extra:
      `<meta property="og:site_name" content="${escape(brand)}">`+'<script type="application/ld+json">'+schema+'</script>'+redirect});
}
