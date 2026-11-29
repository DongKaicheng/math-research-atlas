/**
 * Current-view citation repairs, derived only from exact v1.0.0 TeX.
 * Regenerate with scripts/generate-avb-source-corrections.py after restoring
 * the frozen pack. No frozen file, statement, proof, or status is rewritten.
 *
 * Call before navigation/layout projection. `sha256` must be the SHA-256
 * already verified for the raw HTML by the delivery reader/build pipeline.
 * Unknown identities and every fixed-edition request are returned unchanged.
 */
function freeze(value){
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){
  for(const child of Object.values(value))freeze(child);
  Object.freeze(value);
 }
 return value;
}
export const AVB_SOURCE_CORRECTIONS=freeze({
 "manuscripts/jb/index.html": {
  "sha256": "06bb08d10ebcccac21e87f86c80f35d904328feea1764764cd5f48bf279e17ab",
  "sourcePath": "manuscripts/JB__cp34_global_nodal_jets_and_reference_boundaries.tex",
  "sourceSHA256": "3c70c1b6022b47d24067759287eb1933b982e2efff3c8e093c44d4aeb4e65106",
  "patches": [
   [
    26517,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP34JBGlobalJets\">StacksCP34JBGlobalJets</a>Tag , Lemma 30.8.1]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP34JBGlobalJets\">StacksCP34JBGlobalJets</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XT\"><code>01XT</code></a>, Lemma 30.8.1]"
   ],
   [
    30980,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP34JBGlobalJets\">StacksCP34JBGlobalJets</a>Tags  and , Lemmas 48.15.1 and 48.14.2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP34JBGlobalJets\">StacksCP34JBGlobalJets</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0A9W\"><code>0A9W</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/0AA4\"><code>0AA4</code></a>, Lemmas 48.15.1 and 48.14.2]"
   ]
  ]
 },
 "manuscripts/qf/index.html": {
  "sha256": "1673fc831241dbb047f2e9029fef330fe08baafeff4ae4e48c530d140166b049",
  "sourcePath": "manuscripts/QF__cp34_quadratic_torsion_lifts_and_singular_towers.tex",
  "sourceSHA256": "f09af092468fdf942ea70d026def27bdc24a31b69e92d9cf4b664351396ce07d",
  "patches": [
   [
    27465,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a>Lemma 30.20.9, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a> Lemma 30.20.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/02V7\"><code>02V7</code></a>]"
   ]
  ]
 },
 "sources/adelic_coefficient_transfer/index.html": {
  "sha256": "24f14cee233958ccc406ea8832d08ba89022b209a744b61648d33113d204da77",
  "sourcePath": "sources/adelic_coefficient_transfer.tex",
  "sourceSHA256": "6eac8b39f0cc5de7fa098266a00ca7790b3f164172d5ef895cced5faeb56da99",
  "patches": [
   [
    12947,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/admissible_immersion_dnc/index.html": {
  "sha256": "0dc02a512a584dd8abd48f7e6b208f410168492ffa603c4047e7f049fe7ef77d",
  "sourcePath": "sources/admissible_immersion_dnc.tex",
  "sourceSHA256": "00911ea0939c2433fcbf428e9df127e2cdb71cf4b4211bf305ebc191d07dd76f",
  "patches": [
   [
    10011,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12AdmissibleDNC\">StacksCP12AdmissibleDNC</a>Section 42.53, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12AdmissibleDNC\">StacksCP12AdmissibleDNC</a> Section 42.53, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FBG\"><code>0FBG</code></a>]"
   ],
   [
    10272,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12AdmissibleDNC\">StacksCP12AdmissibleDNC</a>Lemma 37.17.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12AdmissibleDNC\">StacksCP12AdmissibleDNC</a> Lemma 37.17.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FUT\"><code>0FUT</code></a>]"
   ],
   [
    14890,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12AdmissibleDNC\">StacksCP12AdmissibleDNC</a>Proposition 36.37.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12AdmissibleDNC\">StacksCP12AdmissibleDNC</a> Proposition 36.37.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ]
  ]
 },
 "sources/arithmetic_anisotropic_conic_units/index.html": {
  "sha256": "258af172886f65a3f7a7ba77ee765baee60b0cc2ac2327783de9ce1241efee57",
  "sourcePath": "sources/arithmetic_anisotropic_conic_units.tex",
  "sourceSHA256": "d8640d90cdb7364f865ec1e20eaa759e468d072114526e6440f78a7e4952e470",
  "patches": [
   [
    20997,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a>Proposition 15.53.3, Tag ; Lemmas 15.51.14, 15.42.3 and 15.43.3, Tags ,  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a> Proposition 15.53.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/07QW\"><code>07QW</code></a>; Lemmas 15.51.14, 15.42.3 and 15.43.3, Tags <a href=\"https://stacks.math.columbia.edu/tag/0AH2\"><code>0AH2</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/07C1\"><code>07C1</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/0H7S\"><code>0H7S</code></a>]"
   ]
  ]
 },
 "sources/arithmetic_curve_unit_obstruction/index.html": {
  "sha256": "34296d9e2955d5e7a07d020c0b3ff2b2112768817b452cd9f88eeadfbfd76d5b",
  "sourcePath": "sources/arithmetic_curve_unit_obstruction.tex",
  "sourceSHA256": "4228c59246ee968869497c02fad13d80029175c4c11a5ac101e67f53c029e77a",
  "patches": [
   [
    30857,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a>Proposition 15.53.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a> Proposition 15.53.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/07QW\"><code>07QW</code></a>]"
   ],
   [
    31895,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a>Lemma 15.51.14, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a> Lemma 15.51.14, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AH2\"><code>0AH2</code></a>]"
   ],
   [
    32141,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a>Lemma 15.42.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a> Lemma 15.42.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/07C1\"><code>07C1</code></a>]"
   ],
   [
    32413,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a>Lemma 15.43.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a> Lemma 15.43.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0H7S\"><code>0H7S</code></a>]"
   ]
  ]
 },
 "sources/arithmetic_full_k1_obstruction/index.html": {
  "sha256": "61e54a33d83d6b363ac91955720276a0a77d68fdd1ddd11bc4d49f5fe90eca93",
  "sourcePath": "sources/arithmetic_full_k1_obstruction.tex",
  "sourceSHA256": "186313e6e7c98a2a7718997279c19b2514ee7adeb29e10dcc528812fe4f19680",
  "patches": [
   [
    12278,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a>Lemma 32.10.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a> Lemma 32.10.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/01ZR\"><code>01ZR</code></a>]"
   ],
   [
    12537,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11LocalGraph\">StacksR11LocalGraph</a>Lemma 28.23.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11LocalGraph\">StacksR11LocalGraph</a> Lemma 28.23.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/01PF\"><code>01PF</code></a>]"
   ],
   [
    13154,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11LocalGraph\">StacksR11LocalGraph</a>Lemma 36.38.4, Tag ; Lemma 36.11.8, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11LocalGraph\">StacksR11LocalGraph</a> Lemma 36.38.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDI\"><code>0FDI</code></a>; Lemma 36.11.8, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDC\"><code>0FDC</code></a>]"
   ]
  ]
 },
 "sources/arithmetic_projective_towers/index.html": {
  "sha256": "44a9a0ab10906977371fa9b761e23c9ddb4d03f676f6bc78a2d00cae2a3288f8",
  "sourcePath": "sources/arithmetic_projective_towers.tex",
  "sourceSHA256": "ace7845b9518bdb1232efcf3f37c8726ed9406d80697d1ef12f5e62ca3a8c453",
  "patches": [
   [
    15950,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/cartier_analytic_determinant_norm/index.html": {
  "sha256": "e8866ded76dc18e76cc5613ea167fd60ae4c1676967577c64dff147d877cdb9a",
  "sourcePath": "sources/cartier_analytic_determinant_norm.tex",
  "sourceSHA256": "380382f871cc465402b188a70ac13762b376db701b6099c264fa6a9e9f549297",
  "patches": [
   [
    14956,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Proposition 30.25.4, Tag ; Lemma 30.23.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Proposition 30.25.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/088C\"><code>088C</code></a>; Lemma 30.23.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/087W\"><code>087W</code></a>]"
   ],
   [
    15857,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Lemma 10.97.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Lemma 10.97.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/00MC\"><code>00MC</code></a>]"
   ],
   [
    17217,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Lemma 33.25.6, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Lemma 33.25.6, Tag <a href=\"https://stacks.math.columbia.edu/tag/056U\"><code>056U</code></a>]"
   ],
   [
    19394,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Lemma 15.13.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Lemma 15.13.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0H74\"><code>0H74</code></a>]"
   ],
   [
    19783,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 10.153.9, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 10.153.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/04GM\"><code>04GM</code></a>]"
   ],
   [
    21328,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 15.123.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 15.123.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>]"
   ],
   [
    24539,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Lemma 53.4.1(5),(6), Tag ; Remark 53.4.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Lemma 53.4.1(5),(6), Tag <a href=\"https://stacks.math.columbia.edu/tag/0BS2\"><code>0BS2</code></a>; Remark 53.4.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BS4\"><code>0BS4</code></a>]"
   ],
   [
    26784,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ],
   [
    34007,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Lemma 36.30.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Lemma 36.30.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A1H\"><code>0A1H</code></a>]"
   ],
   [
    34572,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Proposition 20.20.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Proposition 20.20.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/02UZ\"><code>02UZ</code></a>]"
   ]
  ]
 },
 "sources/cartier_gs_green_limit/index.html": {
  "sha256": "afe4f1fe07bfd93dc475307794b07bd52401cefdeeaada1a2f6da971c21d93dc",
  "sourcePath": "sources/cartier_gs_green_limit.tex",
  "sourceSHA256": "29f08e031206c27101465bdc54a2c09d11d91310288d70be10b479c4af91ac31",
  "patches": [
   [
    12173,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelDivisors\">StacksR11ModelDivisors</a>Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelDivisors\">StacksR11ModelDivisors</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/0AGA\"><code>0AGA</code></a>]"
   ],
   [
    18997,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelDivisors\">StacksR11ModelDivisors</a>Tags , , and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelDivisors\">StacksR11ModelDivisors</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0804\"><code>0804</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/02OS\"><code>02OS</code></a>, and <a href=\"https://stacks.math.columbia.edu/tag/0806\"><code>0806</code></a>]"
   ]
  ]
 },
 "sources/coherent_cone_reference_existence/index.html": {
  "sha256": "7b2a9a7b3c50a5472becfac0d3c6a9698d6c45bc904970e4fb34de582b741a79",
  "sourcePath": "sources/coherent_cone_reference_existence.tex",
  "sourceSHA256": "73d057fe60a0971699ad9fa07501d6a9521fe508d9865cd2bbc77597cab0cae7",
  "patches": [
   [
    6946,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.37.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.37.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8E\"><code>0F8E</code></a>]"
   ],
   [
    13065,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.37.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.37.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8G\"><code>0F8G</code></a>]"
   ],
   [
    14794,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.37.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.37.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8H\"><code>0F8H</code></a>]"
   ],
   [
    23287,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.36.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.36.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>]"
   ],
   [
    32818,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 30.5.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 30.5.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02KH\"><code>02KH</code></a>]"
   ],
   [
    34971,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 30.7.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 30.7.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XL\"><code>01XL</code></a>]"
   ],
   [
    37143,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    37415,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.36.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.36.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>]"
   ]
  ]
 },
 "sources/compatible_projective_tower_rr/index.html": {
  "sha256": "b90bfd4e634e667344441e24bd4a67eadd4e19328f96e4a6d398b24133520288",
  "sourcePath": "sources/compatible_projective_tower_rr.tex",
  "sourceSHA256": "b818ffb6b1d2722480f25257b9e991e19c6f9b3709a6b768fd48a46091391494",
  "patches": [
   [
    11832,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    15472,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ],
   [
    20826,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11TowerComposition\">StacksCP11TowerComposition</a>Lemma 20.28.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11TowerComposition\">StacksCP11TowerComposition</a> Lemma 20.28.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0D5T\"><code>0D5T</code></a>]"
   ]
  ]
 },
 "sources/cp14_bounded_model_differential_extension/index.html": {
  "sha256": "e4d350ad252e71ed2b3d87b1ff1b2c4a3749b7801397b427500bfe6d28534d22",
  "sourcePath": "sources/cp14_bounded_model_differential_extension.tex",
  "sourceSHA256": "6999414719381fa990a95de1e7b15c06ddb643a722ee10fa5abe764d9a98027c",
  "patches": [
   [
    9837,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 30.5.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 30.5.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02KH\"><code>02KH</code></a>]"
   ]
  ]
 },
 "sources/cp14_cofinal_flat_family_models/index.html": {
  "sha256": "e550d13cce7e50847a588181b861737fade0ac70ec0e04d66f457ad85d3eb26e",
  "sourcePath": "sources/cp14_cofinal_flat_family_models.tex",
  "sourceSHA256": "0330b0ffe2bb36bb334ef3664076c42d0f91df1329c271eae868ae5e4ca1c4dc",
  "patches": [
   [
    10380,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0539\"><code>0539</code></a>]"
   ],
   [
    11127,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Lemma 38.31.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Lemma 38.31.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/081R\"><code>081R</code></a>]"
   ],
   [
    14620,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Lemma 37.30.6, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Lemma 37.30.6, Tag <a href=\"https://stacks.math.columbia.edu/tag/0D4J\"><code>0D4J</code></a>]"
   ],
   [
    15180,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Lemma 29.29.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Lemma 29.29.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/02FZ\"><code>02FZ</code></a>]"
   ]
  ]
 },
 "sources/cp14_flat_lci_model_determinant_anomaly/index.html": {
  "sha256": "f8bf64881343b314dba3996a604f6d02f4a5d2f257223034357db1ee621ee274",
  "sourcePath": "sources/cp14_flat_lci_model_determinant_anomaly.tex",
  "sourceSHA256": "b9588d3dc9ce5c24eaa2b02afa83b7619de3c689695654be3a5cdca356811af3",
  "patches": [
   [
    10359,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    10837,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ]
  ]
 },
 "sources/cp14_flat_lci_model_dnc/index.html": {
  "sha256": "db253c2a65b287ed590a5b63d5d870aa701f95d31a11f51f37380c6cebf536cc",
  "sourcePath": "sources/cp14_flat_lci_model_dnc.tex",
  "sourceSHA256": "b21a17dbe5cad73a48f025dbe20dc18624528b9915ec9ccbd6b8279cd13898d9",
  "patches": [
   [
    9755,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/063M\"><code>063M</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/0CEP\"><code>0CEP</code></a>]"
   ],
   [
    10012,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/063R\"><code>063R</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/063U\"><code>063U</code></a>]"
   ],
   [
    12596,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Lemma 15.32.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Lemma 15.32.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BIQ\"><code>0BIQ</code></a>]"
   ],
   [
    13406,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Lemma 15.32.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Lemma 15.32.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BIQ\"><code>0BIQ</code></a>]"
   ],
   [
    15884,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Lemma 37.16.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Lemma 37.16.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/039E\"><code>039E</code></a>]"
   ],
   [
    16684,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Section 42.53, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Section 42.53, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FBG\"><code>0FBG</code></a>]"
   ],
   [
    20924,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/063W\"><code>063W</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/063U\"><code>063U</code></a>]"
   ],
   [
    24555,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ],
   [
    27118,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Proposition 36.37.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Proposition 36.37.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ]
  ]
 },
 "sources/cp14_flat_pairing_full_curvature/index.html": {
  "sha256": "19858e64cfbbcaa9b5736c728e1be7dfc937ae168eef6a6bcf24885addfb7df2",
  "sourcePath": "sources/cp14_flat_pairing_full_curvature.tex",
  "sourceSHA256": "e964588f0dc40a423e5b2808269fbc07f8d74cb082e414bc8ac0ebe5394041db",
  "patches": [
   [
    9192,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a>Lemma 37.22.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a> Lemma 37.22.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0C0X\"><code>0C0X</code></a>]"
   ],
   [
    9391,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a>Lemma 33.13.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a> Lemma 33.13.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/045P\"><code>045P</code></a>]"
   ],
   [
    9552,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a>Lemma 10.103.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a> Lemma 10.103.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BUS\"><code>0BUS</code></a>]"
   ],
   [
    10967,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a>Lemma 37.30.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a> Lemma 37.30.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0D4I\"><code>0D4I</code></a>]"
   ],
   [
    13279,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a>Lemma 33.20.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a> Lemma 33.20.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B2L\"><code>0B2L</code></a>]"
   ],
   [
    14115,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a>Lemma 33.47.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a> Lemma 33.47.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FD6\"><code>0FD6</code></a>]"
   ],
   [
    14479,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a>Lemma 37.32.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14RelativeBertini\">StacksCP14RelativeBertini</a> Lemma 37.32.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0G4F\"><code>0G4F</code></a>]"
   ],
   [
    16419,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11Incidence\">StacksCP11Incidence</a>Lemma 31.19.9(3), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11Incidence\">StacksCP11Incidence</a> Lemma 31.19.9(3), Tag <a href=\"https://stacks.math.columbia.edu/tag/062Y\"><code>062Y</code></a>]"
   ]
  ]
 },
 "sources/cp14_smooth_model_determinant_calibration/index.html": {
  "sha256": "48fb03eceb4fbc795f5231b0e168abaa36623b8551534a6903f9ff9c79ba8d4e",
  "sourcePath": "sources/cp14_smooth_model_determinant_calibration.tex",
  "sourceSHA256": "91b457fb6c69e254e36a96acf4a8b8949ec14086551d14c1c9547c2c4c153eea",
  "patches": [
   [
    7185,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12AdmissibleDNC\">StacksCP12AdmissibleDNC</a>Section 37.17, Lemmas 37.17.1 and 37.17.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12AdmissibleDNC\">StacksCP12AdmissibleDNC</a> Section 37.17, Lemmas 37.17.1 and 37.17.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FUT\"><code>0FUT</code></a>]"
   ],
   [
    17473,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ],
   [
    24656,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp15_actual_multideformation_endpoint_norms/index.html": {
  "sha256": "43a8608e7b019451208f3841075cf7a05172ea0a13129d3ae29f63e10820f940",
  "sourcePath": "sources/cp15_actual_multideformation_endpoint_norms.tex",
  "sourceSHA256": "e80987c7a18660ec463770204bf65b6fd3faccf1c5f68b7506bee1b6a6c873b2",
  "patches": [
   [
    11194,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    12953,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8F\"><code>0F8F</code></a>]"
   ],
   [
    32188,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/063R\"><code>063R</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/063U\"><code>063U</code></a>]"
   ],
   [
    32647,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp15_flat_composition_actual_determinant_norm/index.html": {
  "sha256": "6ba8a716ef217f11060fe26b5d4f0ebc9892eba2d8b332572d5f2bf4209fffaa",
  "sourcePath": "sources/cp15_flat_composition_actual_determinant_norm.tex",
  "sourceSHA256": "d923e8ea47c076bfb57cc9c56c99f52c58ba573d0bdb28fb86927185a13a5623",
  "patches": [
   [
    11504,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01UH\"><code>01UH</code></a>]"
   ],
   [
    12176,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02K0\"><code>02K0</code></a>]"
   ]
  ]
 },
 "sources/cp15_general_projective_composition/index.html": {
  "sha256": "985657411b65ab57977db69098f610e3d35219b2e8a226a6b60b3db2461a910b",
  "sourcePath": "sources/cp15_general_projective_composition.tex",
  "sourceSHA256": "7ea3037cd0d38c810e713808a95d7255d796fb5e720f0bd53c04178243c3c1ef",
  "patches": [
   [
    10892,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RegularImmersions\">StacksCP15RegularImmersions</a>Tags , , , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RegularImmersions\">StacksCP15RegularImmersions</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/067U\"><code>067U</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/067P\"><code>067P</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/067Q\"><code>067Q</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/063N\"><code>063N</code></a>]"
   ]
  ]
 },
 "sources/cp15_generic_DRR_determinant_calibration/index.html": {
  "sha256": "75f4492944abb19db6b89dd1942ea44d452455e4f546cc8f5556a7e7ef482124",
  "sourcePath": "sources/cp15_generic_DRR_determinant_calibration.tex",
  "sourceSHA256": "7881eb00533fa0f14f94625c34e7f65e209d1eaee3e978fe9faa0fa2589b8432",
  "patches": [
   [
    10054,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp15_generic_flat_DRR_ratio_extension/index.html": {
  "sha256": "0f10dd944e5314c0796cbfe89548863b9210ef1285267eb8895d1a16fa7c541c",
  "sourcePath": "sources/cp15_generic_flat_DRR_ratio_extension.tex",
  "sourceSHA256": "d44b0679bd999ade117c93c9f0e33fc37edb25cc3ec921a5a0752e2f0eff8f4d",
  "patches": [
   [
    13316,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp15_generic_relative_flat_double_DNC/index.html": {
  "sha256": "b8feaa6bf020ad271a8aa51d39cba8226f6037925d44a318cb4bc3c8a9221656",
  "sourcePath": "sources/cp15_generic_relative_flat_double_DNC.tex",
  "sourceSHA256": "c78b5da9ffccfecc37bc6ea9a8d85d464f2db6d893fec703a1cb69e2db50057a",
  "patches": [
   [
    10758,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0805\"><code>0805</code></a>]"
   ],
   [
    14781,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/01UI\"><code>01UI</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/01UH\"><code>01UH</code></a>]"
   ],
   [
    15229,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02K0\"><code>02K0</code></a>]"
   ],
   [
    19416,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12FixedEmbedding\">StacksCP12FixedEmbedding</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12FixedEmbedding\">StacksCP12FixedEmbedding</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/067U\"><code>067U</code></a>]"
   ],
   [
    19861,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag , Lemma 36.30.4]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>, Lemma 36.30.4]"
   ]
  ]
 },
 "sources/cp15_generic_smooth_slice_norm_calibration/index.html": {
  "sha256": "54fc951970604e0a527cb4a37c7d32379b40dfedb1a8b6122a9b275cf80b4474",
  "sourcePath": "sources/cp15_generic_smooth_slice_norm_calibration.tex",
  "sourceSHA256": "fee08af38377475bafbc8b4edc38287ab3620221b5c713e8c8d7a6606291b203",
  "patches": [
   [
    14870,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/063R\"><code>063R</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/063U\"><code>063U</code></a>]"
   ],
   [
    16720,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp15_integral_roofs_and_obstructions/index.html": {
  "sha256": "42cb462005314f6b75c01b118b11daca5b32bc2d0bcbb816814aa50bda104b87",
  "sourcePath": "sources/cp15_integral_roofs_and_obstructions.tex",
  "sourceSHA256": "ac0d111d7d97d019ec13bd4af5e1d556b1e5bad1543d19613d8b5a7ef468085c",
  "patches": [
   [
    8890,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Lemma 36.22.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Lemma 36.22.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    9460,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Lemma 30.5.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Lemma 30.5.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02KH\"><code>02KH</code></a>]"
   ],
   [
    9971,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Lemma 36.37.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Lemma 36.37.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8G\"><code>0F8G</code></a>]"
   ],
   [
    10818,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Lemma 36.37.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Lemma 36.37.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8H\"><code>0F8H</code></a>]"
   ],
   [
    19843,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Tags , , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F8G\"><code>0F8G</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8H\"><code>0F8H</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ],
   [
    20107,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Lemma 36.36.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Lemma 36.36.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F88\"><code>0F88</code></a>]"
   ],
   [
    27038,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp15_model_determinant_parameter_rigidity/index.html": {
  "sha256": "791fe1f98b979d994bec0d59e68d7bc4cd0ebdc8d954fab07c848a595618d0e6",
  "sourcePath": "sources/cp15_model_determinant_parameter_rigidity.tex",
  "sourceSHA256": "9f1bc6b6e8e8217d4ce310d29201385bacebbf4f596e2e41053ad0385864f7c8",
  "patches": [
   [
    8631,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    17202,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    35589,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    35770,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8F\"><code>0F8F</code></a>]"
   ]
  ]
 },
 "sources/cp15_product_norm_and_augmented_calibration/index.html": {
  "sha256": "2eb3a03880745c937ccb662bb02e21aa4d60e39e7f1fde858f54734c50802904",
  "sourcePath": "sources/cp15_product_norm_and_augmented_calibration.tex",
  "sourceSHA256": "c2251a7d0f81854a503b3045f9475b102992cb6a098c1748602fafc5cb93bc0a",
  "patches": [
   [
    18276,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp15_projective_parameter_line_descent/index.html": {
  "sha256": "7f26cdeb7e297c4ad8715416548ce431b0942b2127c0760412713015bf29e05a",
  "sourcePath": "sources/cp15_projective_parameter_line_descent.tex",
  "sourceSHA256": "d8b71426cbad4f3888cdd5d633f7c557c83aadc27aa7b5fef89abd37fa606b91",
  "patches": [
   [
    10825,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    11308,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ParameterDescent\">StacksCP15ParameterDescent</a>Lemma 30.8.4, Tag , with d=0]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ParameterDescent\">StacksCP15ParameterDescent</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>, with d=0]"
   ],
   [
    12872,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ParameterDescent\">StacksCP15ParameterDescent</a>Lemma 31.29.5, Tag , the field case]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ParameterDescent\">StacksCP15ParameterDescent</a> Lemma 31.29.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BXJ\"><code>0BXJ</code></a>, the field case]"
   ],
   [
    13184,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ParameterDescent\">StacksCP15ParameterDescent</a>Lemma 30.8.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ParameterDescent\">StacksCP15ParameterDescent</a> Lemma 30.8.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XT\"><code>01XT</code></a>]"
   ],
   [
    23923,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ParameterDescent\">StacksCP15ParameterDescent</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ParameterDescent\">StacksCP15ParameterDescent</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0539\"><code>0539</code></a>]"
   ]
  ]
 },
 "sources/cp15_punctured_determinant_Euler_orders/index.html": {
  "sha256": "188681fc9a06ba42b0fe34a9ba6882900998361573b93072d0dd833ec9170620",
  "sourcePath": "sources/cp15_punctured_determinant_Euler_orders.tex",
  "sourceSHA256": "a5d0a8958a7d32775fd5b265d9479daf71471ba33bd9ef92351d24a4d7c11ff3",
  "patches": [
   [
    8205,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a>Lemma 10.119.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a> Lemma 10.119.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/00PD\"><code>00PD</code></a>]"
   ],
   [
    9887,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a>Lemma 15.123.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a> Lemma 15.123.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>]"
   ],
   [
    10441,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a>Lemma 36.3.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a> Lemma 36.3.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/06Z0\"><code>06Z0</code></a>]"
   ]
  ]
 },
 "sources/cp15_punctured_determinant_boundary_extension/index.html": {
  "sha256": "fb28995d845cb9d36333289ea8c56b1765a1e6dd8a66bd7b67159f58341d9848",
  "sourcePath": "sources/cp15_punctured_determinant_boundary_extension.tex",
  "sourceSHA256": "61a63612968f85e8c2a17c13af22d24a6463f8b24b1fd81962c7006b4c5bcee5",
  "patches": [
   [
    10395,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryLines\">StacksCP15BoundaryLines</a>Tag , Lemma 15.123.2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryLines\">StacksCP15BoundaryLines</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>, Lemma 15.123.2]"
   ],
   [
    11554,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryLines\">StacksCP15BoundaryLines</a>Tag , proof of Lemma 31.28.6]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryLines\">StacksCP15BoundaryLines</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BE8\"><code>0BE8</code></a>, proof of Lemma 31.28.6]"
   ],
   [
    21737,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag , Lemma 36.30.4]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>, Lemma 36.30.4]"
   ]
  ]
 },
 "sources/cp15_rational_DRR_integral_realization/index.html": {
  "sha256": "4bc395a97bfee5a313d44872688b93ba149c4c655d33ada76cd0d6ba59061ebe",
  "sourcePath": "sources/cp15_rational_DRR_integral_realization.tex",
  "sourceSHA256": "7d6f4d8f054fa2728956d4a19dc07d0b58efc63b3e2295fd3bcd22fc66ebdf0c",
  "patches": [
   [
    19938,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag , Lemma 36.30.4]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>, Lemma 36.30.4]"
   ]
  ]
 },
 "sources/cp15_relative_regular_model_double_dnc/index.html": {
  "sha256": "75c9e26bb20b8ed801f277333f5726a9efa5c336483cb48f7534056027111d8d",
  "sourcePath": "sources/cp15_relative_regular_model_double_dnc.tex",
  "sourceSHA256": "1ad764921c9cd26f6200ad43add0b38e2336e03e5e60b8e9322afde42ffd9d7f",
  "patches": [
   [
    7616,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/063R\"><code>063R</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/063U\"><code>063U</code></a>]"
   ],
   [
    8585,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Lemma 10.128.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Lemma 10.128.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/07DY\"><code>07DY</code></a>]"
   ],
   [
    8919,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Theorem 37.16.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Theorem 37.16.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/039C\"><code>039C</code></a>]"
   ],
   [
    10530,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Lemma 37.62.10, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Lemma 37.62.10, Tag <a href=\"https://stacks.math.columbia.edu/tag/069M\"><code>069M</code></a>]"
   ],
   [
    10802,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/069K\"><code>069K</code></a>]"
   ],
   [
    11460,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02K1\"><code>02K1</code></a>]"
   ],
   [
    13345,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/069L\"><code>069L</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/069J\"><code>069J</code></a>]"
   ],
   [
    23620,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0805\"><code>0805</code></a>]"
   ],
   [
    28231,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/01UI\"><code>01UI</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/01UH\"><code>01UH</code></a>]"
   ],
   [
    29266,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02K0\"><code>02K0</code></a>]"
   ],
   [
    29997,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02NS\"><code>02NS</code></a>]"
   ],
   [
    31454,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/069G\"><code>069G</code></a>]"
   ],
   [
    44845,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ModelDNC\">StacksCP15ModelDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ModelDNC\">StacksCP15ModelDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>]"
   ],
   [
    45129,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8E\"><code>0F8E</code></a>]"
   ],
   [
    47534,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp15_smooth_model_double_dnc/index.html": {
  "sha256": "6bdc67ac223ee966dee5fbf01639b47d3385019f469e9378cee0ec628c32af25",
  "sourcePath": "sources/cp15_smooth_model_double_dnc.tex",
  "sourceSHA256": "5e2674e92edcfd8521667dd901db7c1e0ec60e96a9e62416c10f1b08274cf604",
  "patches": [
   [
    14202,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ModelDNC\">StacksCP15ModelDNC</a>Lemma 37.17.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ModelDNC\">StacksCP15ModelDNC</a> Lemma 37.17.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FUE\"><code>0FUE</code></a>]"
   ],
   [
    17117,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ModelDNC\">StacksCP15ModelDNC</a>Lemma 37.17.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ModelDNC\">StacksCP15ModelDNC</a> Lemma 37.17.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FUT\"><code>0FUT</code></a>]"
   ],
   [
    32861,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ModelDNC\">StacksCP15ModelDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15ModelDNC\">StacksCP15ModelDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>]"
   ],
   [
    33101,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Lemma 36.37.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Lemma 36.37.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8E\"><code>0F8E</code></a>]"
   ],
   [
    39174,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp15_source_virtual_correction_coherence/index.html": {
  "sha256": "8c1c112809ab0f47326e19d7b0bcd730782a79606470d992505d7d28e61d6a27",
  "sourcePath": "sources/cp15_source_virtual_correction_coherence.tex",
  "sourceSHA256": "be3f5275528bb6aa0cf5f62d9d794f091aeaf436973a10ab5ae52386e40739ee",
  "patches": [
   [
    12334,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RegularImmersions\">StacksCP15RegularImmersions</a>Tags , , , , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RegularImmersions\">StacksCP15RegularImmersions</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/067U\"><code>067U</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/067R\"><code>067R</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/067P\"><code>067P</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/067Q\"><code>067Q</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/063N\"><code>063N</code></a>]"
   ],
   [
    28772,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RegularImmersions\">StacksCP15RegularImmersions</a>Tags , , , , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RegularImmersions\">StacksCP15RegularImmersions</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/067U\"><code>067U</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/067R\"><code>067R</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/067P\"><code>067P</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/067Q\"><code>067Q</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/063N\"><code>063N</code></a>]"
   ]
  ]
 },
 "sources/cp15_vertical_perfect_cone_norms/index.html": {
  "sha256": "a2da41eeec0667ce3d343b310c446a9a559553576f6da8668c7cba9bf838f0c0",
  "sourcePath": "sources/cp15_vertical_perfect_cone_norms.tex",
  "sourceSHA256": "9101d9fad875467d0becddb835e27acaad001e2f2991e557b38c1da045c5520d",
  "patches": [
   [
    5848,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15IntegralRoofs\">StacksCP15IntegralRoofs</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp15_virtual_presentation_relative_class/index.html": {
  "sha256": "0c4870cd0ee4ec94ab7969ee9b3ba31286ec817b013964f85e1d32548ce59957",
  "sourcePath": "sources/cp15_virtual_presentation_relative_class.tex",
  "sourceSHA256": "597157385e3e0c807e3b28dcbc7c1f1aec89a318fb59e43e471fff0ac4e4e3ac",
  "patches": [
   [
    8329,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12FixedEmbedding\">StacksCP12FixedEmbedding</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12FixedEmbedding\">StacksCP12FixedEmbedding</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/067U\"><code>067U</code></a>]"
   ],
   [
    8956,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a>Lemmas 37.61.4, 37.61.5, 37.61.7 and 37.61.13, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a> Lemmas 37.61.4, 37.61.5, 37.61.7 and 37.61.13, Tags <a href=\"https://stacks.math.columbia.edu/tag/0685\"><code>0685</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0B6G\"><code>0B6G</code></a>]"
   ],
   [
    9335,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8F\"><code>0F8F</code></a>]"
   ]
  ]
 },
 "sources/cp16_analytic_parameter_smooth_slices/index.html": {
  "sha256": "9ed2844eedf15c54d23a59dbc1f78cf75e90dba66ddd72176d225c23908833ab",
  "sourcePath": "sources/cp16_analytic_parameter_smooth_slices.tex",
  "sourceSHA256": "e61619dcd6864aebdef6f461810ef3e7f99230ca47da858b567498d4775e0a81",
  "patches": [
   [
    18732,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp16_birational_actual_norm_continuity/index.html": {
  "sha256": "58f06c40e6d652ed6acc64998c9d5fced67446ee00f09458e6ea81d12a7ee024",
  "sourcePath": "sources/cp16_birational_actual_norm_continuity.tex",
  "sourceSHA256": "0ada9cfc2918398f2b44840a4a3619489b82134e010ba8a45b3d07979f888ba4",
  "patches": [
   [
    12884,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a>Lemma 37.44.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a> Lemma 37.44.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/02LS\"><code>02LS</code></a>]"
   ],
   [
    13130,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a>Lemma 29.55.8, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a> Lemma 29.55.8, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AB1\"><code>0AB1</code></a>]"
   ],
   [
    13557,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a>Lemma 37.30.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a> Lemma 37.30.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0D4I\"><code>0D4I</code></a>]"
   ]
  ]
 },
 "sources/cp16_closed_immersion_degree_one_continuity/index.html": {
  "sha256": "6e57e30daf1ebeb973d394ce0a9492f1988fcc96462b8a552a80891fc8d2c033",
  "sourcePath": "sources/cp16_closed_immersion_degree_one_continuity.tex",
  "sourceSHA256": "55b5c742022692dbd71ca5b7dfa79173056b84a9b668107328a40e4a4623c6b9",
  "patches": [
   [
    25069,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a>Tag , Lemma 15.123.2, with its proof]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>, Lemma 15.123.2, with its proof]"
   ]
  ]
 },
 "sources/cp16_continuous_degree_one_Todd_determinant/index.html": {
  "sha256": "93d6677c01dd0e7cabaf9c1c5d2e1e44f224a36beabd1c58b16103743b84da15",
  "sourcePath": "sources/cp16_continuous_degree_one_Todd_determinant.tex",
  "sourceSHA256": "760d72f00f3144eb8c998b304497f3969fb1a5055d73e9e0ae813a42ead3898a",
  "patches": [
   [
    9133,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16DegreeOneDeterminants\">StacksCP16DegreeOneDeterminants</a>Lemma 33.9.3(8), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16DegreeOneDeterminants\">StacksCP16DegreeOneDeterminants</a> Lemma 33.9.3(8), Tag <a href=\"https://stacks.math.columbia.edu/tag/0BUG\"><code>0BUG</code></a>]"
   ],
   [
    10022,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16DegreeOneDeterminants\">StacksCP16DegreeOneDeterminants</a>Lemma 15.120.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16DegreeOneDeterminants\">StacksCP16DegreeOneDeterminants</a> Lemma 15.120.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FJB\"><code>0FJB</code></a>]"
   ]
  ]
 },
 "sources/cp16_flat_canonical_norm_base_change/index.html": {
  "sha256": "73dd8d2507635501e80a9a622038fd1a886219f04b790b747a971dd772e6ec9e",
  "sourcePath": "sources/cp16_flat_canonical_norm_base_change.tex",
  "sourceSHA256": "35cc4df84dae4cd22547191127eff80478f29c43825c288ef14817d3aa02183e",
  "patches": [
   [
    10280,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/063R\"><code>063R</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/063U\"><code>063U</code></a>]"
   ],
   [
    12904,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp16_generically_finite_continuity/index.html": {
  "sha256": "54fe9b0aa16dc9d62a6fc49bfb575d765bc814fbb785608c2f702e05f9758f33",
  "sourcePath": "sources/cp16_generically_finite_continuity.tex",
  "sourceSHA256": "bd789c6733483f04a0dccca9cd14ad94b4c74bf3aeb5262e0a651631affc6815",
  "patches": [
   [
    19171,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a>Lemma 37.30.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a> Lemma 37.30.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0D4I\"><code>0D4I</code></a>]"
   ],
   [
    20131,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a>Lemma 37.44.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a> Lemma 37.44.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/02LS\"><code>02LS</code></a>]"
   ],
   [
    20731,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16FiniteTrace\">StacksCP16FiniteTrace</a>Lemma 10.116.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16FiniteTrace\">StacksCP16FiniteTrace</a> Lemma 10.116.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/00P1\"><code>00P1</code></a>]"
   ],
   [
    21436,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16FiniteTrace\">StacksCP16FiniteTrace</a>Lemma 10.128.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16FiniteTrace\">StacksCP16FiniteTrace</a> Lemma 10.128.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/00R4\"><code>00R4</code></a>]"
   ]
  ]
 },
 "sources/cp16_singular_family_norms/index.html": {
  "sha256": "c14416323d8c562409c7c17705d2afc3a6d0909d6740040f582f85ec5363ccbe",
  "sourcePath": "sources/cp16_singular_family_norms.tex",
  "sourceSHA256": "e70258423fb5f8d8ce20157ce611599ae5e9cb9f72fafc54304588ab9c13295b",
  "patches": [
   [
    9180,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    9740,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEM\"><code>0BEM</code></a>]"
   ],
   [
    10101,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8E\"><code>0F8E</code></a>]"
   ],
   [
    10519,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0DJ5\"><code>0DJ5</code></a>]"
   ],
   [
    11503,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Definition 33.45.3, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Definition 33.45.3, Tags <a href=\"https://stacks.math.columbia.edu/tag/0BEP\"><code>0BEP</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0BES\"><code>0BES</code></a>]"
   ],
   [
    12767,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEV\"><code>0BEV</code></a>]"
   ],
   [
    16520,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEV\"><code>0BEV</code></a>]"
   ],
   [
    36821,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    37255,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/063R\"><code>063R</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/063U\"><code>063U</code></a>]"
   ]
  ]
 },
 "sources/cp17_local_secondary_calculus/index.html": {
  "sha256": "c6be7e7f339929e983f679d6005778e023535675934bd72084dd7f836c597669",
  "sourcePath": "sources/cp17_local_secondary_calculus.tex",
  "sourceSHA256": "5125f7287e9061889ec880ee747a3b52fdc045a2be1ec8ee040028a53f334564",
  "patches": [
   [
    9564,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a>Proposition 28.27.13, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a> Proposition 28.27.13, Tag <a href=\"https://stacks.math.columbia.edu/tag/01Q3\"><code>01Q3</code></a>]"
   ],
   [
    9734,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a>Lemma 28.18.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a> Lemma 28.18.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/01PW\"><code>01PW</code></a>]"
   ]
  ]
 },
 "sources/cp17_nondominant_determinant_localization/index.html": {
  "sha256": "51c512d9cd96a97e5ed2af33a7e3fdc446992e1ae387ee3f0b03d4ef03d1e8eb",
  "sourcePath": "sources/cp17_nondominant_determinant_localization.tex",
  "sourceSHA256": "63920f904187ede14b01338612370221d7a1cdbc0c78877f5378a6a2e93d0983",
  "patches": [
   [
    20073,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a>Lemma 10.119.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a> Lemma 10.119.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/00PD\"><code>00PD</code></a>]"
   ],
   [
    23974,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 30.5.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 30.5.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02KH\"><code>02KH</code></a>]"
   ],
   [
    29210,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a>Lemma 15.123.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryEuler\">StacksCP15BoundaryEuler</a> Lemma 15.123.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>]"
   ],
   [
    36566,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02O1\"><code>02O1</code></a>]"
   ],
   [
    36724,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01Q3\"><code>01Q3</code></a>]"
   ]
  ]
 },
 "sources/cp17_open_projective_comparison/index.html": {
  "sha256": "b63054ef08a954c8947b74977273649453b4fc6a63d967ed58a14538fdb362f8",
  "sourcePath": "sources/cp17_open_projective_comparison.tex",
  "sourceSHA256": "34d8692b0bd8383ccc8c93fcbf1cf7656e6f098eac448b6cd0a3f5e04baa888e",
  "patches": [
   [
    8924,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a>Lemma 36.22.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a> Lemma 36.22.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    25354,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a>Lemma 36.36.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a> Lemma 36.36.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>]"
   ],
   [
    25712,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a>Proposition 36.37.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a> Proposition 36.37.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ],
   [
    28578,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    34095,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a>Lemmas 36.22.1 and 36.22.5, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP17OpenLocalization\">StacksCP17OpenLocalization</a> Lemmas 36.22.1 and 36.22.5, Tags <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ]
  ]
 },
 "sources/cp18_birational_jacobian_boundary/index.html": {
  "sha256": "cedfffc8771d74a827f36ba21280aa70d3fadfc191d90e5bd8174f1706de32bb",
  "sourcePath": "sources/cp18_birational_jacobian_boundary.tex",
  "sourceSHA256": "d07d358dcc03b55205b2087ce78dcd1737d87c588a72ca5ae7f110fd04040b51",
  "patches": [
   [
    6707,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02LS\"><code>02LS</code></a>]"
   ],
   [
    8204,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18BirationalJacobian\">StacksCP18BirationalJacobian</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18BirationalJacobian\">StacksCP18BirationalJacobian</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02GF\"><code>02GF</code></a>]"
   ],
   [
    8391,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18BirationalJacobian\">StacksCP18BirationalJacobian</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18BirationalJacobian\">StacksCP18BirationalJacobian</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02V5\"><code>02V5</code></a>]"
   ],
   [
    8719,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16BirationalContinuity\">StacksCP16BirationalContinuity</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AB1\"><code>0AB1</code></a>]"
   ]
  ]
 },
 "sources/cp18_filtered_excess_determinant/index.html": {
  "sha256": "d6372a1fc2b574a8d7c932384d4bb2caea32a9f37aca419713d4a1d5246821b2",
  "sourcePath": "sources/cp18_filtered_excess_determinant.tex",
  "sourceSHA256": "1be9f7f67bc92e1911b10014415bbc64f5dee8fe70410e64bd86de6f339234ea",
  "patches": [
   [
    8756,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDC\"><code>0FDC</code></a>]"
   ],
   [
    9105,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08E2\"><code>08E2</code></a>]"
   ],
   [
    9996,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    11036,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ],
   [
    11608,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08HY\"><code>08HY</code></a>]"
   ],
   [
    18331,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FilteredExcess\">StacksCP18FilteredExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ]
  ]
 },
 "sources/cp18_flat_locus_reflection/index.html": {
  "sha256": "3f8db0ff664761266fdc9a27fcbce7e8507e3fdd2a180b377c4ae45afbf98064",
  "sourcePath": "sources/cp18_flat_locus_reflection.tex",
  "sourceSHA256": "c9e1994a66973929019a6eed7f65dccadf7c3a8593cff3d55e04fc4033da8779",
  "patches": [
   [
    6196,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FlatReflection\">StacksCP18FlatReflection</a>Tag , Lemma 33.20.3(3),(10)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FlatReflection\">StacksCP18FlatReflection</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0A21\"><code>0A21</code></a>, Lemma 33.20.3(3),(10)]"
   ],
   [
    7165,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FlatReflection\">StacksCP18FlatReflection</a>Tag , Lemma 10.112.7]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FlatReflection\">StacksCP18FlatReflection</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00ON\"><code>00ON</code></a>, Lemma 10.112.7]"
   ],
   [
    7828,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FlatReflection\">StacksCP18FlatReflection</a>Tag , Lemma 10.128.1]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FlatReflection\">StacksCP18FlatReflection</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00R4\"><code>00R4</code></a>, Lemma 10.128.1]"
   ],
   [
    10754,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FlatReflection\">StacksCP18FlatReflection</a>Tag , Lemma 29.29.3(1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FlatReflection\">StacksCP18FlatReflection</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02FY\"><code>02FY</code></a>, Lemma 29.29.3(1)]"
   ]
  ]
 },
 "sources/cp18_hartogs_characteristic_target/index.html": {
  "sha256": "43fa5b66ecf0102d55457ca47b4535a8ee6a3a5ff0c3ed04e61957bef1b3bce8",
  "sourcePath": "sources/cp18_hartogs_characteristic_target.tex",
  "sourceSHA256": "9ae5777961fb036437a97017fcc27b0663eec5334b9876ca05a23f680c790103",
  "patches": [
   [
    6588,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0399\"><code>0399</code></a>]"
   ],
   [
    7103,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00PD\"><code>00PD</code></a>]"
   ],
   [
    7926,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0539\"><code>0539</code></a>]"
   ],
   [
    9575,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/067U\"><code>067U</code></a>]"
   ],
   [
    10121,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a>Tag , proof of Lemma 37.62.8]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/069K\"><code>069K</code></a>, proof of Lemma 37.62.8]"
   ],
   [
    10379,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00SB\"><code>00SB</code></a>]"
   ],
   [
    10678,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02NM\"><code>02NM</code></a>]"
   ],
   [
    13670,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>]"
   ]
  ]
 },
 "sources/cp18_nondominant_tor_base_change/index.html": {
  "sha256": "5b72da5ff667a3c2388af7c197d305cf88f58f34cdc26b61e18e29289b751239",
  "sourcePath": "sources/cp18_nondominant_tor_base_change.tex",
  "sourceSHA256": "83f493174028eb43ea181583d5144d52e782a2d6d55d67286137ea2c830f2cab",
  "patches": [
   [
    10121,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FlatReflection\">StacksCP18FlatReflection</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18FlatReflection\">StacksCP18FlatReflection</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02FY\"><code>02FY</code></a>(1)]"
   ],
   [
    16747,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    23334,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08HY\"><code>08HY</code></a>]"
   ]
  ]
 },
 "sources/cp18_open_flat_calibration/index.html": {
  "sha256": "77d89e76e0a4ad11d9c8e5bfc18d35a5add147b15cc5fee1320bf5060059538f",
  "sourcePath": "sources/cp18_open_flat_calibration.tex",
  "sourceSHA256": "60d23884f533684ba2fe31d627ddd496efad3e2618b1876db02aece3d257b6b5",
  "patches": [
   [
    8810,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/081R\"><code>081R</code></a>]"
   ],
   [
    10609,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0D4J\"><code>0D4J</code></a>]"
   ],
   [
    11160,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP14ModelsAndFlatFamilies\">StacksCP14ModelsAndFlatFamilies</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02FZ\"><code>02FZ</code></a>]"
   ]
  ]
 },
 "sources/cp18_smooth_base_change_current_rr/index.html": {
  "sha256": "6bcb71dfb25da1667c8d9dd626ace34d824a8cfabc651b366b8478a7664e8bc1",
  "sourcePath": "sources/cp18_smooth_base_change_current_rr.tex",
  "sourceSHA256": "ac16108343ed04fe8f38acc2e9f16a098f6e296c2c6e80730002408cefab6c72",
  "patches": [
   [
    8741,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02R8\"><code>02R8</code></a>]"
   ],
   [
    22108,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    34051,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08HY\"><code>08HY</code></a>]"
   ]
  ]
 },
 "sources/cp18_support_divisor_current_rr/index.html": {
  "sha256": "73bf52a734a4e69783005d0e2a05396cf1d6e0966d6c4049911b8115dc4ef2ca",
  "sourcePath": "sources/cp18_support_divisor_current_rr.tex",
  "sourceSHA256": "e7e52196cf31c457757768668830464ddf1da6a73c4942ee6b86b41e7fd97e9c",
  "patches": [
   [
    11190,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18HartogsTargets\">StacksCP18HartogsTargets</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>]"
   ]
  ]
 },
 "sources/cp18_tor_geometry_and_canonical_excess/index.html": {
  "sha256": "f5f05621657849dadf183feb1913536955d54b26147d3324c9de12413a2d027c",
  "sourcePath": "sources/cp18_tor_geometry_and_canonical_excess.tex",
  "sourceSHA256": "51b0a85440da06cd61011a84b03dedb30bdf3d73945f34c1fe931ad4fc18935c",
  "patches": [
   [
    8861,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/067U\"><code>067U</code></a>]"
   ],
   [
    9483,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/06AA\"><code>06AA</code></a>]"
   ],
   [
    10993,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/06AA\"><code>06AA</code></a>]"
   ],
   [
    18303,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/09CC\"><code>09CC</code></a>]"
   ],
   [
    19359,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a>Tag , Definitions 17.24.1–2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/062J\"><code>062J</code></a>, Definitions 17.24.1–2]"
   ],
   [
    28245,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/06AA\"><code>06AA</code></a>]"
   ],
   [
    29249,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08R5\"><code>08R5</code></a>]"
   ],
   [
    29431,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08QX\"><code>08QX</code></a>]"
   ],
   [
    30324,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a>Tag , opening construction]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18CanonicalExcess\">StacksCP18CanonicalExcess</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08QL\"><code>08QL</code></a>, opening construction]"
   ]
  ]
 },
 "sources/cp18_tor_independent_projective_base_change/index.html": {
  "sha256": "021c85917ed249b985c3fba482b728e7fa8e5fbe1d6aa56e5c3a231244267414",
  "sourcePath": "sources/cp18_tor_independent_projective_base_change.tex",
  "sourceSHA256": "27c527f887377cd1b9c5e74710aa0c4d7f3a289ce502107594f32036abd7a93e",
  "patches": [
   [
    12001,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18TorIndependentBaseChange\">StacksCP18TorIndependentBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18TorIndependentBaseChange\">StacksCP18TorIndependentBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/09CC\"><code>09CC</code></a>]"
   ],
   [
    20339,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    40114,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08HY\"><code>08HY</code></a>]"
   ],
   [
    40653,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ]
  ]
 },
 "sources/cp19_ambient_normed_excess/index.html": {
  "sha256": "e21077ea9fdfff391bef818ac0967366e1f79b9c41b0eb813b57e8b9acf82216",
  "sourcePath": "sources/cp19_ambient_normed_excess.tex",
  "sourceSHA256": "2032263f1d98f7339b1b0affbd219812a46851f5106e3090665863d064b1cb35",
  "patches": [
   [
    11177,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8F\"><code>0F8F</code></a>]"
   ]
  ]
 },
 "sources/cp19_excess_ample_asymptotics/index.html": {
  "sha256": "04e304d913e2fa7fb34fd2a079818656020cac8e2e3935bf57670239fd4afd39",
  "sourcePath": "sources/cp19_excess_ample_asymptotics.tex",
  "sourceSHA256": "4064307fac67411527537beef2ec2c82f66e50461eae5a2c67f8d3f871a68f43",
  "patches": [
   [
    8197,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0A21\"><code>0A21</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0B2L\"><code>0B2L</code></a>]"
   ],
   [
    9274,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag , Lemma 30.5.2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02KE\"><code>02KE</code></a>, Lemma 30.5.2]"
   ],
   [
    10065,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEM\"><code>0BEM</code></a>]"
   ],
   [
    10256,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BJ8\"><code>0BJ8</code></a>]"
   ],
   [
    15472,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag , proof of (2)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B2L\"><code>0B2L</code></a>, proof of (2)]"
   ],
   [
    15682,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0D4I\"><code>0D4I</code></a>]"
   ],
   [
    18255,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag , (2), (3)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0A21\"><code>0A21</code></a>, (2), (3)]"
   ],
   [
    18633,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00KW\"><code>00KW</code></a>]"
   ],
   [
    19018,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02JN\"><code>02JN</code></a>]"
   ],
   [
    19322,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/062F\"><code>062F</code></a>]"
   ],
   [
    23631,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag , with relative dimension one]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XW\"><code>01XW</code></a>, with relative dimension one]"
   ],
   [
    24523,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ],
   [
    24933,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08E2\"><code>08E2</code></a>]"
   ],
   [
    25159,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDC\"><code>0FDC</code></a>]"
   ],
   [
    27882,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08E2\"><code>08E2</code></a>]"
   ],
   [
    29588,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEM\"><code>0BEM</code></a>]"
   ],
   [
    29962,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEN\"><code>0BEN</code></a>]"
   ],
   [
    30468,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BJ8\"><code>0BJ8</code></a>]"
   ]
  ]
 },
 "sources/cp19_excess_duality_obstruction/index.html": {
  "sha256": "85b31d4d13e9940c6754f310a1e18b32290a5bc5448354a539d3244424945d9b",
  "sourcePath": "sources/cp19_excess_duality_obstruction.tex",
  "sourceSHA256": "0d4746c2d0722410a2516c8602abfab0caa6083e038770281c7e98a80e577190",
  "patches": [
   [
    8308,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a>Section 48.3, Lemma 48.3.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a> Section 48.3, Lemma 48.3.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A9D\"><code>0A9D</code></a>]"
   ],
   [
    8859,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BRT\"><code>0BRT</code></a>]"
   ],
   [
    9289,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/067U\"><code>067U</code></a>]"
   ],
   [
    9631,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/06AA\"><code>06AA</code></a>]"
   ],
   [
    10326,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BR0\"><code>0BR0</code></a>]"
   ],
   [
    11096,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ],
   [
    12914,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08E2\"><code>08E2</code></a>]"
   ],
   [
    13190,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDC\"><code>0FDC</code></a>]"
   ],
   [
    13376,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a>Tag , case (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessDuality\">StacksCP19ExcessDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0GEV\"><code>0GEV</code></a>, case (1)]"
   ]
  ]
 },
 "sources/cp19_excess_incidence_hierarchy/index.html": {
  "sha256": "5c2080fd50596f26b72d71e6f276218f341d03341dfbe38b0faad3be12917adc",
  "sourcePath": "sources/cp19_excess_incidence_hierarchy.tex",
  "sourceSHA256": "988eea67b8afa6c9576f225af28fcc7220ebb6ca6d2521dc676d86d89cae5665",
  "patches": [
   [
    10059,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0A21\"><code>0A21</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0B2L\"><code>0B2L</code></a>]"
   ],
   [
    10324,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0D4I\"><code>0D4I</code></a>]"
   ],
   [
    15130,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0A21\"><code>0A21</code></a>]"
   ],
   [
    15401,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00KW\"><code>00KW</code></a>]"
   ],
   [
    15796,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00NQ\"><code>00NQ</code></a>]"
   ],
   [
    15937,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02JN\"><code>02JN</code></a>]"
   ],
   [
    21399,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/062F\"><code>062F</code></a>]"
   ],
   [
    21753,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XW\"><code>01XW</code></a>]"
   ],
   [
    22729,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ],
   [
    23582,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08E2\"><code>08E2</code></a>]"
   ],
   [
    23948,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02KE\"><code>02KE</code></a>]"
   ],
   [
    25067,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEM\"><code>0BEM</code></a>]"
   ],
   [
    25537,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEN\"><code>0BEN</code></a>]"
   ],
   [
    25954,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BJ8\"><code>0BJ8</code></a>]"
   ],
   [
    26119,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02O1\"><code>02O1</code></a>]"
   ],
   [
    27374,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0BEP\"><code>0BEP</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0BFI\"><code>0BFI</code></a>]"
   ],
   [
    28475,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0FA9\"><code>0FA9</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/02UD\"><code>02UD</code></a>]"
   ],
   [
    29505,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/02TW\"><code>02TW</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/02U9\"><code>02U9</code></a>]"
   ],
   [
    31439,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02KE\"><code>02KE</code></a>]"
   ]
  ]
 },
 "sources/cp19_excess_intersection_coefficients/index.html": {
  "sha256": "dea648f1550267e1619e7550dcc4d9cd0ef609d039e827a591a8ed081a12a149",
  "sourcePath": "sources/cp19_excess_intersection_coefficients.tex",
  "sourceSHA256": "ccc72aaa79971b04af383765aeac75d43f9bfc113c66da6d82662901d45bcf2c",
  "patches": [
   [
    8870,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEM\"><code>0BEM</code></a>]"
   ],
   [
    9149,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEP\"><code>0BEP</code></a>]"
   ],
   [
    9737,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BFI\"><code>0BFI</code></a>]"
   ],
   [
    10666,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FA9\"><code>0FA9</code></a>]"
   ],
   [
    11525,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02UD\"><code>02UD</code></a>]"
   ],
   [
    12625,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02U9\"><code>02U9</code></a>]"
   ],
   [
    13107,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag , rank two]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02TW\"><code>02TW</code></a>, rank two]"
   ],
   [
    14006,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AZ1\"><code>0AZ1</code></a>]"
   ],
   [
    18397,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag , proof of (2)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B2L\"><code>0B2L</code></a>, proof of (2)]"
   ],
   [
    18694,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0D4I\"><code>0D4I</code></a>]"
   ],
   [
    20173,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag , (2), (3)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0A21\"><code>0A21</code></a>, (2), (3)]"
   ],
   [
    20528,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00KW\"><code>00KW</code></a>]"
   ],
   [
    21043,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00NQ\"><code>00NQ</code></a>]"
   ],
   [
    21218,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02JN\"><code>02JN</code></a>]"
   ],
   [
    21933,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0478\"><code>0478</code></a>]"
   ],
   [
    23203,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag , (6), (10)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0A21\"><code>0A21</code></a>, (6), (10)]"
   ],
   [
    23514,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/062F\"><code>062F</code></a>]"
   ],
   [
    28426,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0BEP\"><code>0BEP</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0BFI\"><code>0BFI</code></a>]"
   ],
   [
    28971,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FA9\"><code>0FA9</code></a>]"
   ],
   [
    29258,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02U9\"><code>02U9</code></a>]"
   ]
  ]
 },
 "sources/cp19_excess_norm_obstruction/index.html": {
  "sha256": "2d4104d46f71cd200bb5421668b6e8fe8a7acf8bf1257ead046bfe0419a7ab80",
  "sourcePath": "sources/cp19_excess_norm_obstruction.tex",
  "sourceSHA256": "9cea4d20450e184131f58862ea39499ef0e5a35412c22b26034c56a299dbc658",
  "patches": [
   [
    18817,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessNorms\">StacksCP19ExcessNorms</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessNorms\">StacksCP19ExcessNorms</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01PR\"><code>01PR</code></a>]"
   ],
   [
    19133,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessNorms\">StacksCP19ExcessNorms</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessNorms\">StacksCP19ExcessNorms</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02O1\"><code>02O1</code></a>]"
   ],
   [
    19554,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessNorms\">StacksCP19ExcessNorms</a>Tag , implication (1) to (7)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessNorms\">StacksCP19ExcessNorms</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01Q3\"><code>01Q3</code></a>, implication (1) to (7)]"
   ],
   [
    20371,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessNorms\">StacksCP19ExcessNorms</a>Tag , Lemma 30.5.2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessNorms\">StacksCP19ExcessNorms</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02KE\"><code>02KE</code></a>, Lemma 30.5.2]"
   ]
  ]
 },
 "sources/cp19_excess_scalar_index/index.html": {
  "sha256": "cd4d3636b66f5ec841b24f5cf9fd093c586338ef14ea687527e608008c17fd4b",
  "sourcePath": "sources/cp19_excess_scalar_index.tex",
  "sourceSHA256": "65996f127aa742307d7e2533814f460d9a8d736640b9690ed0e0fa69f9678c5e",
  "patches": [
   [
    7712,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIndex\">StacksCP19ExcessIndex</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIndex\">StacksCP19ExcessIndex</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ]
  ]
 },
 "sources/cp19_filtered_excess_secondary/index.html": {
  "sha256": "96d243ad9c9c622bf0aa3a2723b8eded58f88f67609cf8eb7baa7cb204e9ab98",
  "sourcePath": "sources/cp19_filtered_excess_secondary.tex",
  "sourceSHA256": "53fc46837814633dab559e29d8352f0c2850d0787bd6126492b90bc4927a6c2a",
  "patches": [
   [
    8659,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8E\"><code>0F8E</code></a>]"
   ],
   [
    10533,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDC\"><code>0FDC</code></a>]"
   ],
   [
    14668,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8G\"><code>0F8G</code></a>]"
   ]
  ]
 },
 "sources/cp19_finite_normed_filtration/index.html": {
  "sha256": "4b4eb84324334e50200d03765949f5b424540212a68eefabac57dd6fd74ce1c6",
  "sourcePath": "sources/cp19_finite_normed_filtration.tex",
  "sourceSHA256": "9a65d17b1a57a51c4d3856d7b6c03387b2fb7fec0c78d30087598255e98f4a8a",
  "patches": [
   [
    6799,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8E\"><code>0F8E</code></a>]"
   ],
   [
    13980,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>]"
   ],
   [
    26778,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19FilteredEnhancements\">StacksCP19FilteredEnhancements</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F8G\"><code>0F8G</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8H\"><code>0F8H</code></a>]"
   ]
  ]
 },
 "sources/cp20_all_projective_base_change/index.html": {
  "sha256": "4d13c496ce9005ecef719fc21423cdc2b7d183bb148911b2a5ccfc25ea935046",
  "sourcePath": "sources/cp20_all_projective_base_change.tex",
  "sourceSHA256": "875e6ffcaecd2ae30a20b95165e923a94229609468eaf49d211372393ffaa1d1",
  "patches": [
   [
    16469,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ]
  ]
 },
 "sources/cp20_characteristic_base_change/index.html": {
  "sha256": "5f95baf7dde1a087e1270c12d7de27876280aaf101385d9b94f409045c4af400",
  "sourcePath": "sources/cp20_characteristic_base_change.tex",
  "sourceSHA256": "7e2d3802bbbe2fb4d1275eaafdb14e2ffd169d07c59c55feecba00cce7a9c9d0",
  "patches": [
   [
    13634,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ]
  ]
 },
 "sources/cp20_codimension_secondary_extension/index.html": {
  "sha256": "582eb3c4d82a6a9adcedc37de44a1f1bd4abfc9cbc0b6b093ae96a062a042a23",
  "sourcePath": "sources/cp20_codimension_secondary_extension.tex",
  "sourceSHA256": "b296d4bd684fd0c9b32ecf69991947300c35e1f111a112c90ecb7acceb2866aa",
  "patches": [
   [
    19271,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0BJ8\"><code>0BJ8</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/02O1\"><code>02O1</code></a>]"
   ],
   [
    19473,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessIntersections\">StacksCP19ExcessIntersections</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0BEP\"><code>0BEP</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0BFI\"><code>0BFI</code></a>]"
   ]
  ]
 },
 "sources/cp20_support_characteristic_rr/index.html": {
  "sha256": "9ca3aece21173cfa9f71af171ec0ed1c50828659069627e31ad663714874e82d",
  "sourcePath": "sources/cp20_support_characteristic_rr.tex",
  "sourceSHA256": "a49540cd40ed4d3e120457469b85dbd4b22a4d373ff6f5d2899b95f6e54b5fe0",
  "patches": [
   [
    29621,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ]
  ]
 },
 "sources/cp21_all_place_comparison_stability/index.html": {
  "sha256": "a8c69a0a77d8244a2d89e37e8b7d966f342c64f807dda486777864e10e8735d2",
  "sourcePath": "sources/cp21_all_place_comparison_stability.tex",
  "sourceSHA256": "15265e2a828fbb4380ec7c2a28213cdbccf1435bc2f1975f30808e02442208b9",
  "patches": [
   [
    15143,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a>Lemma 10.157.6(2), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a> Lemma 10.157.6(2), Tag <a href=\"https://stacks.math.columbia.edu/tag/031T\"><code>031T</code></a>]"
   ],
   [
    31108,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a>Lemma 33.9.3(8), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a> Lemma 33.9.3(8), Tag <a href=\"https://stacks.math.columbia.edu/tag/0BUG\"><code>0BUG</code></a>]"
   ]
  ]
 },
 "sources/cp21_independent_model_comparison/index.html": {
  "sha256": "493938980159a010927a33abea74d418c46910a7ee358f9d0e7f2ac4b680f294",
  "sourcePath": "sources/cp21_independent_model_comparison.tex",
  "sourceSHA256": "6f926ec5a9eab250d3dab56f46e3ac256b3c5703da09fcf88ce1b66dec21a3a9",
  "patches": [
   [
    8570,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ],
   [
    8957,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ]
  ]
 },
 "sources/cp21_model_base_change/index.html": {
  "sha256": "ff10099abdffe03bd962dbe7bb659f12b980fdd270b4365a69673bed0a7dbff8",
  "sourcePath": "sources/cp21_model_base_change.tex",
  "sourceSHA256": "1a01ec19b8ee409c4af2697aff5e6c6bb1897e8cabe0aa3755371987b5f2f1f9",
  "patches": [
   [
    10192,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ]
  ]
 },
 "sources/cp21_uniform_vertical_support/index.html": {
  "sha256": "ca0c879a55f1f79474381c0a60eab090498b15a73b7928c52b05b1be67e50be8",
  "sourcePath": "sources/cp21_uniform_vertical_support.tex",
  "sourceSHA256": "8a05446e82e7990a9b532d85f9d4ad6ba58cfae1a66394f87c09000716f8cce5",
  "patches": [
   [
    7043,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a>Lemma 36.22.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a> Lemma 36.22.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    13098,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a>Lemma 36.22.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a> Lemma 36.22.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    18089,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a>Lemma 36.22.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a> Lemma 36.22.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ]
  ]
 },
 "sources/cp22_model_word_pairing_completion/index.html": {
  "sha256": "83e41398c5274f1fd7cd4a725c6e205046dba049e8f314d18d49b9fcd2a8cea3",
  "sourcePath": "sources/cp22_model_word_pairing_completion.tex",
  "sourceSHA256": "688aabdf402051bc2be03f89ad89b97ecacd1958f26b130a2419d93031eb688e",
  "patches": [
   [
    9128,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp23_reconstructible_secondary_presentations/index.html": {
  "sha256": "0c7f61a45367bf15c82d6c83d8f4609d12a5bfcf26ea3a0aa681929bb9311e8e",
  "sourcePath": "sources/cp23_reconstructible_secondary_presentations.tex",
  "sourceSHA256": "136fe1bcd1a8aead2539403bee68c683933a1e176f00f9582e93ae86ba06b2ab",
  "patches": [
   [
    9077,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    11237,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08HY\"><code>08HY</code></a>]"
   ]
  ]
 },
 "sources/cp24_complete_model_comparison_assembly/index.html": {
  "sha256": "a1b909ccda2eb82a16e0bf9ed3d97c9d478116bd9c6b7a7f72a5dded29c62d58",
  "sourcePath": "sources/cp24_complete_model_comparison_assembly.tex",
  "sourceSHA256": "f08ee2beb93432b251bd15e07db39caf390a9b12ef24773508266ece23ec4374",
  "patches": [
   [
    12523,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ]
  ]
 },
 "sources/cp24_local_homotopy_roof_bounds/index.html": {
  "sha256": "865a353f281a8f42cbacd6b4757476e9262d75405574f656391187c836b93851",
  "sourcePath": "sources/cp24_local_homotopy_roof_bounds.tex",
  "sourceSHA256": "0e378be67f2c6d73181539b0b8ebec8a253edabe47a58c50d139561fe7644dd6",
  "patches": [
   [
    9762,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24LocalHomotopy\">StacksCP24LocalHomotopy</a>Tag , Lemma 10.157.6(2)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24LocalHomotopy\">StacksCP24LocalHomotopy</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/031T\"><code>031T</code></a>, Lemma 10.157.6(2)]"
   ]
  ]
 },
 "sources/cp24_normalization_output_comparison/index.html": {
  "sha256": "6ba7512cb508e45f50b8a4e55c6b0f19b8de6635f9d57f3e39705ec32b916d74",
  "sourcePath": "sources/cp24_normalization_output_comparison.tex",
  "sourceSHA256": "130b6274942975528c542155e591c2da993c29fb23899f83f4ac267c5b3dfb4e",
  "patches": [
   [
    6680,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NormalizationOutputs\">StacksCP24NormalizationOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NormalizationOutputs\">StacksCP24NormalizationOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/07QW\"><code>07QW</code></a>]"
   ],
   [
    6911,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NormalizationOutputs\">StacksCP24NormalizationOutputs</a>Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NormalizationOutputs\">StacksCP24NormalizationOutputs</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/07QV\"><code>07QV</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/035S\"><code>035S</code></a>]"
   ],
   [
    7209,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NormalizationOutputs\">StacksCP24NormalizationOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NormalizationOutputs\">StacksCP24NormalizationOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B3I\"><code>0B3I</code></a>]"
   ],
   [
    7631,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NormalizationOutputs\">StacksCP24NormalizationOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NormalizationOutputs\">StacksCP24NormalizationOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AUW\"><code>0AUW</code></a>]"
   ],
   [
    7831,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NormalizationOutputs\">StacksCP24NormalizationOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NormalizationOutputs\">StacksCP24NormalizationOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0307\"><code>0307</code></a>]"
   ],
   [
    15504,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp24_projective_homotopy_sharpness/index.html": {
  "sha256": "ac4c638a45684c8599885ee3ca11eb5fa1d3063162544481a02a411ff70da7b4",
  "sourcePath": "sources/cp24_projective_homotopy_sharpness.tex",
  "sourceSHA256": "be99271b4216f45a73603a3754566aba7abe703b681f31e9d58a22f16cb7aa2a",
  "patches": [
   [
    9233,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24ProjectiveHomotopySharpness\">StacksCP24ProjectiveHomotopySharpness</a>Lemma 30.8.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24ProjectiveHomotopySharpness\">StacksCP24ProjectiveHomotopySharpness</a> Lemma 30.8.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XT\"><code>01XT</code></a>]"
   ],
   [
    11004,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24ProjectiveHomotopySharpness\">StacksCP24ProjectiveHomotopySharpness</a>Lemma 13.21.3 and Remark 13.21.4, Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24ProjectiveHomotopySharpness\">StacksCP24ProjectiveHomotopySharpness</a> Lemma 13.21.3 and Remark 13.21.4, Tags <a href=\"https://stacks.math.columbia.edu/tag/015J\"><code>015J</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/015K\"><code>015K</code></a>]"
   ]
  ]
 },
 "sources/cp24_projective_presentation_bounds/index.html": {
  "sha256": "8e9971c9471937652f56461944a266776b9b6c9f0cbc090bbb7e6811de87b19e",
  "sourcePath": "sources/cp24_projective_presentation_bounds.tex",
  "sourceSHA256": "915d32b1d8f27461e3aeda77613d36a305d4e38129c46370cb10f0cea050f00d",
  "patches": [
   [
    9456,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24PresentationBounds\">StacksCP24PresentationBounds</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24PresentationBounds\">StacksCP24PresentationBounds</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ],
   [
    10224,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24PresentationBounds\">StacksCP24PresentationBounds</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24PresentationBounds\">StacksCP24PresentationBounds</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/089W\"><code>089W</code></a>]"
   ],
   [
    12291,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24PresentationBounds\">StacksCP24PresentationBounds</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24PresentationBounds\">StacksCP24PresentationBounds</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XT\"><code>01XT</code></a>]"
   ]
  ]
 },
 "sources/cp24_refinement_outputs/index.html": {
  "sha256": "36604cf55bbc9f0aad530fd944a44d82367218bb17967ce6895d094d48b13931",
  "sourcePath": "sources/cp24_refinement_outputs.tex",
  "sourceSHA256": "f8636bb6d830844a9d8b2f53548b211f23b796b306937d8ebf144c906caa1ac7",
  "patches": [
   [
    9268,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Lemma 36.22.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Lemma 36.22.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ],
   [
    14229,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Lemma 36.16.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Lemma 36.16.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A9V\"><code>0A9V</code></a>]"
   ],
   [
    18811,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Proposition 36.17.1, Tag ; Remark 36.17.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Proposition 36.17.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/09M1\"><code>09M1</code></a>; Remark 36.17.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0GEF\"><code>0GEF</code></a>]"
   ],
   [
    37048,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/063K\"><code>063K</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/063M\"><code>063M</code></a>]"
   ],
   [
    37578,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Lemma 31.33.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Lemma 31.33.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/02OS\"><code>02OS</code></a>]"
   ],
   [
    38353,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ],
   [
    39057,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Lemma 30.16.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Lemma 30.16.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02O1\"><code>02O1</code></a>]"
   ],
   [
    39485,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Lemma 30.14.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Lemma 30.14.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG7\"><code>0AG7</code></a>]"
   ],
   [
    45340,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Lemma 31.22.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Lemma 31.22.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/067P\"><code>067P</code></a>]"
   ],
   [
    45592,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Lemma 31.33.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Lemma 31.33.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0805\"><code>0805</code></a>]"
   ],
   [
    46172,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    46563,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/069K\"><code>069K</code></a>]"
   ],
   [
    46776,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00SN\"><code>00SN</code></a>]"
   ]
  ]
 },
 "sources/cp24_source_operator_determinant_norms/index.html": {
  "sha256": "e075a59f217c2f46dca37e8f7e507b5b5e751b16e1d4d1cc06873613d5419303",
  "sourcePath": "sources/cp24_source_operator_determinant_norms.tex",
  "sourceSHA256": "d9c28e694a2ca9d137b97aadeda4f24bc00e72b0929c0338e674be4e64f38655",
  "patches": [
   [
    9285,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/031T\"><code>031T</code></a>]"
   ],
   [
    13016,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ],
   [
    17998,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B9T\"><code>0B9T</code></a>]"
   ],
   [
    18951,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a>Tags , , and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0BES\"><code>0BES</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0BEV\"><code>0BEV</code></a>, and <a href=\"https://stacks.math.columbia.edu/tag/0BEQ\"><code>0BEQ</code></a>]"
   ],
   [
    24461,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24MultiplicityNorms\">StacksCP24MultiplicityNorms</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ]
  ]
 },
 "sources/cp24_support_dimension_annihilator_bounds/index.html": {
  "sha256": "62bc77e97ca6e91203d90b39312c4d2b6ded3a179aef41eefaf2f6f9b6563b21",
  "sourcePath": "sources/cp24_support_dimension_annihilator_bounds.tex",
  "sourceSHA256": "016c869bf9cef04cc5f170e745a10a71998950f0214504cf29415fdc69eb28fd",
  "patches": [
   [
    7458,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24SupportDimension\">StacksCP24SupportDimension</a>Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24SupportDimension\">StacksCP24SupportDimension</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/02UV\"><code>02UV</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/02UZ\"><code>02UZ</code></a>]"
   ],
   [
    8124,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24SupportDimension\">StacksCP24SupportDimension</a>Tag , Lemma 13.21.3]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24SupportDimension\">StacksCP24SupportDimension</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/015J\"><code>015J</code></a>, Lemma 13.21.3]"
   ]
  ]
 },
 "sources/cp24_vertical_determinant_bounds/index.html": {
  "sha256": "a77189cdf390d6f9275607d1c07351c666de329673006dd32d459504b67bac93",
  "sourcePath": "sources/cp24_vertical_determinant_bounds.tex",
  "sourceSHA256": "cc68d0aa3338109f678c158e9e9fbebfacad926dc54a4701e531f987725e5ed5",
  "patches": [
   [
    15265,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ],
   [
    25538,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ],
   [
    26075,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a>Section 36.31, proof of Lemma 36.31.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a> Section 36.31, proof of Lemma 36.31.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BDH\"><code>0BDH</code></a>]"
   ],
   [
    30145,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ],
   [
    30880,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a>Section 33.33, justification after Definition 33.33.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a> Section 33.33, justification after Definition 33.33.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEI\"><code>0BEI</code></a>]"
   ],
   [
    33904,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08AC\"><code>08AC</code></a>]"
   ],
   [
    34187,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/089W\"><code>089W</code></a>]"
   ],
   [
    39186,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a>Tags , , and (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24VerticalDeterminant\">StacksCP24VerticalDeterminant</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/00PD\"><code>00PD</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/031T\"><code>031T</code></a>, and <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ]
  ]
 },
 "sources/cp25_disjoint_linear_centre_diamond/index.html": {
  "sha256": "14bf2c0f51b5f10eb698fa39c55ee05fa5ad9301808c1f960017b75e7cfbab65",
  "sourcePath": "sources/cp25_disjoint_linear_centre_diamond.tex",
  "sourceSHA256": "0e21979dfba06900c4cac3d9589968b10a10b61d36cc2906be3e932342c81e5b",
  "patches": [
   [
    13557,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25DisjointDiamond\">StacksCP25DisjointDiamond</a>Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25DisjointDiamond\">StacksCP25DisjointDiamond</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0805\"><code>0805</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/02OS\"><code>02OS</code></a>]"
   ],
   [
    14348,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25DisjointDiamond\">StacksCP25DisjointDiamond</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25DisjointDiamond\">StacksCP25DisjointDiamond</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/080A\"><code>080A</code></a>]"
   ]
  ]
 },
 "sources/cp25_elementary_curve_modifications/index.html": {
  "sha256": "eaf8c2ec9a4b79ca11c91698639afe99ea183d16f0c37389f8828da436a8d314",
  "sourcePath": "sources/cp25_elementary_curve_modifications.tex",
  "sourceSHA256": "c6b4aff3a09dbc77fa0ffa651f9ff41b1923000ec3211f5ae030d2beb45c0984",
  "patches": [
   [
    16281,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25GeometricReference\">StacksCP25GeometricReference</a>Section 109.19, especially Lemma 109.19.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25GeometricReference\">StacksCP25GeometricReference</a> Section 109.19, especially Lemma 109.19.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0E6R\"><code>0E6R</code></a>]"
   ],
   [
    17057,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25GeometricReference\">StacksCP25GeometricReference</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25GeometricReference\">StacksCP25GeometricReference</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0B4B\"><code>0B4B</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0AA4\"><code>0AA4</code></a>]"
   ],
   [
    18447,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25GeometricReference\">StacksCP25GeometricReference</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25GeometricReference\">StacksCP25GeometricReference</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    22312,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25GeometricReference\">StacksCP25GeometricReference</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25GeometricReference\">StacksCP25GeometricReference</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/cp25_higher_section_geometry_trace/index.html": {
  "sha256": "191e70cf8ce3eae643d1b8eb4440f6deed93d9abf92f535a421c81a7b5275af9",
  "sourcePath": "sources/cp25_higher_section_geometry_trace.tex",
  "sourceSHA256": "b1a6f6b9713c5050d1b5ba384dfc0541b69a673d2d1121a51d5f3d2a7de73f74",
  "patches": [
   [
    9273,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/054L\"><code>054L</code></a>]"
   ],
   [
    9835,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/024T\"><code>024T</code></a>]"
   ],
   [
    13779,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    14678,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a>Tag ; see also Section 47.25]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0C08\"><code>0C08</code></a>; see also Section 47.25]"
   ],
   [
    15120,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a>Tag  and Remark 48.12.5]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AAB\"><code>0AAB</code></a> and Remark 48.12.5]"
   ],
   [
    18957,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ],
   [
    34614,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/cp25_intersecting_linear_common_model/index.html": {
  "sha256": "ee8d6370e61ac823f9799aba7139d2c0ec2b92d0fb0bb90f4fbcd0d41937c5a0",
  "sourcePath": "sources/cp25_intersecting_linear_common_model.tex",
  "sourceSHA256": "b36eaa793ba0e817ae6757f8e095e27ade2e5fd5caad5ad46d4cebbe57468538",
  "patches": [
   [
    17108,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp25_intersecting_mixed_torsion/index.html": {
  "sha256": "679ee7f8a48f09268ea67577e3239a97817312d12b8ffcf6d86e1b5f578aa562",
  "sourcePath": "sources/cp25_intersecting_mixed_torsion.tex",
  "sourceSHA256": "e0d3de1bbee927f9fa9a38d3c2e322fd67192f3bc1593b3f0de2a178838a4b94",
  "patches": [
   [
    12462,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/cp25_node_tangent_dualizing/index.html": {
  "sha256": "70e8878b4fce3803e2122aab503b5d38eac8b4c2768f84573fd402aeac17dc8d",
  "sourcePath": "sources/cp25_node_tangent_dualizing.tex",
  "sourceSHA256": "0735958b31aa104a2412e2f65d1303af0168a1786863b481c8364f59d8025429",
  "patches": [
   [
    13035,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25NodeCosts\">StacksCP25NodeCosts</a>Tag , Proposition 92.14.4]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25NodeCosts\">StacksCP25NodeCosts</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08SH\"><code>08SH</code></a>, Proposition 92.14.4]"
   ]
  ]
 },
 "sources/cp25_perfect_tangent_restriction/index.html": {
  "sha256": "fc45f0c36635270720de4bc70da26565c2524fd9f4bdfba70b357573ee9a9371",
  "sourcePath": "sources/cp25_perfect_tangent_restriction.tex",
  "sourceSHA256": "88b13ba7bfce09a901680f327ba5a85808f6788f2ed17544a24fcd7c238b4183",
  "patches": [
   [
    5266,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25PerfectRestriction\">StacksCP25PerfectRestriction</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25PerfectRestriction\">StacksCP25PerfectRestriction</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>]"
   ],
   [
    5420,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25PerfectRestriction\">StacksCP25PerfectRestriction</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25PerfectRestriction\">StacksCP25PerfectRestriction</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDJ\"><code>0FDJ</code></a>]"
   ],
   [
    5920,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25PerfectRestriction\">StacksCP25PerfectRestriction</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25PerfectRestriction\">StacksCP25PerfectRestriction</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FIC\"><code>0FIC</code></a>]"
   ]
  ]
 },
 "sources/cp25_positive_linear_centre_full_comparison/index.html": {
  "sha256": "32d407466d2de1f4cbb6715c5958024a3b2d8c0a8235c66c205c81d3d1ee88d7",
  "sourcePath": "sources/cp25_positive_linear_centre_full_comparison.tex",
  "sourceSHA256": "be2719a69e996e4242617e00ab02d28427326215ad9f3af468c529a82640c61e",
  "patches": [
   [
    17098,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    18250,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25HigherSectionGeometry\">StacksCP25HigherSectionGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/cp25_regular_blowup_cotangent/index.html": {
  "sha256": "7f1510d775780f33c3862cb83ad9af8d50b3b39297d01ba803651374d1833178",
  "sourcePath": "sources/cp25_regular_blowup_cotangent.tex",
  "sourceSHA256": "60b07c497cbea665c0e191ecca38a225da6439ca5ffe85ac454a067793d82801",
  "patches": [
   [
    7957,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25BlowupCotangent\">StacksCP25BlowupCotangent</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25BlowupCotangent\">StacksCP25BlowupCotangent</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00LJ\"><code>00LJ</code></a>]"
   ],
   [
    9079,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25BlowupCotangent\">StacksCP25BlowupCotangent</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25BlowupCotangent\">StacksCP25BlowupCotangent</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/08SL\"><code>08SL</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/08RB\"><code>08RB</code></a>]"
   ],
   [
    10667,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25BlowupCotangent\">StacksCP25BlowupCotangent</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25BlowupCotangent\">StacksCP25BlowupCotangent</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FVA\"><code>0FVA</code></a>]"
   ],
   [
    11274,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25BlowupCotangent\">StacksCP25BlowupCotangent</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25BlowupCotangent\">StacksCP25BlowupCotangent</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B4B\"><code>0B4B</code></a>]"
   ]
  ]
 },
 "sources/cp25_section_centre_full_test_cost/index.html": {
  "sha256": "71f5c280f901fa987f20761c3379543f01383e2876012727f3de598868e27f33",
  "sourcePath": "sources/cp25_section_centre_full_test_cost.tex",
  "sourceSHA256": "b6bdb540abf5b45710e1d615a52facd93e610a581bf99d69cd3df12b104bdbf6",
  "patches": [
   [
    10923,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25SectionCosts\">StacksCP25SectionCosts</a>Tag , Lemma 31.22.6]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25SectionCosts\">StacksCP25SectionCosts</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0638\"><code>0638</code></a>, Lemma 31.22.6]"
   ]
  ]
 },
 "sources/cp26_coordinate_common_models/index.html": {
  "sha256": "5d665f788f04c9dc1b63e7cc4a883f31203c8ba2111b9048225b58e8791c8b6f",
  "sourcePath": "sources/cp26_coordinate_common_models.tex",
  "sourceSHA256": "b05e13566944dd797974298ece2edd65d93a0f02dd34a249368e081a9ab1c739",
  "patches": [
   [
    20925,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP21AdelicControl\">StacksCP21AdelicControl</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    21706,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ]
  ]
 },
 "sources/cp26_coordinate_model_limits/index.html": {
  "sha256": "685e8bfcaac131e397ef3b16730d2b574c8388e2379ad2c26c4faee5d043b885",
  "sourcePath": "sources/cp26_coordinate_model_limits.tex",
  "sourceSHA256": "b8b1eab9c70cf0f912147b32d8018aab6a0b9646e88eb64e7f2e71e5df00e8c8",
  "patches": [
   [
    9780,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26CommonBase\">StacksCP26CommonBase</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26CommonBase\">StacksCP26CommonBase</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/035B\"><code>035B</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/035S\"><code>035S</code></a>]"
   ],
   [
    25197,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26CommonBase\">StacksCP26CommonBase</a>Tag (2)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26CommonBase\">StacksCP26CommonBase</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/031T\"><code>031T</code></a>(2)]"
   ]
  ]
 },
 "sources/cp26_dvr_two_centre_cohomology/index.html": {
  "sha256": "f26c8bac15883bc03742c4efe7d1dcb1735876d85e9e64576f5ae0b9f2698d17",
  "sourcePath": "sources/cp26_dvr_two_centre_cohomology.tex",
  "sourceSHA256": "2a24194a5a6e21f7680aa176f13cd89976d8374128c24a21a9fc2a9a3e22bb8b",
  "patches": [
   [
    10940,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26DVRCoordinateCohomology\">StacksCP26DVRCoordinateCohomology</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26DVRCoordinateCohomology\">StacksCP26DVRCoordinateCohomology</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XD\"><code>01XD</code></a>]"
   ],
   [
    11439,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26DVRCoordinateCohomology\">StacksCP26DVRCoordinateCohomology</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26DVRCoordinateCohomology\">StacksCP26DVRCoordinateCohomology</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XT\"><code>01XT</code></a>]"
   ]
  ]
 },
 "sources/cp26_normal_models_and_product_outputs/index.html": {
  "sha256": "a2fc91ffee281e0857cfc3591280766c5d579f7e91dfd324cdee3134b3a5176e",
  "sourcePath": "sources/cp26_normal_models_and_product_outputs.tex",
  "sourceSHA256": "7959b3c9de4134d34ec0cb435d1af6731e34d67514239c85db951cb0769af72e",
  "patches": [
   [
    5590,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26NormalProducts\">StacksCP26NormalProducts</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26NormalProducts\">StacksCP26NormalProducts</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/030A\"><code>030A</code></a>]"
   ],
   [
    8857,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26NormalProducts\">StacksCP26NormalProducts</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26NormalProducts\">StacksCP26NormalProducts</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/030A\"><code>030A</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0307\"><code>0307</code></a>]"
   ],
   [
    15052,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26NormalProducts\">StacksCP26NormalProducts</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP26NormalProducts\">StacksCP26NormalProducts</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FLQ\"><code>0FLQ</code></a>]"
   ]
  ]
 },
 "sources/cp27_base_pullback_root_completion/index.html": {
  "sha256": "adf0b1e2eee8be1f04c067367d51315df04d69ce071dd62ce0a1e8bfb32459af",
  "sourcePath": "sources/cp27_base_pullback_root_completion.tex",
  "sourceSHA256": "38d0c6083b1d1baab963f0fb0db2d3bba33f1bdbeda2df1de46e4e305590e587",
  "patches": [
   [
    10663,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27BasePullback\">StacksCP27BasePullback</a>Tags , , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27BasePullback\">StacksCP27BasePullback</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/032W\"><code>032W</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0334\"><code>0334</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/035S\"><code>035S</code></a>]"
   ],
   [
    12231,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27BasePullback\">StacksCP27BasePullback</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27BasePullback\">StacksCP27BasePullback</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/033C\"><code>033C</code></a>]"
   ],
   [
    13055,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    13267,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27BasePullback\">StacksCP27BasePullback</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27BasePullback\">StacksCP27BasePullback</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B54\"><code>0B54</code></a>]"
   ]
  ]
 },
 "sources/cp27_common_smooth_model_relative_rr/index.html": {
  "sha256": "20e36318026ae0079af8b543622547cc1be7dc1146e1462d6974839c1f66fab4",
  "sourcePath": "sources/cp27_common_smooth_model_relative_rr.tex",
  "sourceSHA256": "69b92e06ad8bd1712c3cda9a414b1e8124d7cd7c33ae77e3d948a8314fe781d6",
  "patches": [
   [
    8854,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    9294,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ]
  ]
 },
 "sources/cp27_conductor_root_cost/index.html": {
  "sha256": "c118f2652123cc159c12a74ad5dfbffba69d11413798b941066f34344d11f98c",
  "sourcePath": "sources/cp27_conductor_root_cost.tex",
  "sourceSHA256": "d1ec7b102adf22ef001e4d3a505d7290dce7348ffe9153353e92dc5c59248cfd",
  "patches": [
   [
    13566,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ]
  ]
 },
 "sources/cp27_finite_relative_k0_generators/index.html": {
  "sha256": "17f7c481ec0b6465117c6d714d23ee1403ab3656cf5d3ca5bdd282502a37cd4e",
  "sourcePath": "sources/cp27_finite_relative_k0_generators.tex",
  "sourceSHA256": "d8ed5ea810d16151b2cebe47c090fa91fe51ca4b12f281dc24abd6a51e97e80f",
  "patches": [
   [
    8489,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ],
   [
    9974,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ],
   [
    19361,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/cp27_power_centre_conductor/index.html": {
  "sha256": "8e8bdf4e41dfbfd0a72e3c0f95a1a1c59ff27bdd19983fd1db9974f9ae77ce97",
  "sourcePath": "sources/cp27_power_centre_conductor.tex",
  "sourceSHA256": "7340742686d9aadee976fdf3c0ee7c4fcabeb81881432f2594e11c4ce25d095a",
  "patches": [
   [
    25569,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksFiniteDualityCP27\">StacksFiniteDualityCP27</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksFiniteDualityCP27\">StacksFiniteDualityCP27</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/090V\"><code>090V</code></a>]"
   ],
   [
    27133,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp27_power_normalization_tangent/index.html": {
  "sha256": "9028705171b2ccbd177e5f0b762b61e4b69fcf6b2e373aa27dcb2d51bbebc786",
  "sourcePath": "sources/cp27_power_normalization_tangent.tex",
  "sourceSHA256": "6f3cbb4630e906b9b01542ead7641c19c21ea142d3be4dd297c50aff337724bf",
  "patches": [
   [
    8329,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25BlowupCotangent\">StacksCP25BlowupCotangent</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25BlowupCotangent\">StacksCP25BlowupCotangent</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/08SL\"><code>08SL</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/08RB\"><code>08RB</code></a>]"
   ],
   [
    16551,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ]
  ]
 },
 "sources/cp27_refinement_counit_coherence/index.html": {
  "sha256": "5fd0fdf38bbd211d84b0de74764994cecf37c2185d019f790f6c96f3df547519",
  "sourcePath": "sources/cp27_refinement_counit_coherence.tex",
  "sourceSHA256": "6fcf3093ce69f87191821db8e0a3aa3cc246aa3ec6fc725ac37037217fc0c930",
  "patches": [
   [
    17270,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    17459,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08HY\"><code>08HY</code></a>]"
   ]
  ]
 },
 "sources/cp27_regular_model_full_relative_class/index.html": {
  "sha256": "e451774f1177beb7ce68d2d95335f8b4088be43db1a68e388a9e1f7469e57dc4",
  "sourcePath": "sources/cp27_regular_model_full_relative_class.tex",
  "sourceSHA256": "c2a60d77811f949bd879110ff2a9c31693221eb7e3edd05b08a9e703b7b6ee1c",
  "patches": [
   [
    7460,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0E9J\"><code>0E9J</code></a>]"
   ],
   [
    7822,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a>Lemmas 37.61.4, 37.61.5 and 37.61.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a> Lemmas 37.61.4, 37.61.5 and 37.61.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/0685\"><code>0685</code></a>]"
   ],
   [
    8308,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B6G\"><code>0B6G</code></a>]"
   ],
   [
    8689,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ],
   [
    9260,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ]
  ]
 },
 "sources/cp27_smooth_cartier_centre_geometry/index.html": {
  "sha256": "6dac202dc391d9da0b53943d74717e2acd92786a25202bbd5b60c4b1c5c2d256",
  "sourcePath": "sources/cp27_smooth_cartier_centre_geometry.tex",
  "sourceSHA256": "3c7db393583cfcd85689ad088974385c5fd2527b8832d07e9b85cb9f7111f03e",
  "patches": [
   [
    7840,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FUE\"><code>0FUE</code></a>]"
   ],
   [
    15535,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/033C\"><code>033C</code></a>]"
   ],
   [
    17113,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tags , , and Remark 48.12.5]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0C08\"><code>0C08</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0AAB\"><code>0AAB</code></a>, and Remark 48.12.5]"
   ],
   [
    18795,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ],
   [
    20023,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ]
  ]
 },
 "sources/cp27_variable_output_controlled_evaluations/index.html": {
  "sha256": "42c1dee9cacbb09ba50b964a9dba848e586b6d2c510765d84678dc4a6134c4d9",
  "sourcePath": "sources/cp27_variable_output_controlled_evaluations.tex",
  "sourceSHA256": "e99705ffb5af24f1fac9f2881215ea5fba9e57490ec6dbf82e68de9db08d8c7c",
  "patches": [
   [
    9164,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0E9J\"><code>0E9J</code></a>]"
   ],
   [
    9476,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15VirtualPerfect\">StacksCP15VirtualPerfect</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B6G\"><code>0B6G</code></a>]"
   ],
   [
    9785,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ],
   [
    27679,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP18SmoothBaseChange\">StacksCP18SmoothBaseChange</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ]
  ]
 },
 "sources/cp27_vertical_dnc_parameter_obstruction/index.html": {
  "sha256": "ffc97b8be457571feb2c029073fc9b80c6fc94ecdb15de1d672a925915348fe3",
  "sourcePath": "sources/cp27_vertical_dnc_parameter_obstruction.tex",
  "sourceSHA256": "897bedc4a721d62250646f2887514f027e190f1f0d6afd113ee5ac524fcc273b",
  "patches": [
   [
    7453,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27VerticalDNC\">StacksCP27VerticalDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27VerticalDNC\">StacksCP27VerticalDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BIQ\"><code>0BIQ</code></a>]"
   ],
   [
    16188,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27VerticalDNC\">StacksCP27VerticalDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27VerticalDNC\">StacksCP27VerticalDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0806\"><code>0806</code></a>]"
   ],
   [
    16586,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27VerticalDNC\">StacksCP27VerticalDNC</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27VerticalDNC\">StacksCP27VerticalDNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/080E\"><code>080E</code></a>]"
   ]
  ]
 },
 "sources/cp28_curve_base_coefficient_lifting/index.html": {
  "sha256": "8d1ca10e24e062a81013e4e59823e4270fcef8df04eb934dd798c286d19e2318",
  "sourcePath": "sources/cp28_curve_base_coefficient_lifting.tex",
  "sourceSHA256": "126a53d069450395a56d69768124ac6fb8e0e5ec00525feb5c5aaf0ff98ac961",
  "patches": [
   [
    8047,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02UZ\"><code>02UZ</code></a>]"
   ],
   [
    12706,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/088C\"><code>088C</code></a>]"
   ],
   [
    14176,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00MC\"><code>00MC</code></a>]"
   ],
   [
    15425,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25PerfectRestriction\">StacksCP25PerfectRestriction</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP25PerfectRestriction\">StacksCP25PerfectRestriction</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0FDJ\"><code>0FDJ</code></a>]"
   ]
  ]
 },
 "sources/cp28_regular_blowup_tangent_outputs/index.html": {
  "sha256": "f7d180c0e7851b232cf1e1e601d797fa4e80519533a5dde6260a92c2cbec6d34",
  "sourcePath": "sources/cp28_regular_blowup_tangent_outputs.tex",
  "sourceSHA256": "c47609499234adbc8cf36754b02b578ff5673b7a73a8dd7122365ef6e01be75c",
  "patches": [
   [
    21105,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    22650,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP28TangentOutputs\">StacksCP28TangentOutputs</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP28TangentOutputs\">StacksCP28TangentOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0E7D\"><code>0E7D</code></a>(1)]"
   ],
   [
    25168,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp29_codimension_two_obstruction_detection/index.html": {
  "sha256": "6252ea916b839920327077a4121e6c801247f1ae40c45f904d19a6c3a037ce6e",
  "sourcePath": "sources/cp29_codimension_two_obstruction_detection.tex",
  "sourceSHA256": "f5a18f7f7810ac10138638fdbd748bb00744f6369f13ab9ea658211296fbeb2a",
  "patches": [
   [
    8777,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ObstructionDetection\">StacksCP29ObstructionDetection</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ObstructionDetection\">StacksCP29ObstructionDetection</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0C6R\"><code>0C6R</code></a>]"
   ],
   [
    21005,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ObstructionDetection\">StacksCP29ObstructionDetection</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ObstructionDetection\">StacksCP29ObstructionDetection</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0E8S\"><code>0E8S</code></a>]"
   ],
   [
    24000,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ObstructionDetection\">StacksCP29ObstructionDetection</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ObstructionDetection\">StacksCP29ObstructionDetection</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FD6\"><code>0FD6</code></a>]"
   ]
  ]
 },
 "sources/cp29_common_model_curve_cost_budget/index.html": {
  "sha256": "4dc1ca4f1ab4547f52c4e63a1d1718020c6f994088bd2b66fec01affaee8af48",
  "sourcePath": "sources/cp29_common_model_curve_cost_budget.tex",
  "sourceSHA256": "247ab704a37b7e637d7aadc586260d0e585d17ecfa07b7a94e8d528d82c81a32",
  "patches": [
   [
    6017,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CurveCost\">StacksCP29CurveCost</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CurveCost\">StacksCP29CurveCost</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0AGA\"><code>0AGA</code></a>]"
   ],
   [
    10635,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ExactNormPolynomial\">StacksR11ExactNormPolynomial</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ExactNormPolynomial\">StacksR11ExactNormPolynomial</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEM\"><code>0BEM</code></a>]"
   ]
  ]
 },
 "sources/cp29_exceptional_tangent_outputs/index.html": {
  "sha256": "b11b31c451b47056e5532268828eb46a47e1786a805ad26deb9c049c078ea8a6",
  "sourcePath": "sources/cp29_exceptional_tangent_outputs.tex",
  "sourceSHA256": "e967e4c407218046c9239d9286309c6aa5ce7e7ecb4bb5f57d7200926b4bada8",
  "patches": [
   [
    12587,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08MF\"><code>08MF</code></a>]"
   ],
   [
    17875,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>(1)]"
   ],
   [
    22531,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02UZ\"><code>02UZ</code></a>]"
   ],
   [
    28877,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a>Tag (1)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0E7D\"><code>0E7D</code></a>(1)]"
   ]
  ]
 },
 "sources/cp29_exceptional_tensor_output_window/index.html": {
  "sha256": "130c7b4f51ade059419b4da7ac9f1283cdd5620fe6fcf84f89b4ad96e26e7234",
  "sourcePath": "sources/cp29_exceptional_tensor_output_window.tex",
  "sourceSHA256": "4879c6baff5b8effcd352a0b6a190cc5d7b0e2cbc0246c7eea2bd77abd532bc4",
  "patches": [
   [
    19105,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02UZ\"><code>02UZ</code></a>]"
   ]
  ]
 },
 "sources/cp29_general_codimension_obstruction/index.html": {
  "sha256": "b3cd2d5a47923a9ca802f1f8ec77dbf1667cf0b162d8331764ad3e473b5b7d3b",
  "sourcePath": "sources/cp29_general_codimension_obstruction.tex",
  "sourceSHA256": "6f027412928492d434f1e59fb91ad200d485c14bc97224d84ae58b47b83ca9f3",
  "patches": [
   [
    24168,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29GeneralObstruction\">StacksCP29GeneralObstruction</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29GeneralObstruction\">StacksCP29GeneralObstruction</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02OS\"><code>02OS</code></a>]"
   ]
  ]
 },
 "sources/cp29_normal_model_unit_defect/index.html": {
  "sha256": "dca35bf44444d3a9e97ac2934c35effa94751607358fc867918aeb7cc87af3c7",
  "sourcePath": "sources/cp29_normal_model_unit_defect.tex",
  "sourceSHA256": "57c1ec48582b209c01c45b10b8ca9d015e0197a3a13304959337b75c73002f57",
  "patches": [
   [
    4835,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0C2U\"><code>0C2U</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0C5P\"><code>0C5P</code></a>]"
   ],
   [
    9296,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/cp29_normal_unit_perf_push_obstruction/index.html": {
  "sha256": "30aaa6ac8bd21faff56b7c2c408ffcb3661fc539ce0d27327065566d4c0e8c36",
  "sourcePath": "sources/cp29_normal_unit_perf_push_obstruction.tex",
  "sourceSHA256": "56db9433b3afb74f257cc75e2361d7dc8067ba353fd50619609a339fd8fbd6eb",
  "patches": [
   [
    10043,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29NormalPerfectPush\">StacksCP29NormalPerfectPush</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29NormalPerfectPush\">StacksCP29NormalPerfectPush</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/031S\"><code>031S</code></a>]"
   ],
   [
    16441,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29NormalPerfectPush\">StacksCP29NormalPerfectPush</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29NormalPerfectPush\">StacksCP29NormalPerfectPush</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00OC\"><code>00OC</code></a>]"
   ],
   [
    19079,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29NormalPerfectPush\">StacksCP29NormalPerfectPush</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29NormalPerfectPush\">StacksCP29NormalPerfectPush</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00OC\"><code>00OC</code></a>]"
   ]
  ]
 },
 "sources/cp29_rank_zero_uniform_curve_cost/index.html": {
  "sha256": "1fbe45ef2e75847b2420b2f3fd07ece334aea25c94ac0357849a206980e58be8",
  "sourcePath": "sources/cp29_rank_zero_uniform_curve_cost.tex",
  "sourceSHA256": "5d1f502771d6ac0edc5c2ec07be9ef0abdc156e9d7aef2952e71b95bb190670c",
  "patches": [
   [
    8186,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CurveCost\">StacksCP29CurveCost</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CurveCost\">StacksCP29CurveCost</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AYV\"><code>0AYV</code></a>]"
   ]
  ]
 },
 "sources/cp29_regular_centre_duality_square/index.html": {
  "sha256": "4b10ad79785a5d82df919a12e0dabae560e3ac2cf7b9ad66954af81a83c2b341",
  "sourcePath": "sources/cp29_regular_centre_duality_square.tex",
  "sourceSHA256": "87166dd58a78285b705545c44e9e2e9a6f26dc21d2e9f17ec5f7ef867ace58fd",
  "patches": [
   [
    6460,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0BQZ\"><code>0BQZ</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0BR0\"><code>0BR0</code></a>]"
   ],
   [
    6676,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BRT\"><code>0BRT</code></a>]"
   ],
   [
    11003,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0ATX\"><code>0ATX</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0ATY\"><code>0ATY</code></a>]"
   ],
   [
    11179,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Section 48.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Section 48.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AWG\"><code>0AWG</code></a>]"
   ],
   [
    12347,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0B4B\"><code>0B4B</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0AA4\"><code>0AA4</code></a>]"
   ],
   [
    14890,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Remark 48.12.5, Tag , and Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Remark 48.12.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B6S\"><code>0B6S</code></a>, and Tag <a href=\"https://stacks.math.columbia.edu/tag/0B6J\"><code>0B6J</code></a>]"
   ],
   [
    17055,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0A9Q\"><code>0A9Q</code></a>]"
   ],
   [
    21271,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02LS\"><code>02LS</code></a>]"
   ],
   [
    21810,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BJF\"><code>0BJF</code></a>]"
   ]
  ]
 },
 "sources/cp29_regular_curve_model_system/index.html": {
  "sha256": "cbeffa2e0f540ac65a04049b5f93c58e6d982f634b2339d0172638660928db05",
  "sourcePath": "sources/cp29_regular_curve_model_system.tex",
  "sourceSHA256": "b83b87df3892f117bd474d75719b0249fd2fdd377d4dc9e6630c300ee6ca6d2d",
  "patches": [
   [
    6964,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0C2U\"><code>0C2U</code></a>]"
   ],
   [
    7243,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0C5P\"><code>0C5P</code></a>]"
   ],
   [
    8463,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0C5R\"><code>0C5R</code></a>]"
   ],
   [
    9793,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0C5H\"><code>0C5H</code></a>]"
   ],
   [
    11024,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0E9J\"><code>0E9J</code></a>]"
   ],
   [
    23359,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AY7\"><code>0AY7</code></a>]"
   ]
  ]
 },
 "sources/cp29_regular_point_curve_refinements/index.html": {
  "sha256": "c0d4f73b0a2cde7a855ed7d19daeca8877334f7deba4419b36b822643007db03",
  "sourcePath": "sources/cp29_regular_point_curve_refinements.tex",
  "sourceSHA256": "883133e9817fd5e1301566e019e36249bb7d8ef96d10d0d26d96f6a8da6395e5",
  "patches": [
   [
    9268,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NefScope\">StacksCP24NefScope</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24NefScope\">StacksCP24NefScope</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AGR\"><code>0AGR</code></a>]"
   ],
   [
    12567,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0C08\"><code>0C08</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0AAB\"><code>0AAB</code></a>]"
   ]
  ]
 },
 "sources/cp30_bounded_complete_output_systems/index.html": {
  "sha256": "024203135d14831dc4b6df7e6fbc9f9bbee460981b8ed625cd8faa15ecb2adc0",
  "sourcePath": "sources/cp30_bounded_complete_output_systems.tex",
  "sourceSHA256": "3df85d5ba3e208ad10a8f540363b086997bdfde75a8db6ebb6c13266ec24d225",
  "patches": [
   [
    13588,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30DerivedTelescope\">StacksCP30DerivedTelescope</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30DerivedTelescope\">StacksCP30DerivedTelescope</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0949\"><code>0949</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/090Z\"><code>090Z</code></a>]"
   ]
  ]
 },
 "sources/cp30_constant_curve_full_secondary_transport/index.html": {
  "sha256": "c4212af69d96362edda31ee398bc82f5d4addb9f47230bd5dcb7e908e2ee929d",
  "sourcePath": "sources/cp30_constant_curve_full_secondary_transport.tex",
  "sourceSHA256": "8ce9bd8d112d398fc8c28c467fe1b66032b25457d31104568f403b3156fc7456",
  "patches": [
   [
    37060,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tag , Lemma 48.12.4]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AAB\"><code>0AAB</code></a>, Lemma 48.12.4]"
   ]
  ]
 },
 "sources/cp30_constant_curve_quillen_comparison/index.html": {
  "sha256": "0ebe91790c2fd393ca8b4fda02ce062f522a59553be54c5352797c0e3577815c",
  "sourcePath": "sources/cp30_constant_curve_quillen_comparison.tex",
  "sourceSHA256": "b2d919abd5153b14f763a6cde8caadceeb00ff9271fdd930a7ec6bbc725ad1f4",
  "patches": [
   [
    6167,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30CurveRR\">StacksCP30CurveRR</a>Tag , Lemma 33.44.5]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30CurveRR\">StacksCP30CurveRR</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AYV\"><code>0AYV</code></a>, Lemma 33.44.5]"
   ],
   [
    6614,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30CurveRR\">StacksCP30CurveRR</a>Tag , Lemma 33.44.8]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30CurveRR\">StacksCP30CurveRR</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0DJ5\"><code>0DJ5</code></a>, Lemma 33.44.8]"
   ]
  ]
 },
 "sources/cp30_finite_complete_output_tests/index.html": {
  "sha256": "334f30f1878bc97645c08b0ef0e869b6e10012c9c7e98b94b0aaa3ced814974f",
  "sourcePath": "sources/cp30_finite_complete_output_tests.tex",
  "sourceSHA256": "5862e3a2477f0e89c30526e5d6076bcb9862e2f241a35098ad01fa2a41763693",
  "patches": [
   [
    7145,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30DerivedTelescope\">StacksCP30DerivedTelescope</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30DerivedTelescope\">StacksCP30DerivedTelescope</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0949\"><code>0949</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/090Z\"><code>090Z</code></a>]"
   ],
   [
    13785,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02O5\"><code>02O5</code></a>]"
   ],
   [
    15863,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ProjectiveDetection\">StacksCP30ProjectiveDetection</a>Section 36.16, Lemma 36.16.3 and Remark 36.16.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ProjectiveDetection\">StacksCP30ProjectiveDetection</a> Section 36.16, Lemma 36.16.3 and Remark 36.16.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BQQ\"><code>0BQQ</code></a>]"
   ],
   [
    22678,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ProjectiveDetection\">StacksCP30ProjectiveDetection</a>Sections 36.16 and 36.20, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ProjectiveDetection\">StacksCP30ProjectiveDetection</a> Sections 36.16 and 36.20, Tags <a href=\"https://stacks.math.columbia.edu/tag/0BQQ\"><code>0BQQ</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0CS7\"><code>0CS7</code></a>]"
   ]
  ]
 },
 "sources/cp30_finite_point_characteristic_annihilation/index.html": {
  "sha256": "90eb332e0386e21dbe9a3c015c6551910515086fb389b3a138ed39adc8e86501",
  "sourcePath": "sources/cp30_finite_point_characteristic_annihilation.tex",
  "sourceSHA256": "5a5cbf61660310018444347cefb4794f447110863cd5c6dc8f9617b1b09a26ed",
  "patches": [
   [
    14117,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Lemma 31.22.12, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Lemma 31.22.12, Tag <a href=\"https://stacks.math.columbia.edu/tag/0E9J\"><code>0E9J</code></a>]"
   ]
  ]
 },
 "sources/cp30_finite_test_output_construction/index.html": {
  "sha256": "0ae4e8daa7fa4cd8b3b6c7dcd68786b33dfa396699bd2d13c1c533bcda138846",
  "sourcePath": "sources/cp30_finite_test_output_construction.tex",
  "sourceSHA256": "33450e014e0a6d51175227b4c0088ffc15a0fc65037c85ed46153f81501ca757",
  "patches": [
   [
    10992,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RelativeOutput\">StacksCP30RelativeOutput</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RelativeOutput\">StacksCP30RelativeOutput</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDC\"><code>0FDC</code></a>]"
   ],
   [
    14646,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30FiniteOutputCriterion\">StacksCP30FiniteOutputCriterion</a>Tag , Lemma 15.76.2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30FiniteOutputCriterion\">StacksCP30FiniteOutputCriterion</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0658\"><code>0658</code></a>, Lemma 15.76.2]"
   ]
  ]
 },
 "sources/cp30_fixed_reference_cone_budget_bridge/index.html": {
  "sha256": "cc7e1df1bf4de4e3d2520f9b48f00ca0aad5830d986108e16c327ae49bab9a1c",
  "sourcePath": "sources/cp30_fixed_reference_cone_budget_bridge.tex",
  "sourceSHA256": "a01571145a0562f5c8e5536b1b531adfac2e0a453d96cc6f01e2868b54236e28",
  "patches": [
   [
    13614,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RelativeOutput\">StacksCP30RelativeOutput</a>Tag , Lemma 36.11.8]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RelativeOutput\">StacksCP30RelativeOutput</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDC\"><code>0FDC</code></a>, Lemma 36.11.8]"
   ]
  ]
 },
 "sources/cp30_global_complete_output_gluing/index.html": {
  "sha256": "65504169ab754e7dc4e18a61bed84de777ed846bdd3659c1013190a3e091df34",
  "sourcePath": "sources/cp30_global_complete_output_gluing.tex",
  "sourceSHA256": "9987650cfdaa6fdd24abfa0d17adbf517e1f81f45b6bb735a1ad481b2b160130",
  "patches": [
   [
    9861,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/00MA\"><code>00MA</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/00MB\"><code>00MB</code></a>]"
   ],
   [
    11323,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AUW\"><code>0AUW</code></a>]"
   ],
   [
    29146,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>]"
   ],
   [
    29678,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02O5\"><code>02O5</code></a>]"
   ],
   [
    30406,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30ArithmeticGluing\">StacksCP30ArithmeticGluing</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02KH\"><code>02KH</code></a>]"
   ]
  ]
 },
 "sources/cp30_native_kernel_refinement_comparison/index.html": {
  "sha256": "82f30b4aaa45aaa34ad4e585aec903c6c08ba40946e761124e3f619053cd3fd6",
  "sourcePath": "sources/cp30_native_kernel_refinement_comparison.tex",
  "sourceSHA256": "6bc036238bae2c10ef80d369808f0e06440b4b16db3e0eb4a038887fccbf0c30",
  "patches": [
   [
    10512,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-Stacks\">Stacks</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-Stacks\">Stacks</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02O6\"><code>02O6</code></a>]"
   ],
   [
    11090,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointSupport\">StacksCP30PointSupport</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointSupport\">StacksCP30PointSupport</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/066Z\"><code>066Z</code></a>]"
   ],
   [
    11625,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ],
   [
    13436,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    17340,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27PowerCentreLocalGeometry\">StacksCP27PowerCentreLocalGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27PowerCentreLocalGeometry\">StacksCP27PowerCentreLocalGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BVA\"><code>0BVA</code></a>]"
   ],
   [
    17535,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0C08\"><code>0C08</code></a>]"
   ],
   [
    17995,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BRT\"><code>0BRT</code></a>]"
   ],
   [
    18978,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0E9J\"><code>0E9J</code></a>]"
   ],
   [
    19501,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0BQZ\"><code>0BQZ</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0BR0\"><code>0BR0</code></a>]"
   ],
   [
    21019,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tags , , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0ATX\"><code>0ATX</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0ATY\"><code>0ATY</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0AWG\"><code>0AWG</code></a>]"
   ],
   [
    21746,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0A9Q\"><code>0A9Q</code></a>]"
   ],
   [
    35518,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    35708,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08HY\"><code>08HY</code></a>]"
   ],
   [
    36604,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AAB\"><code>0AAB</code></a>]"
   ],
   [
    36756,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B6S\"><code>0B6S</code></a>]"
   ],
   [
    37004,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CentreDuality\">StacksCP29CentreDuality</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B6J\"><code>0B6J</code></a>]"
   ]
  ]
 },
 "sources/cp30_nonconstant_graph_calibration/index.html": {
  "sha256": "8a0fe10a7e973e4b49d3d2d1acf86e66bd9cdc7192fe9bdd147919cc9bab1316",
  "sourcePath": "sources/cp30_nonconstant_graph_calibration.tex",
  "sourceSHA256": "4ab5a520c37642c2f79e43fa5779c264de75a6be5e36e902eaa11ca92a2e23e4",
  "patches": [
   [
    15232,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RegularityBudget\">StacksCP30RegularityBudget</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RegularityBudget\">StacksCP30RegularityBudget</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XS\"><code>01XS</code></a>]"
   ]
  ]
 },
 "sources/cp30_perfect_polynomial_determinant_datum/index.html": {
  "sha256": "dc92d527cca58c34d2a294faa675fb933bb1408952f64abfbd6f6a164ce3253b",
  "sourcePath": "sources/cp30_perfect_polynomial_determinant_datum.tex",
  "sourceSHA256": "04ae469aa75368ae9b4a32d4d18585537eebc31749664fa411cd54de522d2b07",
  "patches": [
   [
    6967,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    18366,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ExactNormPolynomial\">StacksR11ExactNormPolynomial</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ExactNormPolynomial\">StacksR11ExactNormPolynomial</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEM\"><code>0BEM</code></a>]"
   ],
   [
    40781,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0E9J\"><code>0E9J</code></a>]"
   ]
  ]
 },
 "sources/cp30_point_refinement_uniform_costs/index.html": {
  "sha256": "90dbaa5a7a9bed5c9ade4447eaa8c754009ae88c80adad14326444cc6487a541",
  "sourcePath": "sources/cp30_point_refinement_uniform_costs.tex",
  "sourceSHA256": "36efac2b834dbdf3f6af5e37190f455b757eb84e084f7ee4db9279a1bfa79292",
  "patches": [
   [
    8495,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointGeometry\">StacksCP30PointGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointGeometry\">StacksCP30PointGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00OP\"><code>00OP</code></a>]"
   ],
   [
    8665,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointGeometry\">StacksCP30PointGeometry</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointGeometry\">StacksCP30PointGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00NU\"><code>00NU</code></a>]"
   ],
   [
    9836,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0E9J\"><code>0E9J</code></a>]"
   ],
   [
    17036,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    19025,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP27RegularCentreTests\">StacksCP27RegularCentreTests</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0C08\"><code>0C08</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0AAB\"><code>0AAB</code></a>]"
   ],
   [
    20079,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP24RefinementOutputs\">StacksCP24RefinementOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0805\"><code>0805</code></a>]"
   ],
   [
    25164,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CurveCost\">StacksCP29CurveCost</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CurveCost\">StacksCP29CurveCost</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0AGA\"><code>0AGA</code></a>]"
   ]
  ]
 },
 "sources/cp30_point_supported_full_annihilation/index.html": {
  "sha256": "0de2f06560a11303ef3f3a2caf7ac2560ac7bd3d3d6f3cbade88251baa502303",
  "sourcePath": "sources/cp30_point_supported_full_annihilation.tex",
  "sourceSHA256": "190800c66e84be4bee2b5cd616531472f350b2b5eebd19f22a1788f25a0e2bc8",
  "patches": [
   [
    7639,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointSupport\">StacksCP30PointSupport</a>Lemma 15.76.14, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointSupport\">StacksCP30PointSupport</a> Lemma 15.76.14, Tag <a href=\"https://stacks.math.columbia.edu/tag/066Z\"><code>066Z</code></a>]"
   ],
   [
    8570,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointSupport\">StacksCP30PointSupport</a>Lemma 30.10.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointSupport\">StacksCP30PointSupport</a> Lemma 30.10.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/01Y9\"><code>01Y9</code></a>]"
   ],
   [
    14771,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11VerticalJets\">StacksR11VerticalJets</a>Lemma 10.106.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11VerticalJets\">StacksR11VerticalJets</a> Lemma 10.106.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/00NO\"><code>00NO</code></a>]"
   ],
   [
    15110,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a>Lemma 31.33.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a> Lemma 31.33.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/02OS\"><code>02OS</code></a>]"
   ],
   [
    15481,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a>Lemma 10.106.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a> Lemma 10.106.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/00NU\"><code>00NU</code></a>]"
   ],
   [
    16040,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a>Lemma 31.33.13, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15RelativeRegularDNC\">StacksCP15RelativeRegularDNC</a> Lemma 31.33.13, Tag <a href=\"https://stacks.math.columbia.edu/tag/02NS\"><code>02NS</code></a>]"
   ]
  ]
 },
 "sources/cp30_regularity_complete_output_budgets/index.html": {
  "sha256": "22b6ed20f8600560b305a15094ee7fb893c5b5a1ddc2aef3ac640f9b0aee90ac",
  "sourcePath": "sources/cp30_regularity_complete_output_budgets.tex",
  "sourceSHA256": "35e73fcf821229350c2da04cbf02930539ce5f86aa5080877f30525decf8e355",
  "patches": [
   [
    8275,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RegularityBudget\">StacksCP30RegularityBudget</a>Tag , Lemma 30.8.1]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RegularityBudget\">StacksCP30RegularityBudget</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/01XS\"><code>01XS</code></a>, Lemma 30.8.1]"
   ],
   [
    14534,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RegularityBudget\">StacksCP30RegularityBudget</a>Tags , , , Lemmas 33.35.10–33.35.12]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RegularityBudget\">StacksCP30RegularityBudget</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/08A6\"><code>08A6</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/08A7\"><code>08A7</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/08A8\"><code>08A8</code></a>, Lemmas 33.35.10–33.35.12]"
   ]
  ]
 },
 "sources/cp30_relative_bounded_complete_outputs/index.html": {
  "sha256": "b0768af5598c5cb96e7a48768660cb4b9ef905ccbaf215dcc74bc680acb1a811",
  "sourcePath": "sources/cp30_relative_bounded_complete_outputs.tex",
  "sourceSHA256": "0ccfef3c61240048e17ca2cc27ba6db17d9e5b087fb26b94df537b2ba35a935a",
  "patches": [
   [
    8383,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RelativeOutput\">StacksCP30RelativeOutput</a>Section 26.24, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RelativeOutput\">StacksCP30RelativeOutput</a> Section 26.24, Tag <a href=\"https://stacks.math.columbia.edu/tag/01LA\"><code>01LA</code></a>]"
   ],
   [
    17402,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30DerivedTelescope\">StacksCP30DerivedTelescope</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30DerivedTelescope\">StacksCP30DerivedTelescope</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0949\"><code>0949</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/090Z\"><code>090Z</code></a>]"
   ],
   [
    18637,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RelativeOutput\">StacksCP30RelativeOutput</a>Tag , Lemma 36.11.8]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RelativeOutput\">StacksCP30RelativeOutput</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDC\"><code>0FDC</code></a>, Lemma 36.11.8]"
   ],
   [
    23594,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RelativeOutput\">StacksCP30RelativeOutput</a>Tag , Lemma 15.123.2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30RelativeOutput\">StacksCP30RelativeOutput</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FJH\"><code>0FJH</code></a>, Lemma 15.123.2]"
   ]
  ]
 },
 "sources/cp30_restriction_kernel_cost_descent/index.html": {
  "sha256": "809b55f7c2827b08f7852aaa633d84e4e0e4530ffa33d145677bbd17d8c734bd",
  "sourcePath": "sources/cp30_restriction_kernel_cost_descent.tex",
  "sourceSHA256": "e4c6792380cb7f668e8f804015a964972216bfcf15db7ec919ac8c1dc5dc0fd4",
  "patches": [
   [
    8312,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointGeometry\">StacksCP30PointGeometry</a>Proposition 30.19.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointGeometry\">StacksCP30PointGeometry</a> Proposition 30.19.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/02O5\"><code>02O5</code></a>]"
   ],
   [
    10425,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29ExceptionalOutputs\">StacksCP29ExceptionalOutputs</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    14028,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CurveCost\">StacksCP29CurveCost</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29CurveCost\">StacksCP29CurveCost</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0AGA\"><code>0AGA</code></a>]"
   ],
   [
    16882,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0E9J\"><code>0E9J</code></a>]"
   ]
  ]
 },
 "sources/cp30_restriction_kernel_secondary_todd/index.html": {
  "sha256": "539e51a0fd58f5e2e2641fd7bff2d1778149f19eab2fa8c984d0815cbf738e73",
  "sourcePath": "sources/cp30_restriction_kernel_secondary_todd.tex",
  "sourceSHA256": "a351b827257e837c23090255f7423df035143a7958ad1045be4067bcc2636c6a",
  "patches": [
   [
    7123,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointSupport\">StacksCP30PointSupport</a>Lemma 15.76.14, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointSupport\">StacksCP30PointSupport</a> Lemma 15.76.14, Tag <a href=\"https://stacks.math.columbia.edu/tag/066Z\"><code>066Z</code></a>]"
   ],
   [
    7323,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointSupport\">StacksCP30PointSupport</a>Lemma 30.10.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30PointSupport\">StacksCP30PointSupport</a> Lemma 30.10.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/01Y9\"><code>01Y9</code></a>]"
   ],
   [
    12177,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.36.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.36.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>]"
   ],
   [
    12443,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Proposition 36.37.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Proposition 36.37.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ],
   [
    25076,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a>Lemma 31.22.12, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP29RegularCurveModels\">StacksCP29RegularCurveModels</a> Lemma 31.22.12, Tag <a href=\"https://stacks.math.columbia.edu/tag/0E9J\"><code>0E9J</code></a>]"
   ]
  ]
 },
 "sources/cp30_thick_cartier_tower_outputs/index.html": {
  "sha256": "7de6c0b929653398f93885446c6a8f0ee5650f27472d0b08d5fa5dec0c66cd0a",
  "sourcePath": "sources/cp30_thick_cartier_tower_outputs.tex",
  "sourceSHA256": "f9e524177436b3fa7389d12ef4b96f2e238306dd56aa0a2415b2201c651080a3",
  "patches": [
   [
    16542,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30DerivedTelescope\">StacksCP30DerivedTelescope</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30DerivedTelescope\">StacksCP30DerivedTelescope</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/090Z\"><code>090Z</code></a>]"
   ],
   [
    16756,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30DerivedTelescope\">StacksCP30DerivedTelescope</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP30DerivedTelescope\">StacksCP30DerivedTelescope</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0949\"><code>0949</code></a>]"
   ]
  ]
 },
 "sources/cp31_auxiliary_flag_refinement_comparison/index.html": {
  "sha256": "d0edb3a7815250330705e9fb097cb1a6e5a7b5070dd61cd82dfbf112f03628a8",
  "sourcePath": "sources/cp31_auxiliary_flag_refinement_comparison.tex",
  "sourceSHA256": "a310af50e8304040d7524a0f33fb68ee310d40acf8e0a719c9a8d6a55f19a2b9",
  "patches": [
   [
    8896,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    11349,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-Stacks\">Stacks</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-Stacks\">Stacks</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0805\"><code>0805</code></a>]"
   ]
  ]
 },
 "sources/cp31_finite_proper_output_construction/index.html": {
  "sha256": "1807b48d91c34acdd159462f50d1697f28a0f1752cb52b0e53d800560d161990",
  "sourcePath": "sources/cp31_finite_proper_output_construction.tex",
  "sourceSHA256": "d5b40d9a6cf0357c4803f0d317bece524ecd0979804c260aa6c8dc988917324a",
  "patches": [
   [
    14540,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31ProperOutputConstruction\">StacksCP31ProperOutputConstruction</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31ProperOutputConstruction\">StacksCP31ProperOutputConstruction</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02LS\"><code>02LS</code></a>]"
   ]
  ]
 },
 "sources/cp31_general_centre_top_measure_vanishing/index.html": {
  "sha256": "ea5f64c16246723c291462603c3ea2b4c17f50ecb5fb6ebdee0e9964ce61ef2b",
  "sourcePath": "sources/cp31_general_centre_top_measure_vanishing.tex",
  "sourceSHA256": "80986600357edab6a5d08c2c754bf5b159de2b0377ecccd71a22c35d3b097761",
  "patches": [
   [
    8125,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryLines\">StacksCP15BoundaryLines</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP15BoundaryLines\">StacksCP15BoundaryLines</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>]"
   ],
   [
    12380,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEM\"><code>0BEM</code></a>]"
   ],
   [
    12776,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP19ExcessAmple\">StacksCP19ExcessAmple</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEN\"><code>0BEN</code></a>]"
   ],
   [
    13162,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP16NumericalPairings\">StacksCP16NumericalPairings</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEP\"><code>0BEP</code></a>]"
   ]
  ]
 },
 "sources/cp31_intrinsic_complete_output_categories/index.html": {
  "sha256": "abe69bf8620c2ee71ac9e2ca0f5dc9b5a31dfa8d7ca1fdf43dbc229a21b5e06d",
  "sourcePath": "sources/cp31_intrinsic_complete_output_categories.tex",
  "sourceSHA256": "b4ef696b907571551058ee6397158ec46f00381fd58da42531c6a27552991b4e",
  "patches": [
   [
    11740,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31ProperOutputConstruction\">StacksCP31ProperOutputConstruction</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31ProperOutputConstruction\">StacksCP31ProperOutputConstruction</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02LS\"><code>02LS</code></a>]"
   ],
   [
    21238,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31IntrinsicOutputSystems\">StacksCP31IntrinsicOutputSystems</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31IntrinsicOutputSystems\">StacksCP31IntrinsicOutputSystems</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00O7\"><code>00O7</code></a>]"
   ],
   [
    23896,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31IntrinsicOutputSystems\">StacksCP31IntrinsicOutputSystems</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31IntrinsicOutputSystems\">StacksCP31IntrinsicOutputSystems</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/019A\"><code>019A</code></a>]"
   ],
   [
    24203,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31IntrinsicOutputSystems\">StacksCP31IntrinsicOutputSystems</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31IntrinsicOutputSystems\">StacksCP31IntrinsicOutputSystems</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/019C\"><code>019C</code></a>]"
   ]
  ]
 },
 "sources/cp31_normal_lift_window_refinement/index.html": {
  "sha256": "bfe495b80672c949a3d971c3c157014679feff562282dc97c995439a78a8deca",
  "sourcePath": "sources/cp31_normal_lift_window_refinement.tex",
  "sourceSHA256": "5e1b855f50ef9e22962b64bc40c52200446566b5269c9d7a3ad35c11403171fa",
  "patches": [
   [
    33806,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31NormalLift\">StacksCP31NormalLift</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31NormalLift\">StacksCP31NormalLift</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BS6\"><code>0BS6</code></a>]"
   ]
  ]
 },
 "sources/cp32_point_cone_generation_budgets/index.html": {
  "sha256": "0d285825f51cb2720a14e7e2f453f837248103a3ca460911093667a847f35bc6",
  "sourcePath": "sources/cp32_point_cone_generation_budgets.tex",
  "sourceSHA256": "b8e710afe06fdbdda827767b6cec3fdee0be0d13f0f13d825c4b2015d09c66d5",
  "patches": [
   [
    20034,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31IntrinsicOutputSystems\">StacksCP31IntrinsicOutputSystems</a>Tag , Proposition 10.110.1]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP31IntrinsicOutputSystems\">StacksCP31IntrinsicOutputSystems</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00O7\"><code>00O7</code></a>, Proposition 10.110.1]"
   ]
  ]
 },
 "sources/cp33_ideal_power_duality_multiplication/index.html": {
  "sha256": "59f00b41119ecff56f8904c20abda8f72abd8e6541c183c71b7cdbe26e6594c6",
  "sourcePath": "sources/cp33_ideal_power_duality_multiplication.tex",
  "sourceSHA256": "0bb7409afacae89f3702628a5cd9632827d7a2965a88f61e9fd00a7efee61455",
  "patches": [
   [
    19023,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0AGS\"><code>0AGS</code></a>]"
   ],
   [
    19559,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0BR0\"><code>0BR0</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0A9W\"><code>0A9W</code></a>]"
   ],
   [
    22920,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0GEW\"><code>0GEW</code></a>]"
   ],
   [
    33749,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    34181,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BZG\"><code>0BZG</code></a>]"
   ],
   [
    34369,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP33IdealPowerMultiplication\">StacksCP33IdealPowerMultiplication</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B6J\"><code>0B6J</code></a>]"
   ]
  ]
 },
 "sources/deligne_square_line_norm/index.html": {
  "sha256": "2ddef36f88b97933c02ac6a7c74a3ac0f19b36dd281b151d4c43a6bc567ada7c",
  "sourcePath": "sources/deligne_square_line_norm.tex",
  "sourceSHA256": "03fdb3fdcf87e1f1fef415dd56be9b1408c89bd3edffc048ef3efa613172d02d",
  "patches": [
   [
    23920,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11Curve\">StacksR11Curve</a>Lemma 53.5.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11Curve\">StacksR11Curve</a> Lemma 53.5.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BS6\"><code>0BS6</code></a>]"
   ],
   [
    33945,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 30.8.4, Tag , n=1 and twists 0,2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>, n=1 and twists 0,2]"
   ]
  ]
 },
 "sources/divisorial_full_k1_graph/index.html": {
  "sha256": "bbcb0e260fe53b3ba9bf5b720d6c5184ad4de9873d202a3f36090ad90efffa29",
  "sourcePath": "sources/divisorial_full_k1_graph.tex",
  "sourceSHA256": "a315d633707b23d8a5866545f7fcb0822cc6bcb00d35b19f34aaee5fad4c1040",
  "patches": [
   [
    8727,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SurfaceCost\">StacksR11SurfaceCost</a>Lemma 10.157.6(2), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SurfaceCost\">StacksR11SurfaceCost</a> Lemma 10.157.6(2), Tag <a href=\"https://stacks.math.columbia.edu/tag/031T\"><code>031T</code></a>]"
   ],
   [
    9300,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SurfaceCost\">StacksR11SurfaceCost</a>Lemma 33.9.3(8), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SurfaceCost\">StacksR11SurfaceCost</a> Lemma 33.9.3(8), Tag <a href=\"https://stacks.math.columbia.edu/tag/0BUG\"><code>0BUG</code></a>]"
   ]
  ]
 },
 "sources/dominant_curve_product_comparison/index.html": {
  "sha256": "1125cf60843d01bbf2dda039fcd4672348ee541806faeadf10e2c16a6404b813",
  "sourcePath": "sources/dominant_curve_product_comparison.tex",
  "sourceSHA256": "93e8631632e527dad25d469b2c3138e964d9ddba6834970f1dc915a036fb7378",
  "patches": [
   [
    8883,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DominantProducts\">StacksR11DominantProducts</a>Lemma 42.41.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DominantProducts\">StacksR11DominantProducts</a> Lemma 42.41.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BFI\"><code>0BFI</code></a>]"
   ],
   [
    9142,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DominantProducts\">StacksR11DominantProducts</a>Lemma 33.45.9, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DominantProducts\">StacksR11DominantProducts</a> Lemma 33.45.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BEV\"><code>0BEV</code></a>]"
   ],
   [
    11853,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DominantProducts\">StacksR11DominantProducts</a>Definition 42.24.1, Section 42.24, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DominantProducts\">StacksR11DominantProducts</a> Definition 42.24.1, Section 42.24, Tag <a href=\"https://stacks.math.columbia.edu/tag/02SI\"><code>02SI</code></a>]"
   ]
  ]
 },
 "sources/elliptic_acyclic_determinant_norm/index.html": {
  "sha256": "fe3eda9e1be5503bfc76187e27baffa888cf7852d2c772d9a6e8357eae9dfdf2",
  "sourcePath": "sources/elliptic_acyclic_determinant_norm.tex",
  "sourceSHA256": "065aa1d2f6174448a35d22b915e585fda985ee454eb763b13875e158aff5c435",
  "patches": [
   [
    14453,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Lemma 36.30.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Lemma 36.30.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A1H\"><code>0A1H</code></a>]"
   ],
   [
    19919,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Section 15.124, Tag , definition preceding Lemma 15.124.1]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Section 15.124, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FJI\"><code>0FJI</code></a>, definition preceding Lemma 15.124.1]"
   ]
  ]
 },
 "sources/exceptional_model_products/index.html": {
  "sha256": "dd98698b40ecc763b2475a44eb0529325a274c02c2e6bffd75f669a325a9e5f8",
  "sourcePath": "sources/exceptional_model_products.tex",
  "sourceSHA256": "e79b1b592ce2f73c6851f96bb616b8d47a89d3f602e92fd1788df8f92c056e24",
  "patches": [
   [
    11937,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 36.22.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 36.22.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ]
  ]
 },
 "sources/fermat_unit_cones/index.html": {
  "sha256": "669254893c2af00f4165783473201cfb8498b4803abbc56e4dddc404a19d7e3b",
  "sourcePath": "sources/fermat_unit_cones.tex",
  "sourceSHA256": "f26ea475dcadedcc1a969683eb36e24cd4e035525f0f866e88f2799db2538987",
  "patches": [
   [
    18625,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SupSerreNorms\">StacksR11SupSerreNorms</a>Lemma 30.8.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SupSerreNorms\">StacksR11SupSerreNorms</a> Lemma 30.8.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XT\"><code>01XT</code></a>]"
   ],
   [
    22269,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11C2FormalModels\">StacksR11C2FormalModels</a>Lemma 10.157.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11C2FormalModels\">StacksR11C2FormalModels</a> Lemma 10.157.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/031S\"><code>031S</code></a>]"
   ],
   [
    22508,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a>Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0AWX\"><code>0AWX</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/0BJJ\"><code>0BJJ</code></a>]"
   ],
   [
    32741,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SupSerreNorms\">StacksR11SupSerreNorms</a>Lemma 30.8.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SupSerreNorms\">StacksR11SupSerreNorms</a> Lemma 30.8.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XT\"><code>01XT</code></a>]"
   ],
   [
    35817,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a>Lemma 15.24.18, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a> Lemma 15.24.18, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AVB\"><code>0AVB</code></a>]"
   ],
   [
    36207,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a>Lemma 30.20.9, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a> Lemma 30.20.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/02V7\"><code>02V7</code></a>]"
   ],
   [
    41080,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11PlaneUnitCones\">StacksR11PlaneUnitCones</a>Lemmas 48.14.1 and 48.14.2, Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11PlaneUnitCones\">StacksR11PlaneUnitCones</a> Lemmas 48.14.1 and 48.14.2, Tags <a href=\"https://stacks.math.columbia.edu/tag/0B4B\"><code>0B4B</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/0AA4\"><code>0AA4</code></a>]"
   ],
   [
    42368,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SupSerreNorms\">StacksR11SupSerreNorms</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SupSerreNorms\">StacksR11SupSerreNorms</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ],
   [
    49632,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Lemma 36.30.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Lemma 36.30.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A1H\"><code>0A1H</code></a>]"
   ]
  ]
 },
 "sources/finite_chow_pushforward/index.html": {
  "sha256": "e8f14c921106764023675e86e523e35d9ea70a622e2704db36420ce691e20449",
  "sourcePath": "sources/finite_chow_pushforward.tex",
  "sourceSHA256": "e7e6ebd0b70d8c3cf22b1a9518949c5e2a379e1a8757582576aab76e521ed025",
  "patches": [
   [
    13882,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a>Section 42.53 and Lemma 42.55.3, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a> Section 42.53 and Lemma 42.55.3, Tags <a href=\"https://stacks.math.columbia.edu/tag/0FBG\"><code>0FBG</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0FEG\"><code>0FEG</code></a>]"
   ],
   [
    15244,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteChow\">StacksR11FiniteChow</a>Definition 42.33.1 and Lemma 42.50.4, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteChow\">StacksR11FiniteChow</a> Definition 42.33.1 and Lemma 42.50.4, Tags <a href=\"https://stacks.math.columbia.edu/tag/0B75\"><code>0B75</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0FB0\"><code>0FB0</code></a>]"
   ],
   [
    17921,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteChow\">StacksR11FiniteChow</a>Sections 42.50 and 42.52, and Remark 42.56.11, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteChow\">StacksR11FiniteChow</a> Sections 42.50 and 42.52, and Remark 42.56.11, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FET\"><code>0FET</code></a>]"
   ],
   [
    18434,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteChow\">StacksR11FiniteChow</a>Lemma 42.44.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteChow\">StacksR11FiniteChow</a> Lemma 42.44.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FA9\"><code>0FA9</code></a>]"
   ],
   [
    21234,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteChow\">StacksR11FiniteChow</a>Lemma 42.36.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteChow\">StacksR11FiniteChow</a> Lemma 42.36.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02TX\"><code>02TX</code></a>]"
   ]
  ]
 },
 "sources/finite_etale/index.html": {
  "sha256": "7198ba8a528a8c1323a0de0c9ac96f816db9cc70b28dc3b3cf3134d2308fb634",
  "sourcePath": "sources/finite_etale.tex",
  "sourceSHA256": "9d0d316d2c4679b2484571654a1610784b2aa19d81132483adb6fda3b161c5d5",
  "patches": [
   [
    18609,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteEtale\">StacksR11FiniteEtale</a>Tag , Lemma 58.5.2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteEtale\">StacksR11FiniteEtale</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BN9\"><code>0BN9</code></a>, Lemma 58.5.2]"
   ],
   [
    18872,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteEtale\">StacksR11FiniteEtale</a>Tag , Lemma 41.18.3]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteEtale\">StacksR11FiniteEtale</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/04HN\"><code>04HN</code></a>, Lemma 41.18.3]"
   ],
   [
    27509,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteEtale\">StacksR11FiniteEtale</a>Tag , Lemma 92.8.4(5)]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11FiniteEtale\">StacksR11FiniteEtale</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08R2\"><code>08R2</code></a>, Lemma 92.8.4(5)]"
   ]
  ]
 },
 "sources/finite_flat_rr_descent/index.html": {
  "sha256": "b58719551c49c33dfd29a8ea2f43be0766e8309a69105daa9a3c8f157c1ba04d",
  "sourcePath": "sources/finite_flat_rr_descent.tex",
  "sourceSHA256": "f7e42dbf112a9c5bc9a18ba6b4b07ab658bd235fe253e99ef87ffac07aa9d064",
  "patches": [
   [
    13614,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Tag , Lemma 36.30.4]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>, Lemma 36.30.4]"
   ],
   [
    14027,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Tag , Lemma 36.22.5]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>, Lemma 36.22.5]"
   ]
  ]
 },
 "sources/finite_place_relative_rr/index.html": {
  "sha256": "37ebf3aba3604ad5e99a8ad8a0597d0cb94f6ecdaaa8abfb2efdb5429247123d",
  "sourcePath": "sources/finite_place_relative_rr.tex",
  "sourceSHA256": "23bd02e42cf856de0fb5ef7dd1fd421ad2d83b00bea4fa7aa70bc9cdbaed00b2",
  "patches": [
   [
    9840,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10Chow\">StacksR10Chow</a>Tag , Lemma 42.56.9]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10Chow\">StacksR10Chow</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FER\"><code>0FER</code></a>, Lemma 42.56.9]"
   ],
   [
    17829,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10FiniteSecondaryRR\">StacksR10FiniteSecondaryRR</a>Tag , Lemma 92.20.3]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10FiniteSecondaryRR\">StacksR10FiniteSecondaryRR</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/08T4\"><code>08T4</code></a>, Lemma 92.20.3]"
   ]
  ]
 },
 "sources/fixed_embedding_continuous_determinant/index.html": {
  "sha256": "a7cba8a785e2ab2cffdf44455577b79a957d9d0cf094743e6736177b768b1c63",
  "sourcePath": "sources/fixed_embedding_continuous_determinant.tex",
  "sourceSHA256": "3285e4172836496f94570be0811353363523c5e26f12b88683887295399309a1",
  "patches": [
   [
    17429,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12AdmissibleDNC\">StacksCP12AdmissibleDNC</a>Lemma 37.17.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12AdmissibleDNC\">StacksCP12AdmissibleDNC</a> Lemma 37.17.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FUT\"><code>0FUT</code></a>]"
   ],
   [
    32550,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4(1), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4(1), Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    32894,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Proposition 36.37.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Proposition 36.37.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ]
  ]
 },
 "sources/fixed_embedding_smooth_projective_class/index.html": {
  "sha256": "2e14937dc6d094534ad3b5e22cd8bc6a6e13634e5e115119450c9a601ea35019",
  "sourcePath": "sources/fixed_embedding_smooth_projective_class.tex",
  "sourceSHA256": "9530eda46591779eaa3598fb1dd4c60d5793881f58f45455381ccef18e904c0a",
  "patches": [
   [
    8552,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12FixedEmbedding\">StacksCP12FixedEmbedding</a>Lemma 31.23.11, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12FixedEmbedding\">StacksCP12FixedEmbedding</a> Lemma 31.23.11, Tag <a href=\"https://stacks.math.columbia.edu/tag/067U\"><code>067U</code></a>]"
   ],
   [
    8807,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12FixedEmbedding\">StacksCP12FixedEmbedding</a>Lemma 29.35.17, Tag ; Lemma 10.139.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12FixedEmbedding\">StacksCP12FixedEmbedding</a> Lemma 29.35.17, Tag <a href=\"https://stacks.math.columbia.edu/tag/06AA\"><code>06AA</code></a>; Lemma 10.139.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/06A8\"><code>06A8</code></a>]"
   ]
  ]
 },
 "sources/formal_normal_tube/index.html": {
  "sha256": "bcfedc2e9f15f7a4cb3747abaaf36689bae5a8e759a27fde0abc41b2f381b7b9",
  "sourcePath": "sources/formal_normal_tube.tex",
  "sourceSHA256": "22df77f68ab3e06298aac6f7850faad75666d7de455c9d8eef4966245250a76c",
  "patches": [
   [
    8064,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP10Regularization\">StacksCP10Regularization</a>Lemma 37.17.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP10Regularization\">StacksCP10Regularization</a> Lemma 37.17.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FUE\"><code>0FUE</code></a>]"
   ]
  ]
 },
 "sources/formal_projective_cone_additivity/index.html": {
  "sha256": "c7d51f239ae9f2af9bf33360a1374f34544cfbe6b467e36ba348edea0b1a7509",
  "sourcePath": "sources/formal_projective_cone_additivity.tex",
  "sourceSHA256": "62328db606920b5243519fa1b0f0a5dd4dda5157974c70ea3c702cd41b5793f6",
  "patches": [
   [
    9834,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Proposition 36.37.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Proposition 36.37.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ]
  ]
 },
 "sources/formal_projective_model_rr/index.html": {
  "sha256": "91a32ea39a34f33a7f0d5cf12b7a984b89707be508b9266a4825f75b8be34da7",
  "sourcePath": "sources/formal_projective_model_rr.tex",
  "sourceSHA256": "ce3ad32eb75c0c163a9372fa954e877fec6a2ab55880e0321b62ecaccb14dc93",
  "patches": [
   [
    16138,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.36.2 and Proposition 36.37.5, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.36.2 and Proposition 36.37.5, Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ],
   [
    16500,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    18633,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemmas 36.22.1 and 36.22.5, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemmas 36.22.1 and 36.22.5, Tags <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    29593,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemmas 15.22.10 and 15.26.6, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemmas 15.22.10 and 15.26.6, Tags <a href=\"https://stacks.math.columbia.edu/tag/0539\"><code>0539</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/053E\"><code>053E</code></a>]"
   ],
   [
    30267,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 30.5.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 30.5.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02KH\"><code>02KH</code></a>]"
   ],
   [
    31801,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/formal_projective_relative_torsion/index.html": {
  "sha256": "b6b09951edead67eccc627e1789a550ece10bc871743c3658bb6a606db7fc609",
  "sourcePath": "sources/formal_projective_relative_torsion.tex",
  "sourceSHA256": "881652b9f707e9d1c41dbb2dbad5b7702c2c658878577a91cb9caceaee05e93f",
  "patches": [
   [
    7219,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a>Lemma 30.16.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a> Lemma 30.16.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02O1\"><code>02O1</code></a>]"
   ],
   [
    7461,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    10160,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Tags <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ],
   [
    23731,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SupSerreNorms\">StacksR11SupSerreNorms</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SupSerreNorms\">StacksR11SupSerreNorms</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/full_blowup_relative_algebra/index.html": {
  "sha256": "b55bea012bfd5d84a475bd9c93054119645ac3a35534e27ca3038375909c6142",
  "sourcePath": "sources/full_blowup_relative_algebra.tex",
  "sourceSHA256": "64b93d73e6526177a164263199cb959a1583176bdf1cd93a0a5676d9b69cb15f",
  "patches": [
   [
    8620,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10Chow\">StacksR10Chow</a>Lemma 42.56.9, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10Chow\">StacksR10Chow</a> Lemma 42.56.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FER\"><code>0FER</code></a>]"
   ],
   [
    9662,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupRelative\">StacksR11BlowupRelative</a>Lemma 28.23.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupRelative\">StacksR11BlowupRelative</a> Lemma 28.23.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/01PF\"><code>01PF</code></a>]"
   ],
   [
    10491,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupRelative\">StacksR11BlowupRelative</a>Lemma 42.23.6, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupRelative\">StacksR11BlowupRelative</a> Lemma 42.23.6, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDT\"><code>0FDT</code></a>]"
   ]
  ]
 },
 "sources/gamma_filtered_factorization_defect/index.html": {
  "sha256": "de999415d61c223818f0c03739de932433fcfbbaf1291cb4fa9994ea029ebc4b",
  "sourcePath": "sources/gamma_filtered_factorization_defect.tex",
  "sourceSHA256": "a6ab923ae7a1a7b776c650e60b0873aead7ece50ee2e4eeb9d3f237bd079e198",
  "patches": [
   [
    5241,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12RankFiltration\">StacksCP12RankFiltration</a>Lemma 36.38.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12RankFiltration\">StacksCP12RankFiltration</a> Lemma 36.38.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDJ\"><code>0FDJ</code></a>]"
   ]
  ]
 },
 "sources/general_projective_secondary_rr/index.html": {
  "sha256": "8c03fd09c0635ea31e363752ada23750207f039f819db439159e33bb6bebe0c9",
  "sourcePath": "sources/general_projective_secondary_rr.tex",
  "sourceSHA256": "60836109c3d74a9c90d3e84050fc3bcb5c2956f9c6dc818af8a996f7e9b068eb",
  "patches": [
   [
    11679,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a>Lemma 31.22.12, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a> Lemma 31.22.12, Tag <a href=\"https://stacks.math.columbia.edu/tag/0E9J\"><code>0E9J</code></a>]"
   ],
   [
    11919,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a>Proposition 92.14.4, Tag , and Lemma 92.20.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a> Proposition 92.14.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/08SL\"><code>08SL</code></a>, and Lemma 92.20.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/08T4\"><code>08T4</code></a>]"
   ],
   [
    19203,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a>Lemma 92.20.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a> Lemma 92.20.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/08T4\"><code>08T4</code></a>]"
   ]
  ]
 },
 "sources/general_supported_immersion/index.html": {
  "sha256": "84b07ca8e7d5cd215e3a2fb8c9df18cefe8a04f20bdba6ab57f65178f5843024",
  "sourcePath": "sources/general_supported_immersion.tex",
  "sourceSHA256": "939da64538400e6514a6edec7bdda29b27bf1ddb79853a72624f490ac420728b",
  "patches": [
   [
    16579,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a>Tag , Section 42.53, assertions (2)–(8) and their affine proofs]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FBG\"><code>0FBG</code></a>, Section 42.53, assertions (2)–(8) and their affine proofs]"
   ],
   [
    17884,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a>Tag , Lemma 15.32.2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BIQ\"><code>0BIQ</code></a>, Lemma 15.32.2]"
   ],
   [
    18563,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a>Tag , Lemma 10.106.7]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00NU\"><code>00NU</code></a>, Lemma 10.106.7]"
   ],
   [
    20130,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a>Tag , Lemma 37.17.3]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FUT\"><code>0FUT</code></a>, Lemma 37.17.3]"
   ],
   [
    21552,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a>Tag , Lemma 42.55.3, final paragraph of its proof]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DNC\">StacksR11DNC</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FEG\"><code>0FEG</code></a>, Lemma 42.55.3, final paragraph of its proof]"
   ]
  ]
 },
 "sources/generic_derived_anomaly/index.html": {
  "sha256": "99f2522f6239fb22d3ef0fe72ef1e0ffa6b623d0116474eae9142a7da923a537",
  "sourcePath": "sources/generic_derived_anomaly.tex",
  "sourceSHA256": "5a2ba6de3644024df9621942784ab9c5fa108da564128756d982883540c7cc3c",
  "patches": [
   [
    8373,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    9040,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10CurveRR\">StacksR10CurveRR</a>Lemma 36.27.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10CurveRR\">StacksR10CurveRR</a> Lemma 36.27.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A1E\"><code>0A1E</code></a>]"
   ],
   [
    11643,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10GenericDerived\">StacksR10GenericDerived</a>Definition 13.3.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10GenericDerived\">StacksR10GenericDerived</a> Definition 13.3.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/05QK\"><code>05QK</code></a>]"
   ]
  ]
 },
 "sources/global_projective_transfer_obstruction/index.html": {
  "sha256": "1f38b9e2820f87b69bcfb5a3b3740daaa9b85d4753e76daf8e3cd2dbb41b85ac",
  "sourcePath": "sources/global_projective_transfer_obstruction.tex",
  "sourceSHA256": "0f7b807c8c29acae5343fc6975192bd39e3a2abbc287324faa6a8d65f5fa6aa3",
  "patches": [
   [
    14684,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SupSerreNorms\">StacksR11SupSerreNorms</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SupSerreNorms\">StacksR11SupSerreNorms</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ],
   [
    20277,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11GlobalTransfer\">StacksCP11GlobalTransfer</a>Lemma 66.14.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11GlobalTransfer\">StacksCP11GlobalTransfer</a> Lemma 66.14.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/07S7\"><code>07S7</code></a>]"
   ]
  ]
 },
 "sources/good_reduction_determinant_blind_boundary/index.html": {
  "sha256": "2fd87b8481e379597ad6f36f9fc754e72ed15327505694ccdb8809729e278b27",
  "sourcePath": "sources/good_reduction_determinant_blind_boundary.tex",
  "sourceSHA256": "3573fdbc236c68e7ab8f8d2ee8fa3e12f432a4399b59a569ab06fe4c20a64629",
  "patches": [
   [
    23381,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a>Proposition 15.53.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ArithmeticGraph\">StacksR11ArithmeticGraph</a> Proposition 15.53.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/07QW\"><code>07QW</code></a>]"
   ],
   [
    25659,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelInvariants\">StacksR11ModelInvariants</a>Lemma 32.15.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelInvariants\">StacksR11ModelInvariants</a> Lemma 32.15.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0208\"><code>0208</code></a>]"
   ]
  ]
 },
 "sources/good_reduction_torsion_boundary/index.html": {
  "sha256": "4959562b2a417fb8a2fdeaa06e7b9a0c96c5e52bd7fca835d17125c0711bd350",
  "sourcePath": "sources/good_reduction_torsion_boundary.tex",
  "sourceSHA256": "a5c1f8f72b2dc818ea194e144cf4f54a62f9bb61528ec370347e2ea15db2ba50",
  "patches": [
   [
    11497,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 15.123.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 15.123.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>]"
   ],
   [
    13059,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 10.153.9, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 10.153.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/04GM\"><code>04GM</code></a>]"
   ],
   [
    13271,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GoodReductionTorsion\">StacksR11GoodReductionTorsion</a>Lemma 58.9.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GoodReductionTorsion\">StacksR11GoodReductionTorsion</a> Lemma 58.9.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A48\"><code>0A48</code></a>]"
   ],
   [
    16080,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GoodReductionTorsion\">StacksR11GoodReductionTorsion</a>Lemma 59.28.1, Tag ; Lemma 59.28.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GoodReductionTorsion\">StacksR11GoodReductionTorsion</a> Lemma 59.28.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/03PL\"><code>03PL</code></a>; Lemma 59.28.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/040Q\"><code>040Q</code></a>]"
   ]
  ]
 },
 "sources/green_projection_immersion/index.html": {
  "sha256": "0270fe0ed3deeca373e3fd30851f11f8fdb2df52dec8916eed18f7924048609c",
  "sourcePath": "sources/green_projection_immersion.tex",
  "sourceSHA256": "f464e730c5f47b98c90432b1a522adc2c14a409c92ae81628276f2a6c96cc049",
  "patches": [
   [
    10224,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a>Tag , Lemma 37.17.3]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FUT\"><code>0FUT</code></a>, Lemma 37.17.3]"
   ]
  ]
 },
 "sources/gs_cartesian_torsion/index.html": {
  "sha256": "01eb939386a061b3b283d5b8fc20e9e8895c3f33afa2f3fedba4b9c8e1ee6ad7",
  "sourcePath": "sources/gs_cartesian_torsion.tex",
  "sourceSHA256": "8d7f4077995a65ef673914ff345caaa588cd2a0e4c4ef8c7f2ad99bcc792b24b",
  "patches": [
   [
    9459,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GSComparison\">StacksR11GSComparison</a>Lemma 36.22.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GSComparison\">StacksR11GSComparison</a> Lemma 36.22.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    10182,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GSComparison\">StacksR11GSComparison</a>Lemma 92.6.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GSComparison\">StacksR11GSComparison</a> Lemma 92.6.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/08QQ\"><code>08QQ</code></a>]"
   ]
  ]
 },
 "sources/horizontal_trait_curve_graph/index.html": {
  "sha256": "b9e89e281fe94c9c003277f8461442253409237bf91d7f7da1e404ebb2883871",
  "sourcePath": "sources/horizontal_trait_curve_graph.tex",
  "sourceSHA256": "248f0050398b896e9ce25afef4deeb09e392c515a6fcc3f6ad4c59368d53fe1e",
  "patches": [
   [
    10638,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 10.106.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 10.106.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/00NQ\"><code>00NQ</code></a>]"
   ],
   [
    12627,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 10.122.2(6), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 10.122.2(6), Tag <a href=\"https://stacks.math.columbia.edu/tag/00PK\"><code>00PK</code></a>]"
   ],
   [
    13047,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 10.153.9, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 10.153.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/04GM\"><code>04GM</code></a>]"
   ],
   [
    13251,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 10.153.4(3), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 10.153.4(3), Tag <a href=\"https://stacks.math.columbia.edu/tag/04GH\"><code>04GH</code></a>]"
   ],
   [
    22215,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 15.123.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 15.123.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>]"
   ],
   [
    24717,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 33.27.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 33.27.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BXR\"><code>0BXR</code></a>]"
   ],
   [
    25791,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 33.9.3(8), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 33.9.3(8), Tag <a href=\"https://stacks.math.columbia.edu/tag/0BUG\"><code>0BUG</code></a>]"
   ],
   [
    25981,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 37.53.6, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 37.53.6, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AY8\"><code>0AY8</code></a>]"
   ]
  ]
 },
 "sources/integral_relative_nilpotence/index.html": {
  "sha256": "42ad5aa4cbbf04eec510843cd674d220e437c23765fa2ccd5a9eeaae625ee7e0",
  "sourcePath": "sources/integral_relative_nilpotence.tex",
  "sourceSHA256": "988b46b603062dbafc26db2bdcb236f47c3f1fb8d4571d80f28c672f07ccf726",
  "patches": [
   [
    6428,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10Chow\">StacksR10Chow</a>Lemma 42.56.9, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10Chow\">StacksR10Chow</a> Lemma 42.56.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FER\"><code>0FER</code></a>]"
   ],
   [
    8713,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11Nilpotence\">StacksR11Nilpotence</a>Lemma 42.23.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11Nilpotence\">StacksR11Nilpotence</a> Lemma 42.23.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02S9\"><code>02S9</code></a>]"
   ]
  ]
 },
 "sources/local_full_k1_graph/index.html": {
  "sha256": "d3be613596fd84a2131d6fc198bd762ebdb65f0b101292f1c06b3ab8537b6307",
  "sourcePath": "sources/local_full_k1_graph.tex",
  "sourceSHA256": "2edaac89d62bd05010cf92214bea7914eab19b7f617960b2639418c91bbed46b",
  "patches": [
   [
    14421,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11LocalGraph\">StacksR11LocalGraph</a>Lemma 28.23.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11LocalGraph\">StacksR11LocalGraph</a> Lemma 28.23.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/01PF\"><code>01PF</code></a>]"
   ],
   [
    15267,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11LocalGraph\">StacksR11LocalGraph</a>Lemma 36.38.4, Tag ; Lemma 36.11.8, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11LocalGraph\">StacksR11LocalGraph</a> Lemma 36.38.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDI\"><code>0FDI</code></a>; Lemma 36.11.8, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDC\"><code>0FDC</code></a>]"
   ]
  ]
 },
 "sources/model_invariants_curve_transport/index.html": {
  "sha256": "e7712d41e6b984fd3cd82fcba369d4da0d73bbbfa030a516243febc52b39e868",
  "sourcePath": "sources/model_invariants_curve_transport.tex",
  "sourceSHA256": "6c1e048ecc35134cded541b4129db383bf1a4de8d427622afd2d3eb923613698",
  "patches": [
   [
    8992,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelInvariants\">StacksR11ModelInvariants</a>Lemma 32.15.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelInvariants\">StacksR11ModelInvariants</a> Lemma 32.15.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0208\"><code>0208</code></a>]"
   ],
   [
    11362,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelInvariants\">StacksR11ModelInvariants</a>Lemma 33.17.3(1)–(2), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelInvariants\">StacksR11ModelInvariants</a> Lemma 33.17.3(1)–(2), Tag <a href=\"https://stacks.math.columbia.edu/tag/0BFP\"><code>0BFP</code></a>]"
   ],
   [
    12623,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 15.123.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 15.123.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>]"
   ]
  ]
 },
 "sources/model_normalized_determinant/index.html": {
  "sha256": "91e5804b0f2dbc31e2d27c035d80575ab9cafd2daac249c4e558d1b88d4e5bbe",
  "sourcePath": "sources/model_normalized_determinant.tex",
  "sourceSHA256": "437407400962adac0a8074e7f3f3ae7db9dc7a8011f8717f38f367ec416208f4",
  "patches": [
   [
    11542,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Lemma 36.30.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Lemma 36.30.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A1H\"><code>0A1H</code></a>]"
   ]
  ]
 },
 "sources/model_square_cotangent/index.html": {
  "sha256": "29dfc9708835fb730afb44dab59e5ed6410fdbf9416eb9cb13eca81da61a2b63",
  "sourcePath": "sources/model_square_cotangent.tex",
  "sourceSHA256": "e780fec7f567b11ca1b1129f766f7b68e4570b104fb94676b92e5ed7383bfdfd",
  "patches": [
   [
    14856,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a>Section 92.18, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a> Section 92.18, Tag <a href=\"https://stacks.math.columbia.edu/tag/08UQ\"><code>08UQ</code></a>]"
   ],
   [
    15563,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a>Lemma 92.20.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a> Lemma 92.20.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/08T4\"><code>08T4</code></a>]"
   ],
   [
    20397,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a>Lemma 92.14.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a> Lemma 92.14.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/08SJ\"><code>08SJ</code></a>]"
   ],
   [
    25404,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a>Lemma 15.32.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a> Lemma 15.32.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BIQ\"><code>0BIQ</code></a>]"
   ],
   [
    25683,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a>Lemma 31.34.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralCotangent\">StacksR11GeneralCotangent</a> Lemma 31.34.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/080E\"><code>080E</code></a>]"
   ]
  ]
 },
 "sources/model_transition_projectors/index.html": {
  "sha256": "32d433476064ea62e42515457289243bb6586e998e84207a42bb1c79533d4e96",
  "sourcePath": "sources/model_transition_projectors.tex",
  "sourceSHA256": "55e12310f7c342da5f69399870ee9e80af04623c52f89a9741a3d203440b2e72",
  "patches": [
   [
    8720,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 36.22.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 36.22.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ],
   [
    18483,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a>Lemma 15.32.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a> Lemma 15.32.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BIQ\"><code>0BIQ</code></a>]"
   ],
   [
    20266,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/nonreduced_sup_norm/index.html": {
  "sha256": "69274ded28c3bcf580ab72949a83da80299f40ddcd581ae29c52073573e0f395",
  "sourcePath": "sources/nonreduced_sup_norm.tex",
  "sourceSHA256": "04fa19e836e8a4e8585c93cca94fcf5eec45318f50528475725e2f3aa1597310",
  "patches": [
   [
    11574,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11NonreducedNorms\">StacksR11NonreducedNorms</a>Lemma 31.33.2 and Lemma 31.33.4(1)–(2), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11NonreducedNorms\">StacksR11NonreducedNorms</a> Lemma 31.33.2 and Lemma 31.33.4(1)–(2), Tag <a href=\"https://stacks.math.columbia.edu/tag/01OF\"><code>01OF</code></a>]"
   ]
  ]
 },
 "sources/normal_curve_determinant_correction/index.html": {
  "sha256": "748d50d025ef2487b47bf0368c70bf90f62c70c009c849141cfc78dda4507942",
  "sourcePath": "sources/normal_curve_determinant_correction.tex",
  "sourceSHA256": "59ea809da27cae45a8dc4e87d9a1bc6580896baf14ab3a545593024dee60c2df",
  "patches": [
   [
    16589,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Proposition 30.25.4, Tag , with its proof]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Proposition 30.25.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/088C\"><code>088C</code></a>, with its proof]"
   ],
   [
    16834,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Lemma 30.23.1, Tag , with proof]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Lemma 30.23.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/087W\"><code>087W</code></a>, with proof]"
   ],
   [
    17268,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Lemma 10.97.3, Tag , with proof]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Lemma 10.97.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/00MC\"><code>00MC</code></a>, with proof]"
   ],
   [
    18390,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11CurveCohomologyNorms\">StacksR11CurveCohomologyNorms</a>Section 109.19, Lemmas 109.19.1 and 109.19.3, and the representing property after Definition 109.19.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11CurveCohomologyNorms\">StacksR11CurveCohomologyNorms</a> Section 109.19, Lemmas 109.19.1 and 109.19.3, and the representing property after Definition 109.19.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0E6N\"><code>0E6N</code></a>]"
   ],
   [
    18709,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11CurveCohomologyNorms\">StacksR11CurveCohomologyNorms</a>Remark 48.12.5, Tag ; Lemmas 48.12.4, Tag , and 48.7.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11CurveCohomologyNorms\">StacksR11CurveCohomologyNorms</a> Remark 48.12.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B6S\"><code>0B6S</code></a>; Lemmas 48.12.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AAB\"><code>0AAB</code></a>, and 48.7.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B6J\"><code>0B6J</code></a>]"
   ],
   [
    19621,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Lemma 36.30.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Lemma 36.30.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A1H\"><code>0A1H</code></a>]"
   ],
   [
    20505,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a>Lemma 30.20.9, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a> Lemma 30.20.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/02V7\"><code>02V7</code></a>]"
   ],
   [
    25189,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Section 15.124, Tag , definition preceding Lemma 15.124.1]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Section 15.124, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FJI\"><code>0FJI</code></a>, definition preceding Lemma 15.124.1]"
   ]
  ]
 },
 "sources/normal_model_norm_filtration/index.html": {
  "sha256": "de55b1111ceb31706b60b6ebfdb52f4ebf874d9a0faf6b3489741a9bac00d40d",
  "sourcePath": "sources/normal_model_norm_filtration.tex",
  "sourceSHA256": "2d431275e0e2700ee734d3d128cdeabe580bbfbf32b9458b8cc89cd133c6beee",
  "patches": [
   [
    15481,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Lemma 36.30.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Lemma 36.30.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A1H\"><code>0A1H</code></a>]"
   ],
   [
    16247,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a>Lemma 15.24.18, Tag , including its proof]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a> Lemma 15.24.18, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AVB\"><code>0AVB</code></a>, including its proof]"
   ],
   [
    22597,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a>Lemma 33.26.2(4), Tag ; Lemma 33.9.3(8), Tag , with proof]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a> Lemma 33.26.2(4), Tag <a href=\"https://stacks.math.columbia.edu/tag/04L2\"><code>04L2</code></a>; Lemma 33.9.3(8), Tag <a href=\"https://stacks.math.columbia.edu/tag/0BUG\"><code>0BUG</code></a>, with proof]"
   ],
   [
    24134,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a>Lemma 30.20.9, Tag , with its formal-functions proof]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a> Lemma 30.20.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/02V7\"><code>02V7</code></a>, with its formal-functions proof]"
   ],
   [
    25498,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Section 15.124, Tag , definition preceding Lemma 15.124.1]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Section 15.124, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FJI\"><code>0FJI</code></a>, definition preceding Lemma 15.124.1]"
   ]
  ]
 },
 "sources/normalization_conductor_norm/index.html": {
  "sha256": "9c5ec4e5282c2ef3afde550278f6b0d5381b609b6dbe53c3e2a7b33880af7ba1",
  "sourcePath": "sources/normalization_conductor_norm.tex",
  "sourceSHA256": "2c754f20a8288a60d2003ffd2fb5cd84ef816e219cbdbbd95721bf036fa0a118",
  "patches": [
   [
    11798,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11C2FormalModels\">StacksR11C2FormalModels</a>Proposition 15.53.3, Tag ; Lemma 15.53.5, Tag ; Lemma 29.55.11, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11C2FormalModels\">StacksR11C2FormalModels</a> Proposition 15.53.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/07QW\"><code>07QW</code></a>; Lemma 15.53.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/07QV\"><code>07QV</code></a>; Lemma 29.55.11, Tag <a href=\"https://stacks.math.columbia.edu/tag/035S\"><code>035S</code></a>]"
   ],
   [
    12451,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11C2FormalModels\">StacksR11C2FormalModels</a>Lemma 29.45.16, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11C2FormalModels\">StacksR11C2FormalModels</a> Lemma 29.45.16, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B3I\"><code>0B3I</code></a>]"
   ],
   [
    12798,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11C2FormalModels\">StacksR11C2FormalModels</a>Lemma 15.22.10, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11C2FormalModels\">StacksR11C2FormalModels</a> Lemma 15.22.10, Tag <a href=\"https://stacks.math.columbia.edu/tag/0539\"><code>0539</code></a>]"
   ],
   [
    14396,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Lemma 36.30.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Lemma 36.30.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A1H\"><code>0A1H</code></a>]"
   ],
   [
    27346,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11CurveCohomologyNorms\">StacksR11CurveCohomologyNorms</a>Section 109.19, Tag , including the representing property; Remark 48.12.5, Tag ; Lemmas 48.12.4 and 48.7.1, Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11CurveCohomologyNorms\">StacksR11CurveCohomologyNorms</a> Section 109.19, Tag <a href=\"https://stacks.math.columbia.edu/tag/0E6N\"><code>0E6N</code></a>, including the representing property; Remark 48.12.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B6S\"><code>0B6S</code></a>; Lemmas 48.12.4 and 48.7.1, Tags <a href=\"https://stacks.math.columbia.edu/tag/0AAB\"><code>0AAB</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/0B6J\"><code>0B6J</code></a>]"
   ],
   [
    31316,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a>Lemma 30.20.9, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11DivisorialNorms\">StacksR11DivisorialNorms</a> Lemma 30.20.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/02V7\"><code>02V7</code></a>]"
   ],
   [
    32448,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Section 15.124, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Section 15.124, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FJI\"><code>0FJI</code></a>]"
   ]
  ]
 },
 "sources/pointed_low_ramification_torsion/index.html": {
  "sha256": "7639d331c4fb821fb1a7086df36fac1c8ad1e300a1e98546c2037644c8f89af3",
  "sourcePath": "sources/pointed_low_ramification_torsion.tex",
  "sourceSHA256": "d275360d5c05d07bb87269adb32f4520e459dc3125a2109fd70209e4f4c78ee2",
  "patches": [
   [
    23065,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11PointedPicard\">StacksR11PointedPicard</a>Lemmas 44.4.3 and 44.6.1, Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11PointedPicard\">StacksR11PointedPicard</a> Lemmas 44.4.3 and 44.6.1, Tags <a href=\"https://stacks.math.columbia.edu/tag/0B9N\"><code>0B9N</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/0B9U\"><code>0B9U</code></a>]"
   ]
  ]
 },
 "sources/polarized_finite_flat_rr/index.html": {
  "sha256": "110e6688b84103706d97e324b0c1776de5e1e71b756a17266de442aec14218f5",
  "sourcePath": "sources/polarized_finite_flat_rr.tex",
  "sourceSHA256": "8aa706dc89bad8065b6336741fc9b004a556b292842eecc0d6afe5fff9b4bc76",
  "patches": [
   [
    22171,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11PowerCotangent\">StacksR11PowerCotangent</a>Lemma 92.9.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11PowerCotangent\">StacksR11PowerCotangent</a> Lemma 92.9.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/08R5\"><code>08R5</code></a>]"
   ],
   [
    22323,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10FiniteSecondaryRR\">StacksR10FiniteSecondaryRR</a>Lemma 92.20.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10FiniteSecondaryRR\">StacksR10FiniteSecondaryRR</a> Lemma 92.20.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/08T4\"><code>08T4</code></a>]"
   ]
  ]
 },
 "sources/projective_common_cost/index.html": {
  "sha256": "4469da6c5fd6bd265103b3b6b863ecebafc9f3100c13fa8ce32af2a53ded0da8",
  "sourcePath": "sources/projective_common_cost.tex",
  "sourceSHA256": "87b67e3da37f2dc053e46a5a41441f8d889a84cefae0f83adc850f859bd1b36d",
  "patches": [
   [
    20223,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelDivisors\">StacksR11ModelDivisors</a>Lemma 33.17.3(2), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ModelDivisors\">StacksR11ModelDivisors</a> Lemma 33.17.3(2), Tag <a href=\"https://stacks.math.columbia.edu/tag/0BFP\"><code>0BFP</code></a>]"
   ]
  ]
 },
 "sources/projective_deligne_calibration/index.html": {
  "sha256": "1dea97a44e1bb7a63c174e751ca10e386be5b95544a99462c9aed1383faca8a9",
  "sourcePath": "sources/projective_deligne_calibration.tex",
  "sourceSHA256": "574b6f86873ed82b4b54065d5ba67f97624de38d666bc5d49187b7bfc60c8107",
  "patches": [
   [
    6495,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12Deligne\">StacksCP12Deligne</a>Lemma 31.29.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12Deligne\">StacksCP12Deligne</a> Lemma 31.29.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BXJ\"><code>0BXJ</code></a>]"
   ],
   [
    6991,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12Deligne\">StacksCP12Deligne</a>Lemmas 36.32.2 and 36.30.4, Tags  and ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12Deligne\">StacksCP12Deligne</a> Lemmas 36.32.2 and 36.30.4, Tags <a href=\"https://stacks.math.columbia.edu/tag/0B9T\"><code>0B9T</code></a> and <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ]
  ]
 },
 "sources/projective_factorization_defects/index.html": {
  "sha256": "07fe25f008ff494610671280fc74572d212072686d42d0e51bab3224341d4859",
  "sourcePath": "sources/projective_factorization_defects.tex",
  "sourceSHA256": "7a1727edbf905f3c6ad9beb45f08a625f6286f5164141ce4b1e84aeda4dc4235",
  "patches": [
   [
    15110,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a>Proposition 36.37.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a> Proposition 36.37.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ]
  ]
 },
 "sources/projective_norm_energy/index.html": {
  "sha256": "3fe7662933ff5f73aaeef646ee19e379ed623ef56521c15e30b32f3a9ad747f6",
  "sourcePath": "sources/projective_norm_energy.tex",
  "sourceSHA256": "3480bfab7e14ca48a2fa662bab35c307bac169d2ab0324bd91378385e47566f0",
  "patches": [
   [
    12789,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11Curve\">StacksR11Curve</a>Lemma 53.5.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11Curve\">StacksR11Curve</a> Lemma 53.5.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BS6\"><code>0BS6</code></a>]"
   ]
  ]
 },
 "sources/projective_riemann_roch/index.html": {
  "sha256": "6421aec503855e436f4574058eb59eca9c8c94b1a8585a40b42fcd2df4c6011a",
  "sourcePath": "sources/projective_riemann_roch.tex",
  "sourceSHA256": "49722c046c071f782d64958a8bfe77b1c1e6c5c45f7eec6b6edbd7ef413c9677",
  "patches": [
   [
    31134,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksProjR07\">StacksProjR07</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksProjR07\">StacksProjR07</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/projective_supported_rr/index.html": {
  "sha256": "28890a44e46a389dfb99ee7fef44e1986da4eb8d7a9af3cab1e7cc0efe0c9499",
  "sourcePath": "sources/projective_supported_rr.tex",
  "sourceSHA256": "db0f0342ad65cf42f58863466d1781836ea0f76ab2da81046eaf14a020b46043",
  "patches": [
   [
    8787,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    11640,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemmas 36.22.1 and 36.22.5, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemmas 36.22.1 and 36.22.5, Tags <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    12401,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/pws_cartier_divisor_dependence/index.html": {
  "sha256": "0d86db695f818318fb9dc60506a9e135cb6aaa7c57e44c9dadb18e115ad5dad4",
  "sourcePath": "sources/pws_cartier_divisor_dependence.tex",
  "sourceSHA256": "91dbe389d7494c42df898e7883c400eb4b59e8fa4f49b32a5543955f09df6477",
  "patches": [
   [
    15006,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 30.8.4, Tag , with n=1 and twists 0,1]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>, with n=1 and twists 0,1]"
   ]
  ]
 },
 "sources/ramified_split_projective_rr/index.html": {
  "sha256": "2f7ac52695a1d415d04c7ad2df996a8b53cbf25be005d95565ed35ac7fa9b8d6",
  "sourcePath": "sources/ramified_split_projective_rr.tex",
  "sourceSHA256": "ab7e41794bee9779ffa172c7a93a61fef69848ea53406508ff65f3a5a2a628ae",
  "patches": [
   [
    19716,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11PowerCotangent\">StacksR11PowerCotangent</a>Lemma 92.9.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11PowerCotangent\">StacksR11PowerCotangent</a> Lemma 92.9.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/08R5\"><code>08R5</code></a>]"
   ],
   [
    19885,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10FiniteSecondaryRR\">StacksR10FiniteSecondaryRR</a>Lemma 92.20.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10FiniteSecondaryRR\">StacksR10FiniteSecondaryRR</a> Lemma 92.20.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/08T4\"><code>08T4</code></a>]"
   ]
  ]
 },
 "sources/rank_zero_exceptional_detector/index.html": {
  "sha256": "1345ce4e51e05e8349c01f7f5b23a140419a6f044b48a88b50bddefa13890c05",
  "sourcePath": "sources/rank_zero_exceptional_detector.tex",
  "sourceSHA256": "5192e9cc1b01b325edf94290351f3db4f49bcf2d0aaf9db94c6d02e1c19ca0cc",
  "patches": [
   [
    8297,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 15.32.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 15.32.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BIQ\"><code>0BIQ</code></a>]"
   ],
   [
    8667,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 10.106.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 10.106.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/00NU\"><code>00NU</code></a>]"
   ],
   [
    9712,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 10.157.6(2), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 10.157.6(2), Tag <a href=\"https://stacks.math.columbia.edu/tag/031T\"><code>031T</code></a>]"
   ],
   [
    10218,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 30.16.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 30.16.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02O1\"><code>02O1</code></a>]"
   ],
   [
    11424,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/reduced_gorenstein_curve_norm/index.html": {
  "sha256": "57dc70afcbbb514e3b24347b0108bd375fc3954aca0b2623cf28fe4119bbd5e8",
  "sourcePath": "sources/reduced_gorenstein_curve_norm.tex",
  "sourceSHA256": "8bdf7b9930baaf24326925c69e47f152d52cdc32cc3c86058801b74b92cf6ab2",
  "patches": [
   [
    16253,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11CurveCohomologyNorms\">StacksR11CurveCohomologyNorms</a>Section 109.19, Lemmas 109.19.1 and 109.19.3, and the property after Definition 109.19.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11CurveCohomologyNorms\">StacksR11CurveCohomologyNorms</a> Section 109.19, Lemmas 109.19.1 and 109.19.3, and the property after Definition 109.19.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0E6N\"><code>0E6N</code></a>]"
   ],
   [
    16827,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11CurveCohomologyNorms\">StacksR11CurveCohomologyNorms</a>Remark 48.12.5; Lemmas 48.12.4 and 48.7.1, Tags , , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11CurveCohomologyNorms\">StacksR11CurveCohomologyNorms</a> Remark 48.12.5; Lemmas 48.12.4 and 48.7.1, Tags <a href=\"https://stacks.math.columbia.edu/tag/0B6S\"><code>0B6S</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0AAB\"><code>0AAB</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/0B6J\"><code>0B6J</code></a>]"
   ],
   [
    17694,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Proposition 30.25.4 and Lemma 30.23.1, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Proposition 30.25.4 and Lemma 30.23.1, Tags <a href=\"https://stacks.math.columbia.edu/tag/088C\"><code>088C</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/087W\"><code>087W</code></a>]"
   ],
   [
    18086,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Lemma 10.97.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Lemma 10.97.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/00MC\"><code>00MC</code></a>]"
   ],
   [
    19115,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a>Lemma 33.25.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a> Lemma 33.25.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/056V\"><code>056V</code></a>]"
   ],
   [
    19584,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Lemma 33.25.6, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Lemma 33.25.6, Tag <a href=\"https://stacks.math.columbia.edu/tag/056U\"><code>056U</code></a>]"
   ],
   [
    20337,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a>Lemma 29.35.14(2), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a> Lemma 29.35.14(2), Tag <a href=\"https://stacks.math.columbia.edu/tag/01V9\"><code>01V9</code></a>]"
   ],
   [
    22093,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Lemma 15.13.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Lemma 15.13.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0H74\"><code>0H74</code></a>]"
   ],
   [
    22258,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 10.153.9, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 10.153.9, Tag <a href=\"https://stacks.math.columbia.edu/tag/04GM\"><code>04GM</code></a>]"
   ],
   [
    23668,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a>Lemma 15.123.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11HorizontalTraits\">StacksR11HorizontalTraits</a> Lemma 15.123.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AG0\"><code>0AG0</code></a>]"
   ],
   [
    25681,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a>Proposition 28.27.13(7)–(8), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a> Proposition 28.27.13(7)–(8), Tag <a href=\"https://stacks.math.columbia.edu/tag/01Q3\"><code>01Q3</code></a>]"
   ],
   [
    28087,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Remark 53.4.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Remark 53.4.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BS4\"><code>0BS4</code></a>]"
   ],
   [
    29159,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ],
   [
    32513,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Lemma 36.30.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Lemma 36.30.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0A1H\"><code>0A1H</code></a>]"
   ],
   [
    33271,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a>Proposition 20.20.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11EtalePresentations\">StacksR11EtalePresentations</a> Proposition 20.20.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/02UZ\"><code>02UZ</code></a>]"
   ],
   [
    37917,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a>Section 15.124, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11AcyclicDeterminants\">StacksR11AcyclicDeterminants</a> Section 15.124, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FJI\"><code>0FJI</code></a>]"
   ],
   [
    42654,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a>Lemma 47.21.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a> Lemma 47.21.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AWX\"><code>0AWX</code></a>]"
   ],
   [
    42958,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a>Lemma 47.21.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ReducedCurveNorms\">StacksR11ReducedCurveNorms</a> Lemma 47.21.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BJJ\"><code>0BJJ</code></a>]"
   ]
  ]
 },
 "sources/regular_centre_blowup_towers/index.html": {
  "sha256": "2fa77006c2922f46d3c2bb50849691a57d5d3c0b53557fac902a78307a426b1c",
  "sourcePath": "sources/regular_centre_blowup_towers.tex",
  "sourceSHA256": "6503b3be22b4dff67687ab462278c81116d5119560dddd07dc32e5c22964b5eb",
  "patches": [
   [
    15168,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 36.22.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 36.22.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ]
  ]
 },
 "sources/regular_centre_exceptional_ideal/index.html": {
  "sha256": "4c817369ce9c927edf523510b9ec0e77c87117450c25b4da1d9c694797979bad",
  "sourcePath": "sources/regular_centre_exceptional_ideal.tex",
  "sourceSHA256": "d58bb0559de08cdcc41af41927f25e0e7f9dd5ac1c74fa0ffce803acc89dfba1",
  "patches": [
   [
    14094,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 15.32.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 15.32.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BIQ\"><code>0BIQ</code></a>]"
   ],
   [
    14543,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 10.106.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 10.106.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/00NU\"><code>00NU</code></a>]"
   ],
   [
    15809,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 10.157.6(2), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 10.157.6(2), Tag <a href=\"https://stacks.math.columbia.edu/tag/031T\"><code>031T</code></a>]"
   ],
   [
    16438,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 30.16.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 30.16.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02O1\"><code>02O1</code></a>]"
   ],
   [
    17376,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ],
   [
    28412,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 36.22.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 36.22.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>]"
   ]
  ]
 },
 "sources/regular_immersion/index.html": {
  "sha256": "30dcb1308c3a837f7b3448337d5ad88a07aca1eb7e728d03dfb336ac33f59fc8",
  "sourcePath": "sources/regular_immersion.tex",
  "sourceSHA256": "db3b5aca9406f6b8f39e8491bc74d05e58121b51d8332e94107aff512f1374aa",
  "patches": [
   [
    7675,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ChowDescent\">StacksR11ChowDescent</a>Tag , Lemma 42.67.10; also Lemma 45.8.2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ChowDescent\">StacksR11ChowDescent</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FVQ\"><code>0FVQ</code></a>, Lemma 42.67.10; also Lemma 45.8.2]"
   ],
   [
    9203,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ChowDescent\">StacksR11ChowDescent</a>Tag , Lemma 42.15.2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ChowDescent\">StacksR11ChowDescent</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02RH\"><code>02RH</code></a>, Lemma 42.15.2]"
   ],
   [
    9611,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ChowDescent\">StacksR11ChowDescent</a>Tag , Lemma 42.18.1]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ChowDescent\">StacksR11ChowDescent</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02RT\"><code>02RT</code></a>, Lemma 42.18.1]"
   ],
   [
    37021,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ChowDescent\">StacksR11ChowDescent</a>Tag , Lemma 42.44.1]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ChowDescent\">StacksR11ChowDescent</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FA9\"><code>0FA9</code></a>, Lemma 42.44.1]"
   ]
  ]
 },
 "sources/regular_section_strong_green/index.html": {
  "sha256": "f98dd7079ebc8398c138bf8d6aed2038588b2c9fbeee45ece6897309cb4950bf",
  "sourcePath": "sources/regular_section_strong_green.tex",
  "sourceSHA256": "252e491eadd39dae928a515e9dcee6a05a18f57faec929c2fe3eb2373ff9e411",
  "patches": [
   [
    8406,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a>Tag , Lemma 15.32.2]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0BIQ\"><code>0BIQ</code></a>, Lemma 15.32.2]"
   ],
   [
    8893,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a>Tag , Lemma 31.33.4]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/02OS\"><code>02OS</code></a>, Lemma 31.33.4]"
   ],
   [
    11345,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a>Tag , Lemma 10.106.7]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/00NU\"><code>00NU</code></a>, Lemma 10.106.7]"
   ],
   [
    12280,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a>Tag , Lemma 31.33.3]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0805\"><code>0805</code></a>, Lemma 31.33.3]"
   ],
   [
    12603,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a>Tag , Lemma 37.17.3]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11BlowupGeometry\">StacksR11BlowupGeometry</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FUT\"><code>0FUT</code></a>, Lemma 37.17.3]"
   ],
   [
    26271,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ChowDescent\">StacksR11ChowDescent</a>Tag , Lemma 42.44.1]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ChowDescent\">StacksR11ChowDescent</a> Tag <a href=\"https://stacks.math.columbia.edu/tag/0FA9\"><code>0FA9</code></a>, Lemma 42.44.1]"
   ]
  ]
 },
 "sources/relative_rr_transport/index.html": {
  "sha256": "66d7456a0e0c1146d9f2e639d8836e944dc9450c5901ab5932808eee314f5b98",
  "sourcePath": "sources/relative_rr_transport.tex",
  "sourceSHA256": "141aa4e0443a45ca707c1cfcce8ebae4644b06d3cc1c91a2e64e6ca9777169db",
  "patches": [
   [
    14627,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SmoothTangent\">StacksR11SmoothTangent</a>Lemma 29.35.16, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SmoothTangent\">StacksR11SmoothTangent</a> Lemma 29.35.16, Tag <a href=\"https://stacks.math.columbia.edu/tag/02K4\"><code>02K4</code></a>]"
   ]
  ]
 },
 "sources/resolution_common_cost/index.html": {
  "sha256": "73f9deefa7c0f274a3e29f69bca1ce7be134d4f69265bec207cd36fec96b88db",
  "sourcePath": "sources/resolution_common_cost.tex",
  "sourceSHA256": "f78f3217d2f9613f61896d639b114456a4fa6f194ffe422e4a4d7d368b8da000",
  "patches": [
   [
    14442,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ResolutionCost\">StacksR11ResolutionCost</a>Proposition 15.53.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ResolutionCost\">StacksR11ResolutionCost</a> Proposition 15.53.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/07QW\"><code>07QW</code></a>]"
   ],
   [
    21670,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ResolutionCost\">StacksR11ResolutionCost</a>Lemma 15.51.14, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ResolutionCost\">StacksR11ResolutionCost</a> Lemma 15.51.14, Tag <a href=\"https://stacks.math.columbia.edu/tag/0AH2\"><code>0AH2</code></a>]"
   ],
   [
    21906,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ResolutionCost\">StacksR11ResolutionCost</a>Lemma 15.42.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ResolutionCost\">StacksR11ResolutionCost</a> Lemma 15.42.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/07C1\"><code>07C1</code></a>]"
   ],
   [
    22161,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ResolutionCost\">StacksR11ResolutionCost</a>Lemma 15.43.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11ResolutionCost\">StacksR11ResolutionCost</a> Lemma 15.43.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/0H7S\"><code>0H7S</code></a>]"
   ]
  ]
 },
 "sources/scalar_defect_rank_filtration/index.html": {
  "sha256": "5233568b90cff80153dd57770b1d6794049e157f95873caa41a81a74e4eaeb4a",
  "sourcePath": "sources/scalar_defect_rank_filtration.tex",
  "sourceSHA256": "85bba39ad78ef7da6ad300f4e90053167fa236796b2fe6b87d0d00d4b4b26752",
  "patches": [
   [
    6912,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12RankFiltration\">StacksCP12RankFiltration</a>Lemma 36.38.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12RankFiltration\">StacksCP12RankFiltration</a> Lemma 36.38.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDJ\"><code>0FDJ</code></a>]"
   ],
   [
    9495,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12RankFiltration\">StacksCP12RankFiltration</a>Lemma 36.38.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12RankFiltration\">StacksCP12RankFiltration</a> Lemma 36.38.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FDI\"><code>0FDI</code></a>]"
   ],
   [
    10244,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12RankFiltration\">StacksCP12RankFiltration</a>Lemma 42.23.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12RankFiltration\">StacksCP12RankFiltration</a> Lemma 42.23.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02S9\"><code>02S9</code></a>]"
   ],
   [
    10717,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12RankFiltration\">StacksCP12RankFiltration</a>Lemma 12.11.3(1), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12RankFiltration\">StacksCP12RankFiltration</a> Lemma 12.11.3(1), Tag <a href=\"https://stacks.math.columbia.edu/tag/02MX\"><code>02MX</code></a>]"
   ]
  ]
 },
 "sources/single_projective_factorization_models/index.html": {
  "sha256": "c510eb0d7154053145e6e585cc03b624016a90a329a8b630ccfedc6fcd78a1ca",
  "sourcePath": "sources/single_projective_factorization_models.tex",
  "sourceSHA256": "e2b562eaf07d30a0ec270484f6de98098531c0869b8ca30b8dfd0fd75c460d4c",
  "patches": [
   [
    7379,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12ProjectivePresentation\">StacksCP12ProjectivePresentation</a>Section 27.21, discussion after Definition 27.21.1 and Example 27.21.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12ProjectivePresentation\">StacksCP12ProjectivePresentation</a> Section 27.21, discussion after Definition 27.21.1 and Example 27.21.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/01OA\"><code>01OA</code></a>]"
   ]
  ]
 },
 "sources/standard_projective_relative_torsion/index.html": {
  "sha256": "e218ea251983ec1076bcc589956cc70c15f8b5a707e46e2e3a4d0e2485568d1a",
  "sourcePath": "sources/standard_projective_relative_torsion.tex",
  "sourceSHA256": "3ab264af516d16dd95e1bb904e2d522c4b3308ed7551547abb643c76aaa3ca80",
  "patches": [
   [
    7383,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a>Lemma 30.16.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a> Lemma 30.16.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02O1\"><code>02O1</code></a>]"
   ],
   [
    8010,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    16644,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a>Proposition 36.37.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ProjectiveResolutions\">StacksCP11ProjectiveResolutions</a> Proposition 36.37.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ]
  ]
 },
 "sources/universal_flag_factorization_models/index.html": {
  "sha256": "ac6b1310a1fb433b15ed2e3ffd51db6115ea903e7ca0512fb7308dcfb95772af",
  "sourcePath": "sources/universal_flag_factorization_models.tex",
  "sourceSHA256": "60877ed530b41d7cbe04789aa9e53f5391e36a898f710e7d4aef79788b5830c8",
  "patches": [
   [
    8981,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12ProjectivePresentation\">StacksCP12ProjectivePresentation</a>Section 27.21, discussion following Definition 27.21.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12ProjectivePresentation\">StacksCP12ProjectivePresentation</a> Section 27.21, discussion following Definition 27.21.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/01OA\"><code>01OA</code></a>]"
   ],
   [
    11930,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12ProjectivePresentation\">StacksCP12ProjectivePresentation</a>Section 27.21, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP12ProjectivePresentation\">StacksCP12ProjectivePresentation</a> Section 27.21, Tag <a href=\"https://stacks.math.columbia.edu/tag/01OA\"><code>01OA</code></a>]"
   ]
  ]
 },
 "sources/universal_rank_obstruction/index.html": {
  "sha256": "3370e35feea29bca1e10810c9ce037d030fd28abc3e353f210ec502d57791976",
  "sourcePath": "sources/universal_rank_obstruction.tex",
  "sourceSHA256": "cd5be812444a90ecc38eb0b47daedbf2c95124035cd2403b9713bcd5ea93dd6f",
  "patches": [
   [
    9623,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 15.32.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 15.32.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BIQ\"><code>0BIQ</code></a>]"
   ],
   [
    10087,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 10.106.7, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 10.106.7, Tag <a href=\"https://stacks.math.columbia.edu/tag/00NU\"><code>00NU</code></a>]"
   ],
   [
    11965,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 10.157.6(2), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 10.157.6(2), Tag <a href=\"https://stacks.math.columbia.edu/tag/031T\"><code>031T</code></a>]"
   ],
   [
    12325,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 30.16.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 30.16.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/02O1\"><code>02O1</code></a>]"
   ],
   [
    13200,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11GeneralBlowup\">StacksR11GeneralBlowup</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/valuation_models_standard_projective_rr/index.html": {
  "sha256": "494ef6ab99342d518b27bdfc5233297d90fa76f44b953b806a6391ec8a73e4ed",
  "sourcePath": "sources/valuation_models_standard_projective_rr.tex",
  "sourceSHA256": "422ce361d227364dd9e354f7b3912588d5a4f5c857941d48190fd5f94aa21e8f",
  "patches": [
   [
    7869,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Section 27.22, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Section 27.22, Tag <a href=\"https://stacks.math.columbia.edu/tag/089R\"><code>089R</code></a>]"
   ],
   [
    9879,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemmas 15.22.10 and 15.26.6, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemmas 15.22.10 and 15.26.6, Tags <a href=\"https://stacks.math.columbia.edu/tag/0539\"><code>0539</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/053E\"><code>053E</code></a>]"
   ],
   [
    10692,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Proposition 28.27.13, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Proposition 28.27.13, Tag <a href=\"https://stacks.math.columbia.edu/tag/01Q3\"><code>01Q3</code></a>]"
   ],
   [
    14929,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 29.40.8, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 29.40.8, Tag <a href=\"https://stacks.math.columbia.edu/tag/0FVC\"><code>0FVC</code></a>]"
   ],
   [
    20459,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.36.2, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.36.2, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F87\"><code>0F87</code></a>]"
   ],
   [
    20796,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Proposition 36.37.5, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Proposition 36.37.5, Tag <a href=\"https://stacks.math.columbia.edu/tag/0F8I\"><code>0F8I</code></a>]"
   ],
   [
    23807,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 36.30.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 36.30.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/0B91\"><code>0B91</code></a>]"
   ],
   [
    25750,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemmas 36.22.1 and 36.22.5, Tags , ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemmas 36.22.1 and 36.22.5, Tags <a href=\"https://stacks.math.columbia.edu/tag/08EU\"><code>08EU</code></a>, <a href=\"https://stacks.math.columbia.edu/tag/08IB\"><code>08IB</code></a>]"
   ],
   [
    29844,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 30.8.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 30.8.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XT\"><code>01XT</code></a>]"
   ],
   [
    30838,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksCP11ValuationModels\">StacksCP11ValuationModels</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/vertical_curve_cost/index.html": {
  "sha256": "73d2c282eb7489632eebd1218ad69765c34f2a91846ecc292492a898815d41fc",
  "sourcePath": "sources/vertical_curve_cost.tex",
  "sourceSHA256": "69e08f52ba666a4344d5d6b0e38095dd4801fdeaf0176ee320d68181fdde56c0",
  "patches": [
   [
    7769,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SurfaceCost\">StacksR11SurfaceCost</a>Lemma 33.27.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SurfaceCost\">StacksR11SurfaceCost</a> Lemma 33.27.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BXR\"><code>0BXR</code></a>]"
   ],
   [
    7957,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SurfaceCost\">StacksR11SurfaceCost</a>Lemma 54.15.1, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SurfaceCost\">StacksR11SurfaceCost</a> Lemma 54.15.1, Tag <a href=\"https://stacks.math.columbia.edu/tag/0BI4\"><code>0BI4</code></a>]"
   ],
   [
    8605,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SurfaceCost\">StacksR11SurfaceCost</a>Lemma 31.34.2(1), Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR11SurfaceCost\">StacksR11SurfaceCost</a> Lemma 31.34.2(1), Tag <a href=\"https://stacks.math.columbia.edu/tag/080E\"><code>080E</code></a>]"
   ]
  ]
 },
 "sources/vertical_modification_obstruction/index.html": {
  "sha256": "8e380f383b83805929cdaec4d46ed136e282e2490a1adc6346fb51e7a52f6418",
  "sourcePath": "sources/vertical_modification_obstruction.tex",
  "sourceSHA256": "611710e1994f92d9debf2b6800869b402c5cb070efa62fa0ce01280ad685ab2f",
  "patches": [
   [
    9241,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a>Lemma 30.8.4, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10ProjectiveSupportedRR\">StacksR10ProjectiveSupportedRR</a> Lemma 30.8.4, Tag <a href=\"https://stacks.math.columbia.edu/tag/01XX\"><code>01XX</code></a>]"
   ]
  ]
 },
 "sources/vertical_todd_transgression/index.html": {
  "sha256": "3797d96fb98a0eac156b6af25097d50ad5057bc9626d8e204363ce9c1ccce772",
  "sourcePath": "sources/vertical_todd_transgression.tex",
  "sourceSHA256": "d5f218096645f8d546db5813d7a6f3d2f77eb7c4fdf4b08699aa4071775e901e",
  "patches": [
   [
    14171,
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10FiniteSecondaryRR\">StacksR10FiniteSecondaryRR</a>Lemma 92.20.3, Tag ]",
    "[<a href=\"/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-StacksR10FiniteSecondaryRR\">StacksR10FiniteSecondaryRR</a> Lemma 92.20.3, Tag <a href=\"https://stacks.math.columbia.edu/tag/08T4\"><code>08T4</code></a>]"
   ]
  ]
 }
});

export function applyAvbSourceCorrections(rawHTML,{path,sha256,current=false}={}){
 if(!current)return rawHTML;
 const record=Object.hasOwn(AVB_SOURCE_CORRECTIONS,path)?AVB_SOURCE_CORRECTIONS[path]:null;
 if(!record||record.sha256!==sha256)return rawHTML;
 // Validate every exact old citation before performing any replacement.
 for(const [offset,before] of record.patches){
  if(rawHTML.slice(offset,offset+before.length)!==before){
   throw Error('The current-view citation correction does not match its verified source.');
  }
 }
 let output=rawHTML;
 for(const [offset,before,after] of [...record.patches].reverse()){
  output=output.slice(0,offset)+after+output.slice(offset+before.length);
 }
 return output;
}
