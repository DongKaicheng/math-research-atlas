#!/usr/bin/env python3
"""Manual read-only publication projection of the AVB corpus.

Requires Pandoc. Inputs are not mathematical authority writes. The importer
keeps the source statements, proofs, contexts and recorded statuses distinct.
It publishes an allowlist, not a copy of the private research workspace.
Run only for a new, unfrozen edition. Normal site builds do not run Pandoc.
"""
import argparse, concurrent.futures, copy, hashlib, html, json, re, shutil
import subprocess, sys, zipfile
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
P = '/projects/adelic-riemann-roch'
VERSION = 'v1.0.0'
F = P + '/editions/' + VERSION
OUT = ROOT / 'content/adelic-riemann-roch/releases' / VERSION
PUB = ROOT / 'public' / F.lstrip('/')
E = html.escape
def sha(b): return hashlib.sha256(b).hexdigest()
def dump(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n')
def plain(x):
    if isinstance(x, list): return ''.join(plain(y) for y in x)
    if isinstance(x, dict):
        if x.get('t') == 'Str': return x['c']
        if x.get('t') in ('Space', 'SoftBreak', 'LineBreak'): return ' '
        # Pandoc stores inline code as [attributes, value], not a Str node.
        # Citation locators such as \texttt{032W} must survive flattening.
        if x.get('t') in ('Math', 'Code'): return x['c'][1]
        return plain(x.get('c', []))
    return ''
def pandoc(value, frm, to):
    if frm=='latex':
        value=value.replace('\\endinput','')
        value=value.replace('\\newblock',' ')
        # Publication-only delimiter repair. The exact canonical TeX and
        # statement bytes retain this documented source typography defect.
        value=re.sub(r'(\\tag\{MTC1\}(?:\\label\{cp11:line-twist-identities\})?)\s*\n(These assertions retain)',lambda m:m[1]+'\n\\]\n'+m[2],value)
        value=value.replace('\\end{split}\nThe theorem requires neither','\\end{split}\n\\]\nThe theorem requires neither')
        value=value.replace('\\end{gathered}\nThese are the finite special','\\end{gathered}\n\\]\nThese are the finite special')
    r = subprocess.run(['pandoc', '-f', 'latex+raw_tex' if frm=='latex' else frm, '-t', to, '--wrap=none'], input=value,
                       text=True, capture_output=True)
    if r.returncode:raise RuntimeError(r.stderr[-2500:])
    return r.stdout
def chunks(s):
    """Read balanced braces, including nested mathematical macros."""
    out=[]; depth=0; start=0
    for i,c in enumerate(s):
        if c=='{':
            if depth==0: start=i+1
            depth+=1
        elif c=='}':
            depth-=1
            if depth==0: out.append(s[start:i])
    return out

parser=argparse.ArgumentParser()
parser.add_argument('--review-root', required=True)
parser.add_argument('--canonical-root', required=True)
parser.add_argument('--resume',action='store_true')
args=parser.parse_args()
review=Path(args.review_root); canonical=Path(args.canonical_root)
if (OUT/'manifest.json').exists():
    if not (PUB/'manifest.json').exists() or not json.loads((PUB/'manifest.json').read_text()).get('draft'):
        raise SystemExit('Frozen edition exists; create a new edition.')
OUT.mkdir(parents=True,exist_ok=True);PUB.mkdir(parents=True,exist_ok=True)
def array_items(file,key):
    # Decode one record at a time: the full private review index has deeply
    # nested application evidence which does not belong in this projection.
    s=file.read_text();d=json.JSONDecoder();m=re.search(r'"'+re.escape(key)+r'"\s*:\s*\[',s)
    if not m:raise ValueError(key)
    i=m.end()
    while True:
        while i<len(s) and s[i] in ' \r\n\t,':i+=1
        if s[i]==']':break
        x,i=d.raw_decode(s,i);yield x
records=[]
keep=['id','label','kind','title','lifecycle','source','source_sha256','statement','statement_revision','context_keys','contexts','support_dependencies','canonical_support_status','selected_proof_in_saved_support','statement_references']
for item in array_items(review/'deliverables/AVB_COMPLETE_RESULT_INDEX.json','records'):
    r={k:item[k] for k in keep if k in item}
    r['proofs']=[{k:q[k] for k in ['id','active','revision','source'] if k in q} for q in item.get('proofs',[])]
    r['reviews']=[{k:v[k] for k in ['verdict','recorded_at','summary','reviewer'] if k in v} for v in item.get('reviews',[])]
    records.append(r)
themefile=review/'ce_integration_20261129/organization/AVB_THEMATIC_RESULT_MAP.json'
theme={'volumes':list(array_items(themefile,'volumes'))}
nav={x['record']['id']:{'primary_volume':x['navigation']['primary_volume']} for x in array_items(themefile,'records')}
supp=json.loads((review/'deliverables/AVB_SOURCE_REVIEWED_SUPPLEMENT.json').read_text())
bylabel={r['label']:r for r in records}; byid={r['id']:r for r in records}
files=sorted((review/'source_basis/WORKING02/content').glob('*.tex'))
source_text={f.name:f.read_text() for f in files}
labels={}
for name,s in source_text.items():
    for lab in re.findall(r'\\label(?:\[[^]]*\])?\{([^}]+)\}',s):
        labels.setdefault(lab, (P+'/sources/'+Path(name).stem+'/#'+lab,lab))
for lab,r in bylabel.items(): labels[lab]=(P+'/results/'+r['id']+'/',r['id'])
for chapter in supp['chapters']:
    draft=(review/'deliverables'/chapter['source_copy']['delivery_path']).read_text()
    for lab in re.findall(r'\\label\{([^}]+)\}',draft):
        labels.setdefault(lab,(P+'/manuscripts/'+chapter['code'].lower()+'/#'+lab,chapter['code']+': '+lab))
source_main=(canonical/'content/main.tex').read_text()
pre=source_main.split('\\begin{document}')[0]
# Pandoc understands ordinary amsthm sharing; aliascnt is a PDF-only device.
pre=re.sub(r'\\newaliascnt\{([^}]+)\}\{[^}]+\}', '', pre)
pre=re.sub(r'\\aliascntresetthe\{[^}]+\}', '', pre)
pre=re.sub(r'\\newtheorem\{([^}]+)\}\[\1\]', r'\\newtheorem{\1}[theorem]', pre)
raw_reports=defaultdict(Counter); math_count=Counter(); ref_missing=defaultdict(set)

def ref_html(command,keys,local=None):
    a=[]
    for key in keys.split(','):
        key=key.strip(); entry=(local or {}).get(key) or labels.get(key)
        if entry:
            href,name=entry
            if command=='eqref': name='('+name+')'
            a.append('<a class="math-reference" href="'+E(href,quote=True)+'">'+E(name)+'</a>')
        else:
            ref_missing['labels'].add(key)
            a.append('<span class="source-reference">'+E(key)+'</span>')
    return ', '.join(a)

def transform(ast,name,local=None,book=False):
    def raw(text,typ='RawInline'):
        return {'t':typ,'c':['html',text]}
    def first_label(value):
        if isinstance(value,dict):
            if value.get('t') in ['RawInline','RawBlock']:
                match=re.fullmatch(r'\\label\{([^}]+)\}',value.get('c',['',''])[1].strip())
                if match:return match[1]
            if value.get('t')=='Span' and value['c'][0][0]:return value['c'][0][0]
            for child in value.values():
                found=first_label(child)
                if found:return found
        elif isinstance(value,list):
            for child in value:
                found=first_label(child)
                if found:return found
        return None
    def visit(x):
        if isinstance(x,list):return [visit(z) for z in x]
        if not isinstance(x,dict):return x
        x=copy.deepcopy(x);t=x.get('t');c=x.get('c')
        if t=='Math':
            display=c[0]['t']=='DisplayMath'; anchors=[]
            tex=re.sub(r'\\label(?:\[[^]]*\])?\{([^}]+)\}',lambda m:(anchors.append(m[1]) or ''),c[1])
            def mref(m):
                ent=(local or {}).get(m[2]) or labels.get(m[2]);val=ent[1] if ent else m[2]
                return '\\text{'+('('+val+')' if m[1]=='eqref' else val)+'}'
            tex=re.sub(r'\\(ref|eqref|Cref|cref)\{([^}]+)\}',mref,tex)
            tex=re.sub(r'\\(widehat|hat|overline|bar|widetilde|tilde)\s*\\(mathbb|mathbf|mathcal|mathrm)\s*(\{[^{}]*\}|[A-Za-z])',lambda m:'\\'+m[1]+'{\\'+m[2]+(m[3] if m[3].startswith('{') else '{'+m[3]+'}')+'}',tex)
            math_count[name]+=1
            ids=''.join('<span id="'+E(a,quote=True)+'"></span>' for a in anchors)
            return raw(ids+'<span class="avb-math'+(' display' if display else '')+'" data-display="'+str(display).lower()+'">'+E(tex)+'</span>')
        if t in ('RawInline','RawBlock') and c[0] in ('latex','tex'):
            text=c[1].strip();typ=t
            m=re.fullmatch(r'\\(Cref|cref|ref|eqref|autoref)\{([^}]+)\}',text)
            if m:return raw(ref_html(m[1],m[2],local),typ)
            m=re.fullmatch(r'\\label\{([^}]+)\}',text)
            if m:return raw('<span id="'+E(m[1],quote=True)+'"></span>',typ)
            m=re.fullmatch(r'\\hypertarget\{([^}]+)\}\{\}',text)
            if m:return raw('<span id="'+E(m[1],quote=True)+'"></span>',typ)
            m=re.fullmatch(r'\\(?:cite|citep|citet)(?:\[([^]]*)\])?\{([^}]+)\}',text,re.S)
            if m:
                suffix=('; '+E(m[1]).replace('~',' ')) if m[1] else ''
                return raw('['+', '.join('<a href="'+P+('/papers/monograph/references/#bib-' if book else '/sources/references/#bib-')+E(k,quote=True)+'">'+E(k)+'</a>' for k in m[2].split(','))+suffix+']',typ)
            if re.fullmatch(r'\\(?:frontmatter|mainmatter|backmatter|appendix|maketitle|tableofcontents|clearpage|newpage|pagebreak|medskip|smallskip|bigskip|noindent|centering|raggedright|small|footnotesize|normalsize|large|Large|LARGE|huge|Huge|scriptsize|allowbreak|qedhere|begingroup|endgroup|phantomsection|noalign|arraybackslash)(?:\[\d+\])?',text):return raw('',typ)
            if re.match(r'^\\(?:hypersetup|addcontentsline|setlength|vspace|hspace|color|setcounter|markboth|labelitem|thispagestyle|renewcommand|newcommand|providecommand|DeclareMathOperator)',text):return raw('',typ)
            if text in ('\\hline','\\toprule','\\midrule','\\bottomrule'):return raw('',typ)
            if re.match(r'^\\newline',text):return raw('<br>',typ)
            # Untranslated material is retained verbatim and reported for review.
            raw_reports[name][text[:150]]+=1
            return raw(('<pre class="source-notation">' if typ=='RawBlock' else '<code class="source-notation">')+E(text)+('</pre>' if typ=='RawBlock' else '</code>'),typ)
        if t=='Cite':
            cites=[]
            for z in c[0]:
                key=z['citationId'];suffix=plain(z.get('citationSuffix',[]))
                cites.append('<a href="'+P+('/papers/monograph/references/#bib-' if book else '/sources/references/#bib-')+E(key,quote=True)+'">'+E(key)+'</a>'+(' '+E(suffix) if suffix else ''))
            return raw('['+'; '.join(cites)+']')
        if t=='Link':
            href=c[2][0]
            if href.startswith('#'):
                key=href[1:]
                entry=(local or {}).get(key) or labels.get(key)
                if entry:
                    c[2][0]=entry[0]
                    if book and key in (local or {}):c[1]=[{'t':'Str','c':entry[1]}]
            elif href.startswith('http') and not href.startswith(('https://','http://')):raise ValueError(href)
        if t=='Image':
            src=c[2][0]
            if src.startswith('figures/'):
                c[2][0]=F+'/figures/'+Path(src).with_suffix('.svg').name
        if t=='Header':
            # Stable AVB identifiers replace document-local automatic numbers.
            lab=c[1][0];entry=(local or {}).get(lab)
            if book and entry and re.fullmatch(r'[A-C]|\d+',entry[1]):
                c[2]=[{'t':'Str','c':entry[1]+'.'},{'t':'Space'}]+c[2]
        if t=='Div' and c[1] and c[1][0].get('t')=='Para':
            lab=c[0][0] or first_label(c[1][0]);first=c[1][0]['c'];kind=next((z for z in c[0][1] if z not in ['proof']),None)
            if kind and first and first[0].get('t') in ('Strong','Emph'):
                r=bylabel.get(lab); entry=(local or {}).get(lab)
                if r and not book:
                    first[0]['c']=[{'t':'Str','c':kind.capitalize()+' '+r['id']}]
                elif book and entry:
                    first[0]['c']=[{'t':'Str','c':kind.capitalize()+' '+entry[1]}]
        for k,v in x.items():
            if isinstance(v,(dict,list)):x[k]=visit(v)
        return x
    return visit(ast)

def bibliography(s):
    s=re.sub(r'\\begin\{thebibliography\}\{[^}]+\}',r'\\section*{References}',s)
    s=s.replace('\\end{thebibliography}','')
    return re.sub(r'\\bibitem(?:\[[^]]+\])?\{([^}]+)\}',lambda m:'\n\n\\hypertarget{bib-'+m[1]+'}{}\\textbf{'+m[1]+'} ',s)

proofs_byfile=defaultdict(list)
for r in records:
    for q in r.get('proofs',[]):proofs_byfile[Path(q['source']['path']).name].append((r,q))

def source_job(f):
    name=f.name;s=source_text[name]
    cached=OUT/'sources'/f.with_suffix('.html').name
    if args.resume and cached.exists() and (PUB/'sources'/name).exists():
        titles=re.findall(r'\\section\*?\{([^}]+)\}',s)
        return {'path':'content/'+name,'slug':f.stem,'title':titles[0] if titles else f.stem.replace('_',' '),'sha256':sha(f.read_bytes()),'bytes':f.stat().st_size,'html_sha256':sha(cached.read_bytes()),'objects':[r['id'] for r in records if Path(r['source']['path']).name==name]}
    # Add stable proof destinations without touching the downloadable source.
    lines=s.splitlines(keepends=True)
    for r,q in sorted(proofs_byfile[name],key=lambda x:x[1]['source']['start_line'],reverse=True):
        n=q['source']['start_line']-1
        if 0<=n<len(lines):lines.insert(n,'\\hypertarget{'+q['id'].replace(':','-')+'}{}\n')
    s=''.join(lines)
    s=re.sub(r'\\(?:input|include)\{([^}]+)\}',lambda m:'\\href{'+P+'/sources/'+Path(m[1]).stem+'/}{Source chapter: '+Path(m[1]).stem.replace('_','\\_')+'}',s)
    if name=='main.tex':s=s.split('\\begin{document}',1)[1].rsplit('\\end{document}',1)[0]
    s=bibliography(s)
    try:ast=json.loads(pandoc(pre+'\n\\begin{document}\n'+s+'\n\\end{document}','latex','json'))
    except Exception as e:raise RuntimeError(name+': '+str(e)) from e
    ast=transform(ast,name)
    body=pandoc(json.dumps(ast),'json','html5')
    (OUT/'sources').mkdir(exist_ok=True)
    (OUT/'sources'/f.with_suffix('.html').name).write_text(body)
    dest=PUB/'sources'/name;dest.parent.mkdir(exist_ok=True);dest.write_bytes(f.read_bytes())
    titles=re.findall(r'\\section\*?\{([^}]+)\}',source_text[name])
    return {'path':'content/'+name,'slug':f.stem,'title':titles[0] if titles else f.stem.replace('_',' '),'sha256':sha(f.read_bytes()),'bytes':f.stat().st_size,'html_sha256':sha(body.encode()),'objects':[r['id'] for r in records if Path(r['source']['path']).name==name]}

with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    source_rows=list(pool.map(source_job,files))
print('Converted',len(source_rows),'canonical source chapters',flush=True)

contexts={}
public_records=[]
for r in records:
    for c in r.get('contexts',[]):contexts[c['key']]={'key':c['key'],'revision':c['revision'],'text':c['text']}
    pr={k:r[k] for k in ['id','label','kind','title','lifecycle','source','source_sha256','statement','statement_revision','context_keys','support_dependencies','canonical_support_status'] if k in r}
    pr['volume']=nav[r['id']]['primary_volume']
    pr['proofs']=[{k:q[k] for k in ['id','active','revision','source'] if k in q} for q in r.get('proofs',[])]
    pr['selected_proof']=r.get('selected_proof_in_saved_support')
    # Public attribution describes the real kind of review, without internal
    # agent session names or private record locations.
    def public_summary(s):
        s=re.sub(r'/(?:workspace|home/agent)/[^\s)<>\",;]+','[private review record]',s)
        s=re.sub(r'libfile_[A-Za-z0-9_-]+','[private saved evidence]',s)
        return s
    pr['reviews']=[{'verdict':v.get('verdict'),'date':v.get('recorded_at'),'summary':public_summary(v.get('summary','')),'reviewer_kind':v.get('reviewer',{}).get('kind'),'independent':v.get('reviewer',{}).get('independent',False),'author_of_change':v.get('reviewer',{}).get('author_of_change',None)} for v in r.get('reviews',[])]
    pr['statement_references']=list(dict.fromkeys(x['target_id'] for x in r.get('statement_references',[]) if x.get('target_id')))
    public_records.append(pr)
dump(OUT/'records.json',public_records)
dump(OUT/'contexts.json',contexts)
dump(OUT/'sources.json',source_rows)
dump(OUT/'volumes.json',[{k:v[k] for k in ['id','english_title','statistics'] if k in v} for v in theme['volumes']])

fragment_errors=[]
def fragment_job(r):
    # Every tag receives its exact statement, without parsing an arbitrary
    # source substring as if it were a newly proved theorem.
    if args.resume and (OUT/'statements'/(r['id']+'.html')).exists():return
    statement=r['statement']
    if r['kind']=='equation':
        if re.search(r'(?<!\\)&',statement) and not re.search(r'\\begin\{(?:align|aligned|split|array)',statement):
            statement='\\begin{aligned}\n'+statement+'\n\\end{aligned}'
        statement='\\[\n'+statement+'\n\\]'
    try:ast=json.loads(pandoc(pre+'\n\\begin{document}\n'+statement+'\n\\end{document}','latex','json'))
    except Exception as e:
        fragment_errors.append({'id':r['id'],'message':str(e),'statement':r['statement']});return
    body=pandoc(json.dumps(transform(ast,r['id'])),'json','html5')
    (OUT/'statements').mkdir(exist_ok=True)
    (OUT/'statements'/(r['id']+'.html')).write_text(body)
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:list(pool.map(fragment_job,records))
dump(OUT/'fragment_errors.json',fragment_errors)
if fragment_errors:print('Statement render failures:',[e['id'] for e in fragment_errors],flush=True)
print('Converted',len(records),'permanent statements',flush=True)

manuscripts=[]
for ch in supp['chapters']:
    f=review/'deliverables'/ch['source_copy']['delivery_path'];s=f.read_text();code=ch['code'].lower()
    local={lab:(P+'/manuscripts/'+code+'/#'+lab,lab) for lab in re.findall(r'\\label\{([^}]+)\}',s)}
    ast=json.loads(pandoc(pre+'\n\\begin{document}\n'+s+'\n\\end{document}','latex','json'))
    body=pandoc(json.dumps(transform(ast,'manuscript-'+code,local)),'json','html5')
    (OUT/'manuscripts').mkdir(exist_ok=True);(OUT/'manuscripts'/(code+'.html')).write_text(body)
    (PUB/'manuscripts').mkdir(exist_ok=True);(PUB/'manuscripts'/f.name).write_bytes(f.read_bytes())
    titles=re.findall(r'\\section\*?\{([^}]+)\}',s)
    manuscripts.append({'code':ch['code'],'slug':code,'title':titles[0] if titles else f.stem,'source_file':f.name,'sha256':sha(f.read_bytes()),'bytes':f.stat().st_size,'canonical_working02_admitted':False,'admission_status':ch['admission_status'],'review_count':len(ch['source_reviews']),'labels':list(local)})
dump(OUT/'manuscripts.json',manuscripts)

# A complete HTML reading edition of the exact monograph, with compiled
# theorem numbers and real cross-chapter references from its existing .aux.
book=review/'monograph_20261129'
main=(book/'AVB_Unified_Monograph.tex').read_text()
bp=main.split('\\begin{document}')[0]
aux={}
for line in (book/'tmp/AVB_Unified_Monograph.aux').read_text().splitlines():
    if line.startswith('\\newlabel{'):
        g=chunks(line)
        if len(g)>1:
            val=chunks(g[1]);aux[g[0]]=val[0] if val else ''
expanded=''
for path in re.findall(r'\\input\{([^}]+)\}',main):expanded+='\n'+(book/(path+'.tex')).read_text()
# Preserve the appendix chapter identity explicitly; the HTML has no counter
# state inherited from separate source files.
parts=re.split(r'(?=\\chapter(?:\*?\{))',expanded)
book_parts=[];normal=0;app=0
for part in parts:
    if not part.strip():continue
    title=re.search(r'\\chapter\*?\{([^}]+)\}',part)
    if not title:continue
    if title[1] in ['Source authority and the complete concordance','Novelty assessment and comparison obligations','Logical maps']:
        app+=1;slug='appendix-'+chr(96+app);number=chr(64+app)
    else:normal+=1;slug=str(normal);number=str(normal)
    book_parts.append({'slug':slug,'number':number,'title':title[1],'tex':part})
blabels={}
for part in book_parts:
    for lab in re.findall(r'\\label\{([^}]+)\}',part['tex']):
        blabels[lab]=(P+'/papers/monograph/'+part['slug']+'/#'+lab,aux.get(lab,lab))
for part in book_parts:
    def typed_reference(m):
        label=m[2]
        if label not in blabels:return m[0]
        href,num=blabels[label]
        return m[1]+'~\\href{'+href+'}{'+num+'}'
    readable=re.sub(r'(Theorem|Proposition|Lemma|Corollary)~\\ref\{([^}]+)\}',typed_reference,part['tex'])
    def source_id_text(m):
        ids=re.sub(r'\\avb\{(\d{6})\}',lambda q:'\\href{'+P+'/results/AVB-'+q[1]+'/}{AVB-'+q[1]+'}',m[1])
        return '\\par\\emph{Source identities:} '+ids+'.\\par'
    readable=re.sub(r'\\sourceids\{((?:[^{}]|\{[^{}]*\})*)\}',source_id_text,readable)
    ast=json.loads(pandoc(bp+'\n\\begin{document}\n'+readable+'\n\\end{document}','latex','json'))
    body=pandoc(json.dumps(transform(ast,'book-'+part['slug'],blabels,True)),'json','html5')
    tokens=re.split(r'(<[^>]+>)',body);in_link=False
    for i,token in enumerate(tokens):
        if token.startswith('<a '):in_link=True
        elif token.startswith('</a'):in_link=False
        elif not token.startswith('<') and not in_link:
            tokens[i]=re.sub(r'AVB-(\d{6})',lambda m:'<a class="avb-id" href="'+P+'/results/AVB-'+m[1]+'/">AVB-'+m[1]+'</a>',token)
    body=''.join(tokens)
    (OUT/'monograph').mkdir(exist_ok=True);(OUT/'monograph'/(part['slug']+'.html')).write_text(body)
    del part['tex']
bbl=bibliography((book/'tmp/AVB_Unified_Monograph.bbl').read_text())
ast=json.loads(pandoc(bp+'\n\\begin{document}\n'+bbl+'\n\\end{document}','latex','json'))
(OUT/'monograph/references.html').write_text(pandoc(json.dumps(transform(ast,'book-references',blabels,True)),'json','html5'))
dump(OUT/'monograph.json',book_parts)
(PUB/'papers').mkdir(exist_ok=True)
shutil.copyfile(book/'tmp/AVB_Unified_Monograph.pdf',PUB/'papers/AVB_Unified_Monograph.pdf')
for f in (book/'figures').glob('*'):
    if f.suffix in ['.pdf','.svg','.dot']:
        (PUB/'figures').mkdir(exist_ok=True);shutil.copyfile(f,PUB/'figures'/f.name)
with zipfile.ZipFile(PUB/'papers/AVB_Monograph_Source.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in [book/'AVB_Unified_Monograph.tex',*sorted((book/'chapters').glob('*.tex')),*sorted((book/'bibliography').glob('*.bib')),*sorted((book/'figures').glob('*'))]:
        if f.is_file():z.write(f,str(f.relative_to(book)))
with zipfile.ZipFile(PUB/'papers/AVB_Canonical_Mathematical_Source.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in files:z.write(f,'content/'+f.name)
dump(OUT/'render-report.json',{'canonical_sources':len(source_rows),'permanent_records':len(records),'later_manuscripts':len(manuscripts),'book_chapters':len(book_parts),'retained_raw_notation':{k:dict(v) for k,v in raw_reports.items()},'unresolved_labels':{k:sorted(v) for k,v in ref_missing.items()},'math_count':sum(math_count.values())})
print('Completed public allowlist import. Inspect render-report.json before freezing.',flush=True)
