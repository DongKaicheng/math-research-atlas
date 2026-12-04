/** Presentation-only TeX normalization; exact downloads are unchanged. */
export const avbMathMacros={
  '\\coloneqq':':=', '\\Spec':'\\operatorname{Spec}', '\\Proj':'\\operatorname{Proj}',
  '\\Sym':'\\operatorname{Sym}',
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
