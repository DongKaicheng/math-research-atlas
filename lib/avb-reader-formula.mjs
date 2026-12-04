import katex from 'katex';
import {avbMathMacros} from './avb-math.mjs';

/** Render the supplied edition's TeX without sharing macro definitions between formulas. */
export function renderReaderFormula(expression, display = false, {macros = avbMathMacros, output = 'htmlAndMathml'} = {}) {
  return katex.renderToString(expression, {
    displayMode: display,
    output,
    throwOnError: true,
    strict: 'ignore',
    trust: false,
    maxExpand: 1500,
    macros: {...macros},
  }).replace(/^<span class="([^"]+)"/, '<span class="$1" data-avb-static-math="true"');
}
