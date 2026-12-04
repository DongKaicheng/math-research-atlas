/** Presentation-only TeX normalization; exact downloads are unchanged. */
export const avbMathMacros={
  '\\coloneqq':':=', '\\Spec':'\\operatorname{Spec}', '\\Proj':'\\operatorname{Proj}',
  '\\ch':'\\operatorname{ch}', '\\Td':'\\operatorname{Td}', '\\CH':'\\operatorname{CH}',
  '\\Pic':'\\operatorname{Pic}', '\\Hom':'\\operatorname{Hom}', '\\rk':'\\operatorname{rk}',
  '\\R':'\\mathbf R', '\\Q':'\\mathbf Q', '\\Z':'\\mathbf Z', '\\C':'\\mathbf C',
  '\\cO':'\\mathcal O', '\\cX':'\\mathcal X', '\\A':'\\mathcal A', '\\B':'\\mathcal B',
  '\\D':'\\mathcal D', '\\ddc':'dd^{c}', '\\an':'\\mathrm{an}', '\\BC':'\\mathrm{BC}'
};
export function normalizeAvbMath(tex){
  if(tex.includes('\\begin{tikzpicture}')&&tex.includes('\\node (xp)')&&tex.includes('\\node (yp)')){
    return String.raw`\begin{CD}\mathcal X' @>\pi>> \mathcal X\\ @V{f'}VV @VV{f}V\\ \mathcal Y' @>p>>\mathcal Y\end{CD}`;
  }
  return tex
    // Restore the author's compact-containment command before the PDF font alias.
    .replaceAll('\\Subsetneq','\\Subset')
    .replace(/\\(widehat|hat|overline|bar|widetilde|tilde)\\mathop\{\\mathrm\{([^}]+)\}\}/g,'\\$1{\\mathop{\\mathrm{$2}}}')
    .replaceAll('\\begin{split}','\\begin{aligned}').replaceAll('\\end{split}','\\end{aligned}')
    .replaceAll('_\\det','_{\\det}')
    .replaceAll('\\lhook\\joinrel\\longrightarrow','\\hookrightarrow')
    .replaceAll('\\longtwoheadrightarrow','\\twoheadrightarrow')
    .replaceAll('\\displaylimits','\\limits')
    .replaceAll('\\mbox{','\\text{')
    .replaceAll('\\tfrac12','\\tfrac{1}{2}')
    .replaceAll('\\xrightarrow{\\ \\sim\\}','\\xrightarrow{\\ \\sim\\ }')
    .replaceAll('@{\\qquad}','')
    .replaceAll('\\!left(','\\!\\left(')
    .replaceAll('\f'+'rac{','\\frac{');
}

/**
 * Render an unrendered presentation node without interpreting KaTeX's
 * rendered text as TeX. The two frozen books already contain their own
 * presentation conversions and must not be passed through legacy aliases.
 * A numbered source is the book's intended renderer input, not an optional
 * cosmetic suffix. Do not share mutable macro dictionaries across formulas.
 */
export function renderAvbMathElement(node, katex, {scope='legacy'}={}) {
  if (!['legacy','local','r9'].includes(scope)) throw Error('Unknown AVB math scope');
  if (node.querySelector(':scope > .katex, :scope > .katex-display, :scope > math')) {
    return {state:'retained'};
  }
  const source=node.getAttribute('data-numbered-tex') ?? node.textContent;
  const tex=scope==='legacy'?normalizeAvbMath(source):source;
  const macros=scope==='local'?{'\\longhookrightarrow':'\\hookrightarrow'}:{...avbMathMacros};
  try {
    katex.render(tex,node,{displayMode:node.dataset.display==='true',throwOnError:true,
      strict:'ignore',trust:false,maxExpand:1500,macros});
    node.classList.remove('math-error','avb-retained-tex');
    node.setAttribute('data-avb-math-state','rendered');
    return {state:'rendered'};
  } catch(error) {
    node.classList.add('math-error','avb-retained-tex');
    node.setAttribute('data-avb-math-state','error');
    node.setAttribute('title','Mathematical rendering failed; read the exact source.');
    return {state:'error',message:String(error)};
  }
}
