// Obsidian Prism DLC 官方信任根常量（L0，零副作用）
'use strict';

const PERIODIC_3D_MIN_VERSION = '1.1.0';

const PERIODIC_3D_TRUSTED_FILES = Object.freeze({
  'pbr-grain-assets.js': Object.freeze(['42bb4854a3be43537f2c29a5218b5670bfd3a420028e3c6067fab994a3132a53']),
  'audio-fx.js': Object.freeze(['4a63607e6b214a3db938a930053e7054361412fcf14e62b22e169db826c42d09']),
  'oled-cyber-screen.js': Object.freeze([
    '023ff73b8273d15f843503a3bb26076cbad37b506cba5e04a981884dbefb70c8',
    'c1447a21098557b04aa3d09c067863bb174399e2786b3cbbb9ce1431ca59aa65',
    '1d0caf8560d5f0e1853c3a40d7c4d5d10672ef060dad78d85242575517ac74bc',
    '7808923f710e2b674e065dbbb15e1c5774c489d47adc7d9803097d76effcc42a',
  ]),
  'keyboard-3d-gl.js': Object.freeze([
    '5e4c7d024256a85cf150746cc54ab72e9dbb3452fc44070b568a42ab1c4543f9',
    '16d7d5034d5321b09ec8fcd33e21dbf184ec2a844bcd1fd631396dbaab5e0459',
  ]),
  'bento-ui.js': Object.freeze([
    '5d1ae4ea3887bcfe1968a3f107782645ea9bc853052f07e7daecff763d30179b',
    '75d762f21393dd958cfdd9d29f86d5bdacdafb79c863c72def596360ccf9b9e7',
    'ef12ce1b901a555e5a3ed84c02a6783077de2f67c126a46b27ac5420aa38a346',
  ]),
  'periodic-picker.js': Object.freeze([
    'c4d7b9908f5888c1b794f7d001184936caba4bcbec2091444824b10a9a96a9f3',
    '01d155d024202384da27636ad614b54bd4acb2c493f029ec3e816f246897c06e',
    '6fa58f7256dada4656de9c7893591625e0ee37f6c2e8b45803cc06a28cf9fe56',
    'bbae829fbf18411aaf38fd41b7a482b246ac0db834b5d77fc58c9908f57e9516',
    '2a38dcafcd761108a628c14c199cd281896c0363361aca5bc920907cbc1699c6',
    '8915c290f9a28ff0bcae69f30d848e799c3cff0a09de9144c81bd4663f0f2e26',
  ]),
});


const PET_HAKIMI_MIN_VERSION = '1.0.0';

const PET_HAKIMI_TRUSTED_FILES = Object.freeze({
  'sheets/click_happy_0.webp': Object.freeze(['f940e553f637e344f7806d83fe8149b187e6579e7ca3b7dd56df9b71fab80dd3']),
  'sheets/click_happy_1.webp': Object.freeze(['bba6d8b9cb78fa97dede29fd748ed3693f3116ffdb0b3d48555111c915a85d7b']),
  'sheets/click_shy_0.webp': Object.freeze(['3cf4d402fd3990cbcd0d3607139fa10cb9cb8cace60c1385703c18ee4968a05e']),
  'sheets/click_shy_1.webp': Object.freeze(['c5d513c7c18fe64233e5b0ee0670b68139b3894de9b0dd164352cb0712ee4e54']),
  'sheets/click_tickle_0.webp': Object.freeze(['54ef829866ba6eddef6431adebd82e55b57d5f3c53578c9fc8d3682145c48a8a']),
  'sheets/click_tickle_1.webp': Object.freeze(['4f7d17777fee9e297878a0665420fc1cef475c3826d91b2fdb1a64405321fd2b']),
  'sheets/click_tsundere_0.webp': Object.freeze(['1fbaa5fc6e188d02eec70e7c6f7298be42110c86eb0a5d65d5312e0b6b8a5e6d']),
  'sheets/click_tsundere_1.webp': Object.freeze(['75c95f64ceb4d38340c4116f552e66ee1dafce0371cb62c7ddbf60ce4206cde4']),
  'sheets/click_wave_0.webp': Object.freeze(['3c8397ec85f8f38af63bf979ce642b9452d8a97fb6c424173044ba9c04ae8401']),
  'sheets/click_wave_1.webp': Object.freeze(['b326e327eccbb574ddb573bd62d518988a14dff94d068368f07f25467e8e1838']),
  'sheets/drag_0.webp': Object.freeze(['30c2303362a08f16ee5ee43c43543c663d671304906b10281f8cf62948f6e7ee']),
  'sheets/drag_1.webp': Object.freeze(['1c46570c5aac9286d89358eb4fb681a3cf1b8bf200ca4bd2376f3c6c427818d8']),
  'sheets/drowsy.png': Object.freeze(['16a70f4af8f00140e83dc705f8c78a502df00fffebea94cfbfaf1c64ed973f71']),
  'sheets/eat_token_0.webp': Object.freeze(['dd8297242fb5a81bf24911541a224da0a0a6ed16b97a492f88be1853d87e07e5']),
  'sheets/eat_token_1.webp': Object.freeze(['6b841696f56554da2bd21afaf5125261aa25ad173b2c6191c13b7cdba946da7e']),
  'sheets/idle_0.webp': Object.freeze(['cb741057683e473c0552adcf8eaa280b82560503ecf293e49451999964a10905']),
  'sheets/idle_1.webp': Object.freeze(['019a9aec0cf866bfb5a11de994fcb027c95d4dcc5df552e82071e8a8fca3799b']),
  'sheets/manifest.json': Object.freeze(['1dd4bf16e69c982e11d70ab44f570aec71fb54b629add861881ec3e1f3aa782a']),
  'sheets/move_crab_0.webp': Object.freeze(['0d636eee3776c7ce1b353abbe9633ebfbace6a2d3ab7fa7257436729df86f49e']),
  'sheets/move_crab_1.webp': Object.freeze(['150d46f97068cab78b6df9d82075c7f06403bdf486dae95c9270100cbb3960e7']),
  'sheets/move_run_0.webp': Object.freeze(['c202d0b452c9f3b0e8486b26c4afd8339ec74dacfcefda5a30842f82da407f48']),
  'sheets/move_run_1.webp': Object.freeze(['c202d0b452c9f3b0e8486b26c4afd8339ec74dacfcefda5a30842f82da407f48']),
  'sheets/move_step_0.webp': Object.freeze(['443c00e2137721bf263264f226778b2cdbb4e9352537a1e787d23f3326e6d401']),
  'sheets/move_step_1.webp': Object.freeze(['b75898eca7fdb17ece075d315dd1d421de6945db7e4d1a0f0b3f66677708d2cb']),
  'sheets/rest.png': Object.freeze(['aecc854eef403583184e362ec659aa8b6664a9830b2bcc2f7bd547b99cf3c9cf']),
  'sheets/sleep.png': Object.freeze(['8895ed5d547e57f8931b7566894647381844bc7cdad01705d6244032e126487d']),
  'sheets/turn_0.webp': Object.freeze(['2cd58349eafb827d8255960d7143f3b8febacd72ddb2e3964463b888768328b3']),
  'sheets/turn_1.webp': Object.freeze(['79209bb39207a55a6dc9a8fb20032ea0b4d8eb1f6bb2c6e1c0980096f29069f4']),
  'sheets/work_error_0.webp': Object.freeze(['4561e7dac0b450881a53e58a8cc2ead27f2c06f083e728559bbd96ee6e184872']),
  'sheets/work_error_1.webp': Object.freeze(['36f8216a3f475b914aa099c39bd34cec3fb11653f65ef1df3ed210de233b9e38']),
  'sheets/work_result_0.webp': Object.freeze(['5602a7c0b072a9340b6ab3f539db816fc63ef2b88fa517c64a2c0f3f977f8850']),
  'sheets/work_result_1.webp': Object.freeze(['f2af07ead7dcf8191ccc7a334866f84efdab548357c0674f94062d47aeb13f73']),
  'sheets/work_success_0.webp': Object.freeze(['fefa60929ffe74c59be5c65800b6dbc8fba15636daff5b25fc997d2ce26484cb']),
  'sheets/work_success_1.webp': Object.freeze(['873a8acd7102ea6711b9f92e9e03d65c59ff9536ccb04a967964e3ebb99159cb']),
  'sheets/work_think_0.webp': Object.freeze(['1c57277be4da47e8fc60d5856e3320f31680a54456d0dcddc97772d5b0806672']),
  'sheets/work_think_1.webp': Object.freeze(['56c919b68be4b428315ad2027aa455910f15a4e0f2854ff965489572282df26d']),
  'sheets/work_tool_0.webp': Object.freeze(['16d56115d801cd2484926c4c9b2aac12ba6b07c264d689a30fdd22a20566e032']),
  'sheets/work_tool_1.webp': Object.freeze(['77cb9d6a001b608c849d1e5c97263b25c12a63d481c16a2f520a2242ebd00146']),
  'sheets/work_wait_0.webp': Object.freeze(['b3eefa9c065819f04fec69eb05e54b933e28bef8bd1aec9aa29cf799a6900de1']),
  'sheets/work_wait_1.webp': Object.freeze(['8681982fa70d87dc14d0743202a93eac8f91b7cc672b9ff364f20b9050c29abf']),
  'sounds/alert.wav': Object.freeze(['76a5198a492431d88e273d1367a3e5971db4947d20355491da2d33eeff52de1b']),
  'sounds/bonk.wav': Object.freeze(['7b2a3e153e4f9fbd3ead2669c51b7327d92da05f0ec41b1f061233b8a9120642']),
  'sounds/hiss.wav': Object.freeze(['42a95bba6aa51ac7bbb4affeecb1fde16e1f1eb327898257cfd6004690d48d65']),
  'sounds/land.wav': Object.freeze(['fb2becea6777b83df022750d2f09dad70cac0c21fee4e43a10339893068cb930']),
  'sounds/nom.wav': Object.freeze(['406d71c6122f1904198e83b8b63eac61c6c8945a5abf0999a4d53ba66716c289']),
  'sounds/nya.wav': Object.freeze(['2a9e5daf551f288bd4db9df5470c768c2f2515203c93623a45e02ac2ddaee8b9']),
  'sounds/palm.wav': Object.freeze(['ec3acd2c41e9f6de8ac07236d58f04466609fd5ee8044674d93e4301fef0d79f']),
  'THIRD_PARTY_LICENSES.txt': Object.freeze(['d6599257f140a9fad8cdb9b52ee3501da9fb0d37aad489c3b9d93fd8e58964b2']),
});

const PET_HAKIMI_HD_MIN_VERSION = '1.0.0';

const PET_HAKIMI_HD_TRUSTED_FILES = Object.freeze({
  'sheets/click_happy_0.webp': Object.freeze(['41b1689dea833974cadcfa6dcd68be6455d640c51fe0fe79e47a7f1b99d9567c']),
  'sheets/click_happy_1.webp': Object.freeze(['ce2ee1dd7849f62dc444badd26dcc1870bc9b20b52aae664bd4f28f518b091f5']),
  'sheets/click_shy_0.webp': Object.freeze(['960f3b281d0d54b6923c01231491c2908b7949ea59d09ae01f9b1676f6f6ebf0']),
  'sheets/click_shy_1.webp': Object.freeze(['98bfb1f7fb0c83766de2ba1d5e504d752f7f65f96c28e76db2072007fed14ece']),
  'sheets/click_tickle_0.webp': Object.freeze(['e7d8de89ec2c1136666b8693f120aabc731133d1350c4c999002d5d6e53f703f']),
  'sheets/click_tickle_1.webp': Object.freeze(['40ed88c08bcab57efb46fa44c7147df780840aeed5b5108075629b86d6d8d495']),
  'sheets/click_tsundere_0.webp': Object.freeze(['d20adb57281994547e8645de1a3a815929dda0659a9b632903ff14b6e5867845']),
  'sheets/click_tsundere_1.webp': Object.freeze(['98172f1232df9cb5eef305507782e3a61e0b01e11fe16358d54eebecda39454c']),
  'sheets/click_wave_0.webp': Object.freeze(['bd1b6ebbbf620273453a89847b6e29be84892e5762b7210249310ebc6248cada']),
  'sheets/click_wave_1.webp': Object.freeze(['b752a9a6f21680832724c1ac013fd3c40d7f68bbd8f9e2129ab8f90768e0cf3f']),
  'sheets/drag_0.webp': Object.freeze(['803295d6772b0f325ace2f3f611fda23872ed3c4bceefd9095e786d9198dfa97']),
  'sheets/drag_1.webp': Object.freeze(['cd1f43e86eb04ea8542545ece0b01b2ce52088164625c8785f9f4f9c4ce308f8']),
  'sheets/drowsy.png': Object.freeze(['3f45b28696e687695125b0de44dcebf3ef8cc1607e05b851224a06a20e07c76e']),
  'sheets/eat_token_0.webp': Object.freeze(['d548da8a47ad444477b434ed92102eef4c882b143af0b03f2afbc9b9423967ab']),
  'sheets/eat_token_1.webp': Object.freeze(['e52affdb94b69b9d34eb53f95dadf3acd07230653fb0b801c52bc278b10ff38f']),
  'sheets/idle_0.webp': Object.freeze(['c7775831b4fd4d2185642e25422efc1382ed330f7dfef2057475e0415f8e3842']),
  'sheets/idle_1.webp': Object.freeze(['115abef8c3d8c84b35034ed1ee5df2ce725e2dfa77dd865aa17b6526dfdf7b46']),
  'sheets/manifest.json': Object.freeze(['adee005ececa1e206af59aeda1ceeb5aa32483964ec4795d1c58f4b15f77c4c7']),
  'sheets/move_crab_0.webp': Object.freeze(['8b91b1e6ea00e5abe7541e4d6712799f6a76114c88237b4848cfd7aa38da62bf']),
  'sheets/move_crab_1.webp': Object.freeze(['de5900309b7dcf92a982c8b399f564dfeb9b6bad2f046b75b935cdd14b2b7d4f']),
  'sheets/move_run_0.webp': Object.freeze(['f3e7bb6d8fd7c154df803b0d899848a1a25dd7e6e92406b339b904fb582fd0c6']),
  'sheets/move_run_1.webp': Object.freeze(['f3e7bb6d8fd7c154df803b0d899848a1a25dd7e6e92406b339b904fb582fd0c6']),
  'sheets/move_step_0.webp': Object.freeze(['c510239d1d320c7c53ca70d2f3274f6235359fe2febc3f5570fe703039ae85ed']),
  'sheets/move_step_1.webp': Object.freeze(['521b8a73cbb4d7c43f628c3a4560ab4e17d187c48a2af7d0b52dffad4b18b685']),
  'sheets/rest.png': Object.freeze(['e86dbabd057cb2b547d93317f2f1d10e6215c93b9290015a89853a3cd2cbf9be']),
  'sheets/sleep.png': Object.freeze(['86c43288331cf85e674c197e54f82d9a806b2b82718ec4dbf7656739857ac121']),
  'sheets/turn_0.webp': Object.freeze(['3b210e7ab175c427eb38e6b530789f44be52b6ebb7bb243be9b457e35f716e61']),
  'sheets/turn_1.webp': Object.freeze(['3d112cd149ce2d9d27c2f0f3d8ce698acbe2e84a2859e14f3ea396fcd12cb496']),
  'sheets/work_error_0.webp': Object.freeze(['20e9c00093984d10ea33c708585e94dd1caa790760dbd62d512edc4cb73d9ddf']),
  'sheets/work_error_1.webp': Object.freeze(['1f5b7d582dc95d66c9ccce58259abe2e3499d4bfde2ee760eab62bb4cd2770a5']),
  'sheets/work_result_0.webp': Object.freeze(['ca7cd6a58c8ca81ca2f6493495e025217aa41a55fb79006bd4f74c848be62cf7']),
  'sheets/work_result_1.webp': Object.freeze(['85ed8d2f62a6bc94c6951f745c7178fe8167cf247686a905abfc26a289993446']),
  'sheets/work_success_0.webp': Object.freeze(['c7bbd5128a53837b79b507d734b261c67bd38f19ddcf7973276a1330136e83d8']),
  'sheets/work_success_1.webp': Object.freeze(['2aaeabe6bec21793fc879e5ff735fa4218df6399d6bd7d099b1738cd46f0d4fc']),
  'sheets/work_think_0.webp': Object.freeze(['72623e1bf1f8448983e56d10b44a23b43ca0feb61793a6449449a1e01fe674d1']),
  'sheets/work_think_1.webp': Object.freeze(['440188ba9a5b755c9bcbf2ff749abf447282cc8cafcb357d46c279f1b6b13460']),
  'sheets/work_tool_0.webp': Object.freeze(['f001f593c8702b9ce8dd9650f0181ed458a094d5a78d59320ef4eb27e693a067']),
  'sheets/work_tool_1.webp': Object.freeze(['97e68361bebb1ed79a66ee05ade378065f539f0ddb51e549bfb66cb34b05a63a']),
  'sheets/work_wait_0.webp': Object.freeze(['6fde4f45a846dfce93d9d0ca2a921013bfbf89aaa5580cb35e1c55a25bcbe81d']),
  'sheets/work_wait_1.webp': Object.freeze(['c0bf2a2c703126b46091f67c7bf6bbc240badc1406eaf8347414e46977c80d9c']),
  'sounds/alert.wav': Object.freeze(['76a5198a492431d88e273d1367a3e5971db4947d20355491da2d33eeff52de1b']),
  'sounds/bonk.wav': Object.freeze(['7b2a3e153e4f9fbd3ead2669c51b7327d92da05f0ec41b1f061233b8a9120642']),
  'sounds/hiss.wav': Object.freeze(['42a95bba6aa51ac7bbb4affeecb1fde16e1f1eb327898257cfd6004690d48d65']),
  'sounds/land.wav': Object.freeze(['fb2becea6777b83df022750d2f09dad70cac0c21fee4e43a10339893068cb930']),
  'sounds/nom.wav': Object.freeze(['406d71c6122f1904198e83b8b63eac61c6c8945a5abf0999a4d53ba66716c289']),
  'sounds/nya.wav': Object.freeze(['2a9e5daf551f288bd4db9df5470c768c2f2515203c93623a45e02ac2ddaee8b9']),
  'sounds/palm.wav': Object.freeze(['ec3acd2c41e9f6de8ac07236d58f04466609fd5ee8044674d93e4301fef0d79f']),
  'THIRD_PARTY_LICENSES.txt': Object.freeze(['d6599257f140a9fad8cdb9b52ee3501da9fb0d37aad489c3b9d93fd8e58964b2']),
});

/**
 * 校验文件摘要是否命中多版本 SHA-256 白名单（兼容单字符串与字符串数组）。
 */
function isTrustedFileDigest(trustedFilesMap, fileName, digest) {
  if (!trustedFilesMap || typeof trustedFilesMap !== 'object' || !Object.hasOwn(trustedFilesMap, fileName)) return false;
  const accepted = trustedFilesMap[fileName];
  if (typeof digest !== 'string' || !digest) return false;
  if (Array.isArray(accepted)) return accepted.includes(digest);
  return typeof accepted === 'string' && accepted === digest;
}

const WGC_BRIDGE_REL = 'bin/obsidian-prism-wgc-bridge.exe';

// v1.0.0 signed legacy binary hash (keeps --token-only protocol compat).
// CI build-time updater (scripts/build-dlc-pack.mjs --register-wgc-exe / --register-wgc-sha256)
// appends v1.1.0+ SignPath-signed binary SHA-256 entries into WGC_TRUSTED_EXE_SHA256 below.
const WGC_TRUSTED_EXE_SHA256 = Object.freeze([
  '11a2cb29bef0986125dd916ec77bc45dd9ce8bd06b241499e0c3f99e997d4b83',
  '3ab6b34bfb54e2b1e402965aa47b46f85fff55e52d4574fbc4d0f44edc4e2cab',
  'd33dda446b2ee2c97b0b6d9c7ff68a9ee1bf6144ed22ac94bdd0a7c7dc0da78c',
  'b8bda8b31b5fcea9456ed05121b5886ba1f5770ae42a9250dbbd4f1377a2f896',
  'ba0478d57f006d7b952922b9a8028631559fe77f0d2964351c320a611484f4f1',
  'c8a521524ca133e594a8a18229afb2fb0ad3b86ad54fc16ecace802b9bc5ab65',
  // WGC_TRUSTED_EXE_SHA256_APPEND_MARKER
]);

// Both shipped v1 Borealis cover revisions use this same activation manifest.
const LEGACY_THEME_MANIFEST_METADATA_SHA256 = 'ee606e80b4def487821dd8111739c6fa5789797d13d22bc781f29072f7f6ac55';

const DLC_OFFICIAL_ED25519_PUBKEYS = Object.freeze(['x2uDORYuzN7hb7bS//VtS+WtpKSlcTgEPGPeaOZAojE=']);
const OFFICIAL_THEME_PACKS = Object.freeze({
  'theme-borealis': Object.freeze({ themeId: 'borealis', parentModule: 'appearance' }),
});

/**
 * 构造 DLC 清单完整性规范化签名原文（L0 纯函数，零副作用）。
 */
function canonicalJson(value, depth = 0) {
  if (depth > 16) throw new Error('DLC manifest exceeds metadata depth budget');
  if (Array.isArray(value)) return '[' + value.map((item) => canonicalJson(item, depth + 1)).join(',') + ']';
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).filter((key) => value[key] !== undefined).sort();
    return '{' + keys.map((key) => JSON.stringify(key) + ':' + canonicalJson(value[key], depth + 1)).join(',') + '}';
  }
  return JSON.stringify(value);
}

function buildDlcThemeMetadataPayload(manifest) {
  const { integrity, ...metadata } = manifest;
  return canonicalJson(metadata);
}

function buildDlcIntegritySignPayload(manifest) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return '';
  const id = typeof manifest.id === 'string' ? manifest.id.trim() : '';
  const version = typeof manifest.version === 'string' ? manifest.version.trim() : '';
  if (!id || !version || /[\r\n]/.test(id) || /[\r\n]/.test(version)) return '';
  const files = manifest.integrity?.files;
  if (!files || typeof files !== 'object' || Array.isArray(files)) return '';
  const proto = Object.getPrototypeOf(files);
  if (proto !== Object.prototype && proto !== null) return '';
  const keys = Object.keys(files);
  if (keys.length === 0) return '';
  const sigVersion = manifest.integrity?.sigVersion;
  if (sigVersion === 2) {
    if (manifest.kind !== 'theme' || manifest.integrity.sigAlg !== 'ed25519') return '';
    const { signature, ...integrity } = manifest.integrity;
    return 'obsidian-prism-dlc-v2\n' + canonicalJson({ ...manifest, integrity });
  }
  if (sigVersion !== undefined) return '';
  keys.sort();
  const lines = [];
  for (const rel of keys) {
    if (!rel || /[\r\n]/.test(rel) || files[rel] === null || files[rel] === undefined) return '';
    const digest = String(files[rel]).trim().toLowerCase();
    if (!digest || /[\r\n]/.test(digest)) return '';
    lines.push(`${rel}:${digest}`);
  }
  return `obsidian-prism-dlc-v1\n${id}\n${version}\n${lines.join('\n')}`;
}

module.exports = {
  PERIODIC_3D_MIN_VERSION,
  PERIODIC_3D_TRUSTED_FILES,
  PET_HAKIMI_MIN_VERSION,
  PET_HAKIMI_TRUSTED_FILES,
  PET_HAKIMI_HD_MIN_VERSION,
  PET_HAKIMI_HD_TRUSTED_FILES,
  WGC_BRIDGE_REL,
  WGC_TRUSTED_EXE_SHA256,
  DLC_OFFICIAL_ED25519_PUBKEYS,
  LEGACY_THEME_MANIFEST_METADATA_SHA256,
  buildDlcThemeMetadataPayload,
  OFFICIAL_THEME_PACKS,
  isTrustedFileDigest,
  buildDlcIntegritySignPayload,
};
