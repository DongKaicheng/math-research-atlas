import {createHash} from 'node:crypto';
import {escape} from './foundations-layout.mjs';
import katex from 'katex';
import {readingText} from './build-foundations-dependencies.mjs';

const digest = source => createHash('sha256').update(source).digest('hex');
const annotationTex = text => text.replace(/&(?:#x27|#39|apos|quot|lt|gt|amp);/g,
  entity => ({'&#x27;':"'",'&#39;':"'",'&apos;':"'",'&quot;':'"','&lt;':'<','&gt;':'>','&amp;':'&'}[entity]));

// Exact legacy source-label nodes. Common source/target SHA, native location,
// caption and MathML exclusion checks below remain mandatory.
const legacyReferenceNodes = [
  [[199],'v037:forms:ordinarysmoothgerm','NAG-900023',602,'5.52.2',false],
  [[199,204],'v037:forms:germsheaf','NAG-002424',603,'5.52.3',false],
  [[199],'v037:integration:conventions','NAG-002388',551,'5.46.1',false],
  [[202,204],'v037:forms:compactpartition','NAG-002428',611,'5.53.2',true],
];
function boundLegacyReferenceNode(chapter,block,beforeHtml,target) {
  // The Chapter9 Hessian citation names an inherited manuscript proposition.
  // Bind only this exact old anchor and exact existing target. The common
  // source/target SHA, current-record and unique printed-caption checks below
  // remain mandatory; no manuscript number is inferred for other nodes.
  if (chapter==='017' && block===89) {
    return beforeHtml==='<a href="/projects/foundations/chapters/7/#label-63683a34">7</a>' &&
      target?.id==='NAG-900039' && target.chapter==='015' && target.block===22 && target.number==='7.2.4';
  }
  // The two Chapter11 arguments use the normalized regularized maximum,
  // whose inherited manuscript identity has no registry number field. Keep
  // the exact frozen node and target caption binding; do not invent a number
  // on the manuscript location or admit other Chapter11 reference repairs.
  if (chapter==='020' && [162,186].includes(block)) {
    return beforeHtml==='<a href="/projects/foundations/chapters/20/#label-6e65773a46535f676c6f62616c5f736d6f6f7468696e67">20.8.1</a>' &&
      target?.id==='NAG-900251' && target.chapter==='021' && target.block===6 && target.number==='12.1.2' &&
      target.sourceSha256==='63f9c57d2364b3cb4e40d0fa359d93afc2034d4dfaaf8f7cf7270aadbf903394';
  }
  if (chapter!=='016') return false;
  return legacyReferenceNodes.some(([blocks,label,id,targetBlock,number,linked])=>{
    if (!blocks.includes(block) || target?.id!==id || target.chapter!=='012' ||
        target.block!==targetBlock || target.number!==number) return false;
    const span='<span class="upright"><code>'+label+'</code></span>';
    const original=linked ? '<a href="/projects/foundations/chapters/appendix-c/#label-'+
      Buffer.from(label).toString('hex')+'">'+span+'</a>' : span;
    return beforeHtml===original;
  });
}

// Split immutable markup and MathML from the surrounding prose. The
// current reader may rewrite a source text node while keeping both intact.
export const proseParts = source => source.split(/(<math\b[\s\S]*?<\/math>|<[^>]+>)/g);

// Exact nonmathematical fragments whose surrounding markup must be repaired.
// The chapter, block, immutable source, old bytes and new bytes are all pinned;
// this is not a general HTML-replacement interface.
const exactProseFragments = new Map([
  ['045:348:97bd88bdcce1cda7a7ffccabfe8f142f8d90fe0cd42f782cd00dd049b7b7efca:46ca34ec9aa61bad8639edf249d75282eaa8a1c185989a581015ce47b21da188','07c2467d4c819ec987f5e708031278611df354c052af3938c1ff2e2c592117d1'],
  ['045:334:db0ff86831a4bb1bb3541b73a8bb581414c2a7eb2aaf7690e9939f5d05f2396c:9be85a2da28b4256bcfe1a839c118489d2beb9cc1a24ef7feecebaf24d252693','2c4ab39e37b3935feac4de1a0a789e2483e20d368f26024a31bb66ee29abf9df'],
  ['045:334:db0ff86831a4bb1bb3541b73a8bb581414c2a7eb2aaf7690e9939f5d05f2396c:e7707b503f0b03efe26489b8b700e08cae0fe3b6d325db7505b3cf1cdb0ac9e2','ed5cca240328b2b11701342a647a2ce63a8e20acf18fbe2f5438b605ed1b79ba'],
  ['045:331:9e15c5319c11dd9a77f3bc64b0de895f14f559064ffb424e3e0509dcd05e8706:1257793ebbd0ac8b3583411defbb48a3d4a8c8e3a87502c7b87f688f3745f1ee','150d4ea031d31e21130d6ab68e71a434d3108f158d1d04f34548a44b1f97f3f2'],
  ['045:303:575a64f5919fda85c6e4c057d09a97968dfaedd71ae14b05056b7866fbc6fcf3:ae97f627a5632798035960de8b20a0c5e19a12691c9fac6538e9357f90209857','6607667016f560d18ce0932c76e450c743ce5b1b753035d9b334e1721f836b96'],
  ['045:276:929a34683904d3341648bfcd218dad6c09c4b85f99dee2becdc42a05cb839daf:c81c1f919bdee630e751b73e5552278f79840172db14889c1504a3c28f307f94','056e1a288ff69688e959fc6a5b0722c94cc0643ec9c2620187b553320f3368f2'],
  ['045:248:e9df11503474008d8b9a286f4bdc6668c7d0b91479e61763f4687949b001e9bb:b197f5b890ab194b6bfb925d83c53b74f2d245fb11f60597f0a5f5106d16a7c7','eef471fd325dcd7ea02d92b5310e8e9b9ecc637d8ef8fa4eb83fc8b20f468307'],
  ['045:248:e9df11503474008d8b9a286f4bdc6668c7d0b91479e61763f4687949b001e9bb:2a7d57965cf85d8804dcc3b2ea9667e5fba32f73d1f43be8c399add5d2f191c5','433e827cef9d2672fac8ec045b54c43b454b11d04c80c06a78f966c6030bbcd5'],
  ['045:237:e7935f33ad50d558eac2990e05cd1c78918e0712e92a7d48a8f06c907d89d062:bcfce514ea246a88db709b517b882ad5a92cf22f5d32153fe7300ce53adae9eb','cec3ef5a038fca825b75157dcf45379c8173349e9b8dc2e314f5bf541ca96cdc'],
  ['045:231:869e979563bb83adbdd6eb373c64417135444691d3900c331f5945dc1e9a5723:40e539080b1959e1bcacb6cd195360e7ae035aa844b85911d0a659dc981a5430','7eacdb8b0ef7b68bfe211100d75765f46b5554f24616b467de594a7e1cf16407'],
  ['045:231:869e979563bb83adbdd6eb373c64417135444691d3900c331f5945dc1e9a5723:7373faa7f00bb018499eee87c26025fd385e115a59c0ec75476990871d43682c','270beffcf483b3c7db1a7f1f41800705522a127c3847c641205ef92849db278e'],
  ['045:174:2c420438f0172b9f93a3950b797ddd3b222a31f071dac212c45a4f1f86d211ec:2fa440924f5e53ace3fbf992eec3a47881bcd94118d84d6ab02c39433d953a40','eedec37e43bafaf78dde58e28048898a8331d6396fcf8a5682eda7f78c0ee620'],
  ['045:174:2c420438f0172b9f93a3950b797ddd3b222a31f071dac212c45a4f1f86d211ec:30c7018e7ba50e975275abfef167bd1055bc7f20f62581f1bbd366bda638c7bc','e39a54c953ff358e99a12d0ecb036442d058206d5990af83b078862b7d2a5285'],
  ['045:95:d6aac5271e1b89d5e7a7c5fc18790f14247c12d2256498ed3d20d2c735951d72:51b665f6d6d8faff21fd8a45db6d527c558268b189e1eae4fad5e1c3164a97cb','61a1d6a8297f845f38348d31e98f1191316eacd3a4d1eeda877db1a907a301d3'],
  ['045:112:bdac215552ba7674bf08d2325ffce75b1c59c535ce898875e327eafb1d693582:16e3ad95bc07131a8d0bb54b40e8cff864e50eb2d42df8814f731d71c6ff2940','65582f64b5447261e6707c9f714bbf9ff181be5e556549c2351637febcdcffb6'],
  ['045:120:f8ec1fe9dc6bd2a4c2713bbeac88b85f2fd05b19f6fb5e5d0c2534643968c36c:cef59432b530c138c02772c2d117b27f7546fd80bc694733c51663848e808e5c','ba2873ecf38320e0457ba2f58818bd5d2b417091c9d27bc79306c318528d9603'],
  ['045:120:f8ec1fe9dc6bd2a4c2713bbeac88b85f2fd05b19f6fb5e5d0c2534643968c36c:269908a6a5a338ae95f656d56cf951af4f0ed5fb17108416c60f4330e1f9e337','49957e1f9286c035eb74517fa2b16df7af0451059ca9002e52a64796bc49a565'],
  ['045:112:bdac215552ba7674bf08d2325ffce75b1c59c535ce898875e327eafb1d693582:c2bac36d3f202ae9c347877af0e64a57d6e765eed47a72488390c8df806078c0','7803e2758b5fce8c945aaee3fb4c2ae12c71e6ecf14e50976459fde2303f61bc'],
  ['045:112:bdac215552ba7674bf08d2325ffce75b1c59c535ce898875e327eafb1d693582:6be8934ee6f2833bad6d135c9b6a27d90c863dab034dcd43623854120f9e6d5d','752831ced782d81238559276b059ce363326140befc7dbc4a0ac6741229f2487'],
  ['045:111:72ee948bb3c0a479c2d927ec43d5063d22dee5f378991ae23514aae202af219e:defd6393cd3ad4fd7636efdff255e75048c5d72eb28b3f02202a3af80e3c2651','56c3a2a00711689f5842250c33936a28cf372bbcb0789583be0b0c49abf2eb1d'],
  ['045:83:bd29a98266db37a0567b99708df23f17cd31aaa99c73c3c23a0a10b3e2c98113:56156c42ed02b3e60b2a3b3d0964943ba8b3a2070864c62139b35f4e9f2bf913','04a82afb17c60e7287dbba4f3afcd8894731f794feff960b512d1a9d6b1c2d7e'],
  ['045:4:b4265491f0867eb3c312dca26e93096a16499ebac4569e1f19334134baed6891:c7bcae63c5c0b78e49765d61b0d90d0c436ce32e585329b8bdaf69bab4957fc3','ef61a991b5b30f4deedea917425834eeebb3d97d1d0917dbb280731850672302'],
  ['045:4:b4265491f0867eb3c312dca26e93096a16499ebac4569e1f19334134baed6891:801eb8abbbb06bd1b1eb34bbd33aa8e05e23a0e69ca8bf4f6c37de5733526a76','f83336cba37bebf07afc7f8036a9dc290b68ce6eede85c702f089473e7d6a898'],
  ['045:4:b4265491f0867eb3c312dca26e93096a16499ebac4569e1f19334134baed6891:22aa869859a00881f9604dcbf12736723d3aaef8e4bb81479d342e23c3ab09fd','d3cb8e3a80c7456bc33efd4f8b7b74363374611a739dfde103317891f3c1c45a'],
  ['045:4:b4265491f0867eb3c312dca26e93096a16499ebac4569e1f19334134baed6891:6b481bc9b5d12be518ee063747f494e03d1823928bea48e0b9c504ee048447e2','b92202f866bd8f9ab7052c9f0516080f888d785d05a78e2112f7b2816d5fa333'],
  ['045:1:4704ccc103ec16b4f1c2db709f6f20a7b0a757cb6c77342fcd2929b11aad9a89:8cb0d58278bf48da5e32f4a771dd6c72c99fe5f2cbe16175f8ba9fdfd64f3075','81f68fca8447f309393c6d4e1554bfdf402e85ac8947238612616bf414645489'],
  ['044:11:73f03da8b380225e9de17d103b8964d30afb015bc944be99e6c74678a453d283:7edc240226497501c5287c0d9c63d25b6c66b25d3b91161fdc46c3fffa9dd170','f3112739d27d45f9ad46370e9ed781f256fa377df4943b2e984f6cb60ce90d36'],
  ['044:22:1372b233e30fec2d9c1e0ecaf04ab2ee6023736770a633ac1623790628092ad4:421f5eba4d891df256b0fe05d2811d95ad9404b04aeaef38b97d716a0454bfae','665eadf603e9299c9889547ca9fa1d94c1b042ab366c4867dd918450b36528f6'],
  ['044:19:4e59fe90ccc10efd9f7163e323004dc731a4bb09fa2c812e370bd0d57095ab04:2358ec0d948c6be5ef583c342b3e13b60e550717eb3fef751fe97f8e9d8b0bb3','5372607454f0f2ac45980c3cb1e7268254dbb134b092e18a9d25df598b1fd691'],
  ['044:6:38535099255721ecf8fcacfb4c26aebd9b67125b35239ccf9e1782ff6f6f61ff:f6104f703ae1f92cd2be833166eb586b03811dcbce2b506008f499d4da4ff547','a52d8d19ab79cbce96b9bab271170feab6c3ef7258b5cba6afb425ae4c6f07d8'],
  ['044:6:38535099255721ecf8fcacfb4c26aebd9b67125b35239ccf9e1782ff6f6f61ff:b45454016d8ce3c905ebf51e0860a6aa9c05d4804a052efbe70018d28755fdc7','aab2b09739d3603c9d4ae755cd4760877e8d2f3e3c27f07d23c30aa42f8e8175'],
  ['044:6:38535099255721ecf8fcacfb4c26aebd9b67125b35239ccf9e1782ff6f6f61ff:9865bcc892cacf50c5290146e890364696d6ab0d53282015b293c239e7caf2bf','5dca7eab9ff442b433c2fad6cfe1cf1be97436ca0db33738da62db76e909370d'],
  ['044:2:a349ca52866235662bf6be80af4f9ba7ef8b73ee75bc85599a30e25a1c181168:cfdffaaffdcc526ca4ee4842101f16df6ee81003303597c33885cf53c1bbff23','65a77222bc8c43f271e604952cc2284ef8c1d37ae972b1aa4124bb6346267dfd'],
  ['044:2:a349ca52866235662bf6be80af4f9ba7ef8b73ee75bc85599a30e25a1c181168:bf39bf2e93d80a4f1fd37ac528debf5cec5a54c245459f6bdb47e1d0676662e5','03d57881d71aab15d083fab3703a931d93fe7aae8deace046becbabf3ff70c97'],
  ['043:90:004cbb421bfdb8eddc3a8879f50ec8e00193085fca2c7e944da94a2197e6b009:07f45dc1ae347e856e8614998d22e3271c041e9ea22d7c480331f2ed64ea5c1d','612e195c3741a3ea3937a1ab70b2209f0848633a8752a129790c99fe6f0265cc'],
  ['043:113:1282d73cb9e804e36b44b9ff0c709b8d10589233eb887b5fddd21f823828f242:f59d8141e40af5fa45a887bc078b1ecb407da13d9b6d6024665e116c4728c4dc','47d5bafc5032f8b7f67b97ff76ff3bf548bf2ac53e33dd9b697a1d75207dabae'],
  ['043:170:05c6ca70b66f96c53ff910a24bc5a28f9df914a8de3c20de69a97dfee16c9617:c39fb2332af79f6f147384338814e04de1f03d5751bf5cec2417c560e21ff65e','906774696e45ea7f4b9e1b66ca1710ddf49cd463e945248013fd792ddf205f31'],
  ['043:101:e0d26adb6ca84b689d8f6494c7452ffecea8b7eb586beaafea96cd219896eeee:f812672100eef475d5e42930266b830548e76f6447b9132014c6be05cb7d6305','65575ed4671bcee11410d747429cacd4591d31210c78e037f1cbc56db5cc1ad6'],
  ['043:98:2292de953e6b1e1df280bebd2dcf701a4bcb66d966ce7734cae009ecef6913a2:bc4bf89127dbd4cbea8b743290fa08e0c24b9f8dbdbae81991eb555615a3b2e7','010ba3454ab32cc60348f9bbc864b40c242c19673f743bcea02b42a80406a2ee'],
  ['043:81:4999c8bf2e560c4efe7dfdb3058024bbbbac34053d1452c5a8b7c62f5e769a86:e482393ee3438de3002ed2b2f2a70b3254684bcaefdb4e8c689275860faafa25','e40c63ca44184d96291970b8db7305b282c92081ca654156947c1f6697ff4b99'],
  ['043:78:9167811c1c1961672e92cfb8c563e470fbeacd7efb44f4ac2d8b542be6a67a4e:563357e1cf5238c37d602a55f494bd0679667340ee42db7e06662d00477b536f','c8e71f476260d95772bb9b695e6bc6ef5b2efa64d1472bc56dd5a2ccb483a104'],
  ['043:78:9167811c1c1961672e92cfb8c563e470fbeacd7efb44f4ac2d8b542be6a67a4e:c29bc8399fdd23bf092ea59d923050539eae84e5c79df6c1703c2d65d998b336','079724e269f1e4882739d32197339a52bddf29f6cfd480afbc9956bac513d7ba'],
  ['043:78:9167811c1c1961672e92cfb8c563e470fbeacd7efb44f4ac2d8b542be6a67a4e:a217bed30046b8754cf7c6bc3c5892930aa4c9565c27487e5ce1b6831f16ec6f','eafd4b63e76ab99cd9ab7aa5ce6df938420fe60be1d183fee1b6287bc7aabbcf'],
  ['043:75:bf6bb42cf3abf2fe29e9b07d790783cbd59016261870dfb72822a405bd526fbc:2d6933d64e5ff754ee946b6df2a6cf806a7ba11eafc0f2e5c584e637c1b80626','e82c28635d5e2fcf97555883cadd98fe7396ccf85165a14e489e5fed025617a9'],
  ['043:72:ed0c236de67dd552ddcf73d51b2cd6811fb241af37adde07aed4ec6140ef8879:3a76e99d4dd809f86d33a3ff10f7da36ed61202a7a062bc96109707a7a2a5ee3','4613b1d12a7adfa0446f0fac1ef2d9bd7f494d8329d33dc5b0b07ee263fe0d9f'],
  ['043:63:c736cd56058fb7c8a2d8a9a33a4f9723af14e0896f54e772c2d2c99781d617d6:da30ab8d5aaa544d1db7c73fefd0fb4b21170b84c4505e649e5d0d18760fa4e0','1372f73c4bdde183b30c16d335e8a5db14a55a89237ca32212cb46d20ee61de8'],
  ['043:34:055207486a14670f797f31246ad1e637f44d3fccd1b7f0337dc4b80a98ed1362:8e3c6b6238a4f2a38f0a44cb4884678f884c98df340279c50ab092bd7ed512d4','07abac40915c9fef76288de86d91271fec68914e18763ee18abb7e690287b591'],
  ['043:15:ab0e726b1b4efd101d4b3eec8b861b32f468099f55bea214ee3a05cb8623f08c:8f3a2f681bad38e57bb2ec76f848960ebad87c29ab5971e9f8deb9a50a558cce','6ed8758344d1fc05682314e5fea68a11f1856d6bb81688690862cab30ca8420a'],
  ['043:1:11806fd40590f3d0384d0c6408b1fe8658477c8bdbc93d69911a179d8800e2fe:17e658a62161badcdb6d228717df07ab7a288f6856f541170a082491e6d2871b','11fd69e03f1f237b2ad5823bb398ede3482b91ca781b975d45f928644655c6b2'],
  ['043:5:bc332e34885f018fe3ce917e9f4f8de600a1c3b097016d070253d0afb2ffc2f5:0b9065f25ad07a2d85e089a28fdfad71180a4b8a5d87c926be0bbbdf0c49bf3c','c14946680c5471e018d3a45d44a1d8a0a43aa603ac8892e890720afe3bb4d96b'],
  ['043:8:5f8c039e5395ac985dfd67670524eebf7b33784b15bc5a1867752d9a27e1ae77:fbcf3e872852e366f1c4b320d5c71ea3389b08028278d5132f139fba0cc88bed','f7a86be7316131c7fa52db2fe079127b507ed52751fd19dead19454b649b25d5'],
  ['042:66:359693495eca517620d85692bf1992ebc7e3705344b13fc9b308c43f8d1ee4b6:b1498e8074ff179b8b032a8c3c9f1e7afc7206a6bd5c417f0431790f22b56a5d','085ace4d5a5e352a2aa7add96167559d7b9065fcd25cf36a7fef591897b34432'],
  ['042:81:dd6961a4d279100b85d2e9c7f671da50010a9c4204202137931f6ffe09e7a51e:709eb25181bba5d6d0aa11c9a11cd0f0e05c55c9ae2f59eb859ad5b6caec0d89','bb59ab2e73fb009b751369364664a91c66a5926724841992b5449952b5a7b5cd'],
  ['042:46:8d22264805f40f9326381856f42a0062e3d7c7ea42f0623692f7e5c125436201:09a1ac86e309753f4ad901765443bd33d4e4756683bd50153558076a272f5dae','b9d84de5f4b0fd7c642522b167377496b5ab5f03855a6af68691e5a3045c87e7'],
  ['042:1:0b935595c6201682a3336b042249e7b7edfb9da5fb710bb31063fd0efc90c5ed:a4111ce978c679294ef415145f5d9f7724852bb22ed11baf30b50f88e389ee2f','d24a577fbedf2cc2c2c012a0fecec99bfedff8246e2697ce3d24f61569021da6'],
  ['042:1:0b935595c6201682a3336b042249e7b7edfb9da5fb710bb31063fd0efc90c5ed:a49b00d1b3994eb42fbd0d06cbb5d0a2183a0f60f9be523d72043eff030ee3f4','6a5f269fb492e7b3863d1b5d9296da36e04d59f019480b136382e4f2b090ecaa'],
  ['042:2:af95d83e5ba35c71f412bb1f830493eeb367ffc8cb7ffdbbc29e2719b2f4251d:3a3062ff5f0d5c81ed725416c4f84a93262a88dda5e6ad91f2355fd13c79d16b','3160e25157e773c8742773a08b09634db9fc796a55e506f0f7df65c874525e96'],
  ['041:1:79811429096d6a05d91b88af92dba62895ac22b5d8c84953de6418361f981bb9:4838c5ec54bcd888a0ff627d2819db5000a76e96b8850baacaae0a6f70388820','2b9abb9bb9c56d399065d4d54f11dcbc2e0641492f9fcfa3ed873cebf3cf0557'],
  ['041:3:60ff14bcc31acf8cee1358fac5f402230b7bfe8a6de0c54cde45534a76b29450:0ad17a20e458966b035550195315ca463e8a7cbe803856db1dabdc4c76ac55a6','42861c92a419030a0389e80b1d08f59dc28ebfa02404da3a304505fde7cc8787'],
  ['018:52:813f92eacea68735710175039d70bbf5f05d6b0f2dc0b77a33c8911624caa4d2:74ff6ed772859c09c24da456f9671c33e8a99d61fec22be3bced96c7cc107515','7832c0001c5f8e08328df833e610ca6e4b975028c12636ca3d2d67e6319534e8'],
  ['018:52:813f92eacea68735710175039d70bbf5f05d6b0f2dc0b77a33c8911624caa4d2:9b1c6163a4a6af31106f88465bd29bbc9203757168ab3fdd4bd0ee7deb434628','5f4225c62058410e333df94392134f2d3663ad64e0aaa5a31e6386c8b8ba1828'],
  ['039:212:1865e904bbf0ae31756c66b311220cd42aa848492c5a8798fb6c665b2dea2c35:95e26a90f9aea08821db12e8436b7e9c9d6e3b271910e8e42b1f61ac47764656','10ba39808423a88dbc81dbc0f952e74224518bd82f9ba0709c15000f4b31a305'],
  ['039:217:315a4d3541ef31e1e4217b6f1b8ceacaf0a22a57ad67c032f2855628abe4a07f:b004000a711156d344c56b584e6d79f756ca1c1830c01777dfc67b4f0e452211','ebaa3562c14e2507d85f97570311e9be2c4982bb27b869fec681233c29cc7fa6'],
  ['039:217:315a4d3541ef31e1e4217b6f1b8ceacaf0a22a57ad67c032f2855628abe4a07f:ba1835b5d5a0fdc309353af9df159703250a5b5864cdaab50c5f89d4708f9c4a','09dc7ce05b07df6da1fceba7d58859688a93708b2f901784aca9dddd76cf1031'],
  ['039:242:43c01b138eae70efc523cd1e8c16f26724f5689aaade2895b5f6128e6d26bdf7:00c10b361222ca66c708942ea45ad980ffa9b2483f429cf3be97df370cb53067','7782a14af39b36e8a1e0be1855055d2418bdb0f1cf1c51e2ae9f7f6c21aab06c'],
  ['039:263:7dac7188d97414b36b257bb0a60bcd5c18709cfc8884c4fc878738cd3cd10aa1:0333d81e96ac5cfc2cc9c789999abe617d409e45db040ac82f940f88592a64f7','d71764a4de82d21ae659acd5794fe5aa2650534f44a4b668e8f4fef296393ba1'],
  ['039:280:4146bebd013a194d48263fb0c09012b768c1f5432e5ae8c1713708a4d2800519:871187303e7f7656d7f213fc6e201eb6a6198de7a605027d0eaf360fe3583aeb','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:284:dd3886ac5fbf53baeff4eaf1a5e64076780c0089a16800d5ae79c8468c2e4c4f:631b06d869b0f9bb82e74d3d158aa6866e3b1d89e449f82366ac76bc04c83592','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:287:e7b890d557917d7d118a12579c321bf4b82d1378c048ea988229753bdd9e3fba:9d14fc82a59c3787d2330938ca574940d8cb0dd1261f13019314d1f2ed787dc2','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:293:541617dfa3d78179bb6c7351e563e10a0954d5828a2575c15810a2c67ccd4c99:f501b658f56b9a683f3ad6255c332cc22dda15ea41aa065c058d24091ad16750','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:300:de968ed91c514fb09a8dec968f2bf7b40991fab1388deda0e9bfbbfca3890673:c7c693aba25edcff6127462050006ef4d50c214cc613fdf54a9aed032936d7b9','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:310:748d209a37fc4eb2269d65a4ce1ab9ddd858f4babdf3559460aa3141c3210dba:ae591e39f1e5f1d9fa1f8c7086d3c1a2dff5652477d2adc08c140afd5db44cd6','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:342:dd9cb10a5b41a007a2b7b4ef66c0592cae2e2bfd0c59ab09de274223e51b4ee0:c70d6e0348717396a8d8e974c8f7ce1a3ee43517702871fa1d8f7580c49b9995','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:390:c8a6c2157a40ecf07d40bd9df300421decaac16f81435515f6f4cc6f9194bc80:22a66bc3a558fc6efcf6e20c68b6e598e345bd2e93f7b12fa269d1ff80c94732','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:404:ef65d9a9ff7477e1fb19e8e48377d8f67ea9768b9a4d636e1979fa93fc0687be:4cc5425d78e80d7819b94195ca0f6bea0b11caeda9b38596cbc84cf531220022','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:449:da074985d7d11315b7c10b5e7ba923366fd3b021cf4ce775fc123385790fc039:bd38178f2a945690c8e486e4e15f5be2f5cffcabde47ca15d2ab0c73c2940c2a','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:462:9a30dfc18538e49a02a5734d413126dd6bb78c68db436d55582a1a6e3b194d68:c01fd216e28942e27867f2bb65d67a4c083acfb3af3883d1941c41e8ab8161d9','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:477:693dd2498bb8d51c15ab6523e3068c150e29e7610e53408fed2efa512ca7c539:3d3699760ac1538ea4b26e8dcbcfc5bac3604c6acca37cb3d41a90e17efc3f45','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:506:c333da028818f3e007743f09f033362c6ff753b000e41e15653129dee68cab4a:7218e61e3dc3bb4091369365068997b0b8ba2c37165d8ed2d2607ffa76727dea','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:534:0c157611a840205b5c3618bffae1d1b9296715bafcc4ec51c12a56e0c0e8df72:ed14ca177d7f4d5fb1e0b6e01c792d669a314c1200f9362426481b1cb76ec747','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:545:449027f2b62e1f43afdfc71beeb95a98025fe348056b794fd1bdc738b949b628:c25a45e83a4302ce54adf7a7f0f6b6ae42dd62c5fe5c847b0fd6d1bf07737995','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:563:dd4c6452afdfb1f5b5cd8d91aae860b9f1c0047b1b1543dce551e199230c5648:631595cb85fbdeda09e61844e443827119b3ad40d758f4622d7fb5e13b1a8e22','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:603:68b7fd2bdd9c61c9dc302decfa18be70c8ab3c2b720425f167f6ae700ba0cdfc:9e82707ac079f609f99d105c2751a28f6d642b42c9e56316f1b68376cfe51ed0','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:565:d8c4db4aa0c319cfdd12fc091d892517402b67d502d9fb3ec27c388f9296a823:78ab242555cf43750a4248c245024ad06aeb751f3025b9f3d3cd8ac673227d00','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:574:2e84db71bf4a0d35aeaa3bbf04e73117328983bfcd04c99197abc7797ddfdf15:a9d41229a4be324c9c78a468e0df2a45199ee236e2eebfcb70439b2a3848a2c9','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:582:ffbdaa28e43f4816d9d09718274385c3d44bbfb9fddc38db6c27fe05a3946c93:4534d5695a0f248b4d9c074522e9f93d3257499c277e09e995e3ff5b33071fb1','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:585:10a8bef949c4103aa787370b5184f53740831e61af00521843fe46886a701857:d9bd0e5e2320f438b3569c6a77d36f73fa92c4e83fcaed92fa8a5e454fa08c4d','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:593:dca2aa45c37de35bf0108d473073150cc7156623e4a290f1682c3dba34ac7a4e:e2a3154c7ccd109cf11b06f51c3c39778dc9166315cb36718d268a4ab6ae993f','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:618:159397e9875a590390f15f10e5eb465222069e2ff74dc3913a62eaeb50543de4:7bd2f84f68b2a3b15163ed2d3cd9ca5580a4dd70beb0a5ac9fd3738f705f16f4','b4311c5d92bdd76771aa0b98460f48321febc2ba7bf3a5c83d40a2268823ed94'],
  ['039:618:159397e9875a590390f15f10e5eb465222069e2ff74dc3913a62eaeb50543de4:68eeb5fa49ece24e697ff6e46ca7cbf1ff37b85b3ccf8531519f90aee94d4d07','ca454afa317cfaab88a6bc6325a6bb04cb234068cf59ad52fee04c1c480c66e7'],
  ['039:640:7487b42c6dc297706306999ed85577b0efddb8e577bc9f6661f3ad7c4668e635:92eadddb9cdd056627955e3563a2f7d0b31d3d809603986fb1063e4c6a44eb1e','305691251692f4e5577f469dd064e1c6386a30a6e7d997d3ea6b16a9c49d1ab3'],
  ['039:640:7487b42c6dc297706306999ed85577b0efddb8e577bc9f6661f3ad7c4668e635:64e534422d615fdbd59c8923c9a9971884701c7a8192e3b32cab65dbf271b836','af0d891f9ba0a163763cd7181e56e696aa838b08327bb86605d16bffbf05daf5'],
  ['039:647:9d8d62d951e318624f5565743dfded7123ae233955dae0da233e4554709448da:03cc3a4374a5f715ee899fee58a7ba165064e494cd9db9149d180aa0dfa326d1','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:726:d1a26b755fa96b1c62648bfffa698156cde76156d22be6904c8e1553b14899e0:68282a5de84f672a33bcd32ea33244797b858b9fc1766cceddbca7304c389a99','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:746:952a6baa5b167e66a2ea65800907309a7b8f4baa56518d4196b4649dd3e6c621:dae6fdea4eea6d8c43f12628796a9e6691ece4b6cbeac9725a9565a84f9b7562','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:660:31ee91d80d5adc6f95a85d182db487194605e84b1282ed50c0e55fc2fbc1f5e1:2a794065632b3b68cbade19e74c7140f611b706b2be126138b4c50c8c10a7f97','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:691:4d4a2622af9de1e62ad0c79be2df2773013e31f5bad5eca573af216cd3741fb4:ece612c219ccdf5890f2838d6a7d38f36a6e5c57609b5583cdd7bf5493965993','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:771:5c5ad4962f89b73fc4d2c8f965da17848ae738d3525b7902bba70bcfd0791968:f93a010004b26d274d6485060ec67ed19bc103c88a668bda54a5aa013a44701e','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:785:20802cb13a7adf37bd5203269d3dcdc260c2824d3456adf1e5a01eb7e0be0fa5:6c10db9d4dfe4db902f5617927224f5ec108e3444a615198a7c618982b1b05ff','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:814:350453fa68eee46f360b5732a901c0e08048ad9149a84cbf05900ce06905cf24:15f26775033badca940bee232a7797183f30a35f20d249c870d1b56b99aea494','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:844:7ee95d54d0219cd5b2b5ff388f0409a67d4fa9ec772f63515b9843a7371661ae:da2dc377bd093a0f9a375a9af1814ed084db677aefc3384c4ffa544e200e9888','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:871:05b7d1032f2d61ae708de8cc0147c15b63565b57e416507c6bc8579c0bf160cb:7ac1164179f909b4063591628d11c4b317eb7a643b068e204d05ea9765929be3','fe04a9dc88d3f3be8d4f6bc63a9a80f45a4c6d8460e7551dab849457c091920a'],
  ['039:940:2b89eab2e03ee3f981f07a542f22839c8ac310ad1f46c987b72784ce3c85cb23:b51ea92030821ddd050e84912212b83e5ac8a17caa94e7de60c718fdcbfdd77c','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
  ['039:1025:104c6a4339ab12fbfce34d7fa98e637fca9605f423ac739a919cdae28d62c64a:9d80b6d3baf5c185d2301159aab25677deccc7fe9267f3341298bda8165c2d8a','33f2799467177287a29260780a107ac98ea63dd6165f67fcc0d74767d0a82090'],
]);

// The four frozen comparison tables in Chapter18 have one reviewed prose
// reading each. Both ends are pinned: this is not a general HTML replacement
// interface. The original PDF/native table and every row remain source evidence.
const chapterEighteenStructuralReadings = new Map([
  [5,{source:'8fc86cb9dc04d13e34a30d96b845423a7371985148f43f465a77e7aa6998aa0a',reading:'c71fe322eab877ac8708c83ddc642bb7525704f40c548cca4b9bc3833b980df1',rows:7,math:0,links:0}],
  [21,{source:'c16a05646eb76b45dd82c84a0db36194c48d11fde3a6b47d5c5d5e265f3693df',reading:'400319e63814757e807abf1bb771f41fd993ec11812e8b864d2601cf12da5f55',rows:8,math:12,links:2}],
  [26,{source:'3a16fddb981676172f2e163aeb20caf30c38988c3f1c5db00c28fdc9357ddff9',reading:'cb3f344ffa35c4001cb325e5d11ed9320f34e3438b3bf2e58c13bddc7a039883',rows:7,math:4,links:2}],
  [36,{source:'94fdf1846a2ac6267129b9176d83804b48f353c706d040b5f2762c96fda5e91e',reading:'0a5d85e88fca594fb6e56679e2d26463c4234db7258d9775e028fa06e1534abb',rows:14,math:3,links:18}],
]);
const sameArray=(a,b)=>a.length===b.length && a.every((value,index)=>value===b[index]);
const exactFields=(value,fields)=>value && typeof value==='object' && !Array.isArray(value) &&
  Object.keys(value).length===fields.length && fields.every(field=>Object.hasOwn(value,field));
export function boundChapterEighteenStructuralReading(item,original) {
  const fail=()=>{throw Error('Unbound Chapter18 structural prose reading '+item?.chapter+':'+item?.block);};
  const fields=['chapter','block','sourceSha256','originalHtml','revisedHtml','revisedSha256','paragraphs','rowCoverage','reason'];
  if (!exactFields(item,fields) || item.chapter!=='028' || !Number.isSafeInteger(item.block)) fail();
  const pin=chapterEighteenStructuralReadings.get(item.block);
  if (!pin || typeof original!=='string' || !original.startsWith('<table>') ||
      item.sourceSha256!==pin.source || digest(original)!==pin.source || item.originalHtml!==original ||
      typeof item.revisedHtml!=='string' || item.revisedSha256!==pin.reading || digest(item.revisedHtml)!==pin.reading ||
      typeof item.reason!=='string' || !item.reason.trim() || !Array.isArray(item.paragraphs) || !item.paragraphs.length ||
      !Array.isArray(item.rowCoverage)) fail();
  const paragraphs=item.paragraphs,rows=[...original.matchAll(/<tr(?: [^>]*)?>[\s\S]*?<\/tr>/g)].map(match=>match[0]);
  if (rows.length!==pin.rows || item.rowCoverage.length!==rows.length ||
      paragraphs.some(p=>!exactFields(p,['paragraphId','html','sourceRows']) ||
        typeof p.paragraphId!=='string' || !/^[a-z][a-z0-9-]*$/.test(p.paragraphId) ||
        typeof p.html!=='string' || !/^<p>[\s\S]+<\/p>$/.test(p.html) ||
        p.html.split('<p>').length!==2 || p.html.split('</p>').length!==2 ||
        !Array.isArray(p.sourceRows) || !p.sourceRows.length ||
        p.sourceRows.some(n=>!Number.isSafeInteger(n) || n<0 || n>=rows.length) ||
        !sameArray(p.sourceRows,[...new Set(p.sourceRows)].sort((a,b)=>a-b)))) fail();
  const ids=paragraphs.map(p=>p.paragraphId);
  if (new Set(ids).size!==ids.length || item.revisedHtml!=='<div class="book-structural-reading">'+paragraphs.map(p=>p.html).join('')+'</div>' ||
      /<(?:table|thead|tbody|tfoot|tr|th|td|ul|ol|li|h[1-6]|script|style|iframe)\b/i.test(item.revisedHtml)) fail();
  for (const [index,row] of item.rowCoverage.entries()) {
    if (!exactFields(row,['rowIndex','sourceRowSha256','paragraphIds']) || row.rowIndex!==index ||
        row.sourceRowSha256!==digest(rows[index]) || !Array.isArray(row.paragraphIds) || !row.paragraphIds.length ||
        new Set(row.paragraphIds).size!==row.paragraphIds.length || row.paragraphIds.some(id=>!ids.includes(id))) fail();
  }
  for (const paragraph of paragraphs) {
    const declared=item.rowCoverage.filter(row=>row.paragraphIds.includes(paragraph.paragraphId)).map(row=>row.rowIndex);
    const inline=paragraph.html.slice(3,-4).replace(/<math\b[\s\S]*?<\/math>/g,'').replace(/<a\b[^>]*>[\s\S]*?<\/a>/g,'')
      .replace(/<\/?(?:em|strong|code)>|<span class="(?:katex|upright)">|<\/span>/g,'');
    if (!sameArray(paragraph.sourceRows,declared) || /[<>]/.test(inline)) fail();
  }
  for (const [pattern,count] of [[/<math\b[\s\S]*?<\/math>/g,pin.math],[/<a\b[^>]*>[\s\S]*?<\/a>/g,pin.links]]) {
    const source=[...original.matchAll(pattern)].map(match=>match[0]);
    const active=[...item.revisedHtml.matchAll(pattern)].map(match=>match[0]);
    if (source.length!==count || !sameArray(source,active)) fail();
  }
  const anchors=html=>[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
  if (!sameArray(anchors(original),anchors(item.revisedHtml))) fail();
  return item.revisedHtml;
}

// Only the exact frozen030:308 table has this independently reviewed prose
// reading. All six source rows, four MathML atoms and the original link remain
// bound in order; historical028 structural readings keep their own guard.
const chapterNineteenStructuralReadings = new Map([
  [308,{source:'ece9bff737ab282900c36c0f3e49548ee8f6a1f34b956daa3c74242f02377037',reading:'24364b79e9ed6fae276990cd003de534d29bb75cf9e0c6c437705582bcdecb84',rows:6,math:4,links:1}],
]);
export function boundChapterNineteenStructuralReading(item,original) {
  const fail=()=>{throw Error('Unbound Chapter19 structural prose reading '+item?.chapter+':'+item?.block);};
  const fields=['chapter','block','sourceSha256','originalHtml','revisedHtml','revisedSha256','paragraphs','rowCoverage','reason'];
  if (!exactFields(item,fields) || item.chapter!=='030' || !Number.isSafeInteger(item.block)) fail();
  const pin=chapterNineteenStructuralReadings.get(item.block);
  if (!pin || typeof original!=='string' || (!original.startsWith('<div class="center">\r\n<table>') || !original.endsWith('</table>\r\n</div>\r\n')) ||
      item.sourceSha256!==pin.source || digest(original)!==pin.source || item.originalHtml!==original ||
      typeof item.revisedHtml!=='string' || item.revisedSha256!==pin.reading || digest(item.revisedHtml)!==pin.reading ||
      typeof item.reason!=='string' || !item.reason.trim() || !Array.isArray(item.paragraphs) || !item.paragraphs.length ||
      !Array.isArray(item.rowCoverage)) fail();
  const paragraphs=item.paragraphs,rows=[...original.matchAll(/<tr(?: [^>]*)?>[\s\S]*?<\/tr>/g)].map(match=>match[0]);
  if (rows.length!==pin.rows || item.rowCoverage.length!==rows.length ||
      paragraphs.some(p=>!exactFields(p,['paragraphId','html','sourceRows']) ||
        typeof p.paragraphId!=='string' || !/^[a-z][a-z0-9-]*$/.test(p.paragraphId) ||
        typeof p.html!=='string' || !/^<p>[\s\S]+<\/p>$/.test(p.html) ||
        p.html.split('<p>').length!==2 || p.html.split('</p>').length!==2 ||
        !Array.isArray(p.sourceRows) || !p.sourceRows.length ||
        p.sourceRows.some(n=>!Number.isSafeInteger(n) || n<0 || n>=rows.length) ||
        !sameArray(p.sourceRows,[...new Set(p.sourceRows)].sort((a,b)=>a-b)))) fail();
  const ids=paragraphs.map(p=>p.paragraphId);
  if (new Set(ids).size!==ids.length || item.revisedHtml!=='<div class="book-structural-reading">'+paragraphs.map(p=>p.html).join('')+'</div>' ||
      /<(?:table|thead|tbody|tfoot|tr|th|td|ul|ol|li|h[1-6]|script|style|iframe)\b/i.test(item.revisedHtml)) fail();
  for (const [index,row] of item.rowCoverage.entries()) {
    if (!exactFields(row,['rowIndex','sourceRowSha256','paragraphIds']) || row.rowIndex!==index ||
        row.sourceRowSha256!==digest(rows[index]) || !Array.isArray(row.paragraphIds) || !row.paragraphIds.length ||
        new Set(row.paragraphIds).size!==row.paragraphIds.length || row.paragraphIds.some(id=>!ids.includes(id))) fail();
  }
  for (const paragraph of paragraphs) {
    const declared=item.rowCoverage.filter(row=>row.paragraphIds.includes(paragraph.paragraphId)).map(row=>row.rowIndex);
    const inline=paragraph.html.slice(3,-4).replace(/<math\b[\s\S]*?<\/math>/g,'').replace(/<a\b[^>]*>[\s\S]*?<\/a>/g,'')
      .replace(/<\/?(?:em|strong|code)>|<span class="(?:katex|upright)">|<\/span>/g,'');
    if (!sameArray(paragraph.sourceRows,declared) || /[<>]/.test(inline)) fail();
  }
  for (const [pattern,count] of [[/<math\b[\s\S]*?<\/math>/g,pin.math],[/<a\b[^>]*>[\s\S]*?<\/a>/g,pin.links]]) {
    const source=[...original.matchAll(pattern)].map(match=>match[0]);
    const active=[...item.revisedHtml.matchAll(pattern)].map(match=>match[0]);
    if (source.length!==count || !sameArray(source,active)) fail();
  }
  const anchors=html=>[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
  if (!sameArray(anchors(original),anchors(item.revisedHtml))) fail();
  return item.revisedHtml;
}

export function bindActiveProseEdits(manifest, native, reading, registry) {
  if (manifest?.schema !== 'foundations-active-prose-edits/v1' ||
      manifest.nativeSourcePdfSha256 !== native.sourcePdfSha256 ||
      !Array.isArray(manifest.items)) throw Error('Unbound active Foundations prose manifest');

  const copies=new Map(native.byKey);
  const seen=new Set();
  for (const {chapter,block,sourceSha256,changes} of manifest.items) {
    const key=chapter+':'+block;
    const source=native.byKey.get(chapter);
    const original=source?.blocks[block];
    if (!Number.isSafeInteger(block) || !original || seen.has(key) ||
        reading.replacements.has(key) || reading.superseded.has(key) ||
        digest(original)!==sourceSha256 || !Array.isArray(changes) || !changes.length) {
      throw Error('Unbound active Foundations prose block '+key);
    }
    seen.add(key);
    const parts=proseParts(original);
    for (const {before,after} of changes) {
      if (typeof before!=='string' || !before.trim() || typeof after!=='string' || before===after) {
        throw Error('Invalid active Foundations prose edit '+key);
      }
      const matches=parts.flatMap((part,index)=>index%2 ? [] :
        Array(part.split(before).length-1).fill(index));
      if (matches.length!==1) throw Error('Prose edit must match one text node at '+key);
      const index=matches[0];
      parts[index]=parts[index].replace(before,()=>escape(after));
    }
    if (copies.get(chapter)===source) copies.set(chapter,{...source,blocks:[...source.blocks]});
    copies.get(chapter).blocks[block]=parts.join('');
  }
  if (manifest.structuralReadings!==undefined && !Array.isArray(manifest.structuralReadings)) {
    throw Error('Invalid exact Foundations structural prose readings');
  }
  const structural=manifest.structuralReadings ?? [];
  const structuralKeys=structural.map(row=>row?.chapter+':'+row?.block);
  const chapterEighteenKeys=['028:5','028:21','028:26','028:36'];
  if (structural.length && !sameArray(structuralKeys,chapterEighteenKeys) &&
      !sameArray(structuralKeys,[...chapterEighteenKeys,'030:308'])) {
    throw Error('The exact Chapter18 and Chapter19 structural readings must be listed once in source order');
  }
  for (const item of structural) {
    const key=item.chapter+':'+item.block,source=native.byKey.get(item.chapter),original=source?.blocks[item.block];
    if (seen.has(key) || reading.replacements.has(key) || reading.superseded.has(key) ||
        ['fragmentCorrections','formulaCorrections','referenceCorrections'].some(field=>(manifest[field] ?? []).some(row=>row.chapter===item.chapter && row.block===item.block))) {
      throw Error('Conflicting exact structural prose edit '+key);
    }
    const revised=item.chapter==='030' ? boundChapterNineteenStructuralReading(item,original) : boundChapterEighteenStructuralReading(item,original);
    if (copies.get(item.chapter)===source) copies.set(item.chapter,{...source,blocks:[...source.blocks]});
    copies.get(item.chapter).blocks[item.block]=revised;seen.add(key);
  }
  if (manifest.fragmentCorrections!==undefined && !Array.isArray(manifest.fragmentCorrections)) {
    throw Error('Invalid exact Foundations prose fragments');
  }
  const fragmentTargets=new Set();
  for (const fragment of manifest.fragmentCorrections ?? []) {
    const {chapter,block,sourceSha256,beforeHtml,afterHtml,beforeHtmlSha256,afterHtmlSha256,reason}=fragment ?? {};
    const source=native.byKey.get(chapter),original=source?.blocks[block],key=chapter+':'+block;
    const fields=['chapter','block','sourceSha256','beforeHtml','afterHtml','beforeHtmlSha256','afterHtmlSha256','reason'];
    const binding=key+':'+sourceSha256+':'+beforeHtmlSha256;
    if (!fragment || Object.keys(fragment).length!==fields.length || !fields.every(field=>Object.hasOwn(fragment,field)) ||
        !original || digest(original)!==sourceSha256 || reading.replacements.has(key) || reading.superseded.has(key) ||
        typeof beforeHtml!=='string' || typeof afterHtml!=='string' || /<math\b/i.test(beforeHtml+afterHtml) ||
        digest(beforeHtml)!==beforeHtmlSha256 || digest(afterHtml)!==afterHtmlSha256 ||
        exactProseFragments.get(binding)!==afterHtmlSha256 || fragmentTargets.has(binding) ||
        original.split(beforeHtml).length!==2 || copies.get(chapter).blocks[block].split(beforeHtml).length!==2 ||
        typeof reason!=='string' || !reason.trim()) {
      throw Error('Unbound exact Foundations administrative prose fragment '+key);
    }
    if (copies.get(chapter)===source) copies.set(chapter,{...source,blocks:[...source.blocks]});
    copies.get(chapter).blocks[block]=copies.get(chapter).blocks[block].replace(beforeHtml,()=>afterHtml);
    fragmentTargets.add(binding);
  }
  if (manifest.formulaCorrections !== undefined && !Array.isArray(manifest.formulaCorrections)) {
    throw Error('Invalid active Foundations formula corrections');
  }
  const formulaTargets=new Set();
  for (const {chapter,block,sourceSha256,beforeTex,afterTex,evidence,reason} of manifest.formulaCorrections ?? []) {
    const key=chapter+':'+block;
    const source=native.byKey.get(chapter), original=source?.blocks[block];
    const target=key+'\u0000'+beforeTex;
    if (!Number.isSafeInteger(block) || !original || digest(original)!==sourceSha256 ||
        reading.replacements.has(key) || reading.superseded.has(key) || formulaTargets.has(target) ||
        typeof beforeTex!=='string' || !beforeTex.trim() || typeof afterTex!=='string' || !afterTex.trim() || beforeTex===afterTex ||
        typeof reason!=='string' || !reason.trim() || !Array.isArray(evidence) || !evidence.length) {
      throw Error('Unbound active Foundations formula correction '+key);
    }
    for (const binding of evidence) {
      const evidenceBlock=native.byKey.get(binding.chapter)?.blocks[binding.block];
      if (!Number.isSafeInteger(binding.block) || !evidenceBlock || digest(evidenceBlock)!==binding.sourceSha256 ||
          typeof binding.texIncludes!=='string' || !binding.texIncludes.trim() ||
          ![...evidenceBlock.matchAll(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g)]
            .some(match=>annotationTex(match[1]).includes(binding.texIncludes))) {
        throw Error('Unbound active Foundations formula evidence '+key);
      }
    }
    const matches=[...original.matchAll(/<math\b[\s\S]*?<\/math>/g)].filter(match=>
      [...match[0].matchAll(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g)]
        .some(annotation=>annotationTex(annotation[1])===beforeTex));
    if (matches.length!==1) throw Error('Formula correction must match one complete source formula at '+key);
    const prior=matches[0][0];
    const displayMode=/\bdisplay="block"/.test(prior);
    const rendered=katex.renderToString(afterTex,{output:'mathml',displayMode,throwOnError:true,strict:'error',trust:false});
    const corrected=rendered.match(/<math\b[\s\S]*?<\/math>/)?.[0];
    if (!corrected) throw Error('No MathML for active formula correction '+key);
    const current=copies.get(chapter).blocks[block];
    if (current.split(prior).length!==2) throw Error('Formula correction conflicts with another active edit '+key);
    if (copies.get(chapter)===source) copies.set(chapter,{...source,blocks:[...source.blocks]});
    copies.get(chapter).blocks[block]=current.replace(prior,()=>corrected);
    formulaTargets.add(target);
  }
  if (manifest.referenceCorrections !== undefined && !Array.isArray(manifest.referenceCorrections)) {
    throw Error('Invalid active Foundations reference corrections');
  }
  const referenceTargets=new Set();
  for (const correction of manifest.referenceCorrections ?? []) {
    const {chapter,block,sourceSha256,beforeHtml,target,reason}=correction ?? {};
    const key=chapter+':'+block;
    const source=native.byKey.get(chapter), original=source?.blocks[block];
    const targetSource=native.byKey.get(target?.chapter), targetOriginal=targetSource?.blocks[target?.block];
    const targetKey=target?.chapter+':'+target?.block;
    const location=registry?.tagLocations?.[target?.id];
    const token=key+'\u0000'+beforeHtml;
    const exactKeys=(value,keys)=>value && !Array.isArray(value) &&
      Object.keys(value).length===keys.length && keys.every(name=>Object.hasOwn(value,name));
    const anchor=typeof beforeHtml==='string' &&
      (/^<a href="[^"<>\r\n]+">[^<>\r\n]+<\/a>$/.test(beforeHtml) ||
       boundLegacyReferenceNode(chapter,block,beforeHtml,target));
    if (!exactKeys(correction,['chapter','block','sourceSha256','beforeHtml','target','reason']) ||
        !exactKeys(target,['id','chapter','block','sourceSha256','number']) ||
        !Number.isSafeInteger(block) || !original || digest(original)!==sourceSha256 ||
        reading.replacements.has(key) || reading.superseded.has(key) || referenceTargets.has(token) ||
        !anchor || original.split(beforeHtml).length!==2 ||
        original.replace(/<math\b[\s\S]*?<\/math>/g,'').split(beforeHtml).length!==2 ||
        typeof reason!=='string' || !reason.trim() ||
        !/^NAG-\d{6}$/.test(target?.id ?? '') || !registry?.tags?.has(target.id) ||
        !Number.isSafeInteger(target.block) || !targetOriginal || digest(targetOriginal)!==target.sourceSha256 ||
        reading.replacements.has(targetKey) || reading.superseded.has(targetKey) ||
        location?.key!==target.chapter || location.index!==target.block ||
        typeof location.href!=='string' || !location.href.startsWith(targetSource.route+'#') ||
        !/^[^\s"'<>/?#]+$/.test(location.href.slice(targetSource.route.length+1)) ||
        typeof target.number!=='string' || !/^(?:\d+|[A-I])\.\d+\.\d+$/.test(target.number)) {
      throw Error('Unbound active Foundations reference correction '+key);
    }
    const printed=reading.statementNumbers?.get(targetKey);
    const kind=typeof location.kind==='string' && location.kind.charAt(0).toUpperCase()+location.kind.slice(1);
    const sourceCaption=printed ? '<strong>'+kind+'.</strong>' : '<strong>'+kind+' '+target.number+'.</strong>';
    // The inherited manuscript registry omits a number field. For the exact
    // listed legacy node, the immutable manuscript entry and its unique
    // printed caption bind the number without manufacturing registry data.
    const manuscript=registry.records?.get(target.id);
    const manuscriptNumberBound=location.number===undefined &&
      boundLegacyReferenceNode(chapter,block,beforeHtml,target) &&
      manuscript?.key===targetKey && manuscript.hash===target.sourceSha256;
    if (!kind || !['Definition','Lemma','Theorem','Proposition','Corollary','Example','Remark','Construction'].includes(kind) ||
        (printed ? printed[0]!==kind || printed[1]!==target.number : location.number!==target.number && !manuscriptNumberBound) ||
        targetOriginal.split(sourceCaption).length!==2 ||
        copies.get(target.chapter).blocks[target.block].split(sourceCaption).length!==2) {
      throw Error('Unbound active Foundations reference target number '+key);
    }
    const replacement='<a href="'+escape(location.href)+'">'+escape(kind+' '+target.number)+'</a>';
    const current=copies.get(chapter).blocks[block];
    if (replacement===beforeHtml || current.split(beforeHtml).length!==2) {
      throw Error('Reference correction conflicts with another active edit '+key);
    }
    if (copies.get(chapter)===source) copies.set(chapter,{...source,blocks:[...source.blocks]});
    copies.get(chapter).blocks[block]=current.replace(beforeHtml,()=>replacement);
    referenceTargets.add(token);
  }
  return copies;
}

// Only headings whose source-bound active prose actually changed receive a
// display title. Native section identities and metadata remain immutable.
export function activeProseSectionTitles(native, displayChapters) {
  const titles=new Map();
  for (const [key,display] of displayChapters) {
    const source=native.byKey.get(key);
    if (!source || display===source) continue;
    for (const section of source.sections) {
      const original=source.blocks[section.index], active=display.blocks[section.index];
      if (original===active) continue;
      const extract=raw=>{
        const heading=raw.match(/^<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>\s*$/);
        if (!heading || /<math\b/.test(heading[2])) throw Error('Unsupported active section heading '+key+':'+section.index);
        const text=readingText(heading[2]);
        const prefix=section.number ? section.number+' ' : '';
        return prefix && text.startsWith(prefix) ? text.slice(prefix.length) : text;
      };
      const title=extract(active);
      if (extract(original)!==section.title || !title) throw Error('Unbound active section title '+key+':'+section.index);
      titles.set(key+':'+section.index,title);
    }
  }
  return titles;
}
