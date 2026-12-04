import katex from 'katex';
import {avbMathMacros} from './avb-math.mjs';

/** Retain the typeset foreground formulas in the three current reading pages. */
export function renderReaderFormula(expression, display = false) {
  return katex.renderToString(expression, {
    displayMode: display,
    output: 'htmlAndMathml',
    throwOnError: true,
    trust: false,
    macros: avbMathMacros,
  }).replace(/^<span class="([^"]+)"/, '<span class="$1" data-avb-static-math="true"');
}
