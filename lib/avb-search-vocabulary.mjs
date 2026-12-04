// The joint reader matches each whitespace-delimited query term as a substring
// of one indexed word. Edition links supply the actual passages and proofs.
export function compactSearchText(row){
  const metadata=[row.label,row.title,row.source,row.edition,row.identity].join(' ');
  const known=new Set(metadata.match(/\S+/gu)??[]);
  const original=[...new Set(row.text.match(/\S+/gu)??[])];
  const retained=new Set();
  for(const word of [...original].sort((a,b)=>b.length-a.length)){
    if(known.has(word))continue;
    // Lowercase ASCII and ASCII punctuation stay unchanged in every locale.
    // Preserve case-sensitive and non-ASCII words as whole original tokens.
    if(/^[\x21-\x7e]+$/.test(word)&&!/[A-Z]/.test(word)&&[...known].some(other=>other.includes(word)))continue;
    known.add(word);
    retained.add(word);
  }
  return original.filter(word=>retained.has(word)).join(' ');
}
