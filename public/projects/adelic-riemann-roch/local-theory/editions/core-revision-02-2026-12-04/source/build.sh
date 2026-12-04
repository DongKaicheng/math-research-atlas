#!/bin/sh
set -eu
cd "$(dirname "$0")"
if command -v tectonic >/dev/null 2>&1; then
  # Standard font assets are resolved by the TeX installation or Tectonic.
  # Use TECTONIC_CACHE_ONLY=1 in an environment with a prepared cache.
  if [ "${TECTONIC_CACHE_ONLY:-0}" = 1 ]; then
    tectonic --only-cached --untrusted --keep-logs --keep-intermediates main.tex
  else
    tectonic --untrusted --keep-logs --keep-intermediates main.tex
  fi
elif command -v latexmk >/dev/null 2>&1; then
  latexmk -xelatex -interaction=nonstopmode -halt-on-error main.tex
else
  printf '%s\n' 'Install Tectonic, or a XeLaTeX distribution with latexmk.' >&2
  exit 1
fi
