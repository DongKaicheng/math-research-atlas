import {avbMathMacros} from './avb-math.mjs';
import {renderReaderFormula} from './avb-reader-formula.mjs';

/** Native MathML for reading projections that also provide the exact chapter TeX. */
export function renderCompactMath(expression, display = false, {macros = avbMathMacros, retainAnnotation = false} = {}) {
  const options = {macros, output: 'mathml'};
  const rendered = renderReaderFormula(expression, display, options);
  const parts = rendered.match(/<math[^>]*><semantics>([\s\S]*?)(<annotation encoding="application\/x-tex">[\s\S]*?<\/annotation>)<\/semantics><\/math>/);
  if (!parts) throw Error('Missing KaTeX MathML representation');

  // KaTeX uses the same MathML variant for two distinct TeX alphabets.
  // A second rendering detects a mixture, including calligraphic letters supplied by macros.
  let scriptClass = '';
  if (/\\(?:mathscr|textscr)\b/.test(expression)) {
    const probe = expression.replace(/\\(?:mathscr|textscr)\b/g, '\\mathsf');
    if (renderReaderFormula(probe, display, options).includes('mathvariant="script"')) {
      return renderReaderFormula(expression, display, {macros});
    }
    scriptClass = ' class="avb-script"';
  }

  // KaTeX can emit a named operator and ApplyFunction as siblings in a single
  // argument of mover/msub/msubsup. MathML requires that argument to be one node.
  let tree = parts[1].replace(/(<mi(?: [^>]*)?>[^<]*<\/mi><mo>⁡<\/mo>)/g, '<mrow>$1</mrow>');
  // For aligned rows KaTeX emits empty counter cells in MathML. Reuse the
  // edition's explicit numeric tags even when adjacent rows have different numbers.
  if (tree.includes('mml-eqn-num')) {
    const emptyCell = /<mtd class\s*=\s*"mml-eqn-num"><\/mtd>/g;
    const tags = [...expression.matchAll(/\\tag\{([0-9A-Z.]+)\}/g)];
    if (!tags.length || tags.length !== [...tree.matchAll(emptyCell)].length) {
      return renderReaderFormula(expression, display, {macros});
    }
    let row = 0;
    tree = tree.replace(emptyCell, () => '<mtd><mtext>('+tags[row++][1]+')</mtext></mtd>');
  }
  if (retainAnnotation) tree = '<semantics>'+tree+parts[2]+'</semantics>';
  else if (tree.startsWith('<mrow>') && tree.endsWith('</mrow>')) tree = tree.slice(6,-7);
  return '<math'+(display ? ' display="block"' : '')+scriptClass+'>'+tree+'</math>';
}
