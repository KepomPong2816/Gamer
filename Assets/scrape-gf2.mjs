import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUTPUT_DIR = path.resolve('GirlFrontline2');
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const SOURCES = [
  {
    name: 'exilium',
    pageUrl: 'https://gf2exilium.sunborngame.com/main',
    referer: 'https://gf2exilium.sunborngame.com/',
    allowedHosts: new Set([
      'gf2exilium.sunborngame.com',
      'gf2-us-cdn.sunborngame.com',
      'gf2-us-image-cdn.sunborngame.com',
    ]),
    seedUrls: [
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/audios/pc-all_4fce78a3af.mp4',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/audios/roles-video-Faelynn_d4f9660d30.mp4',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/audios/roles-video-Koleda_b5bf6be8fe.mp4',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/audios/roles-video-Mityl_d117cc036c.mp4',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/audios/roles-video-Soppo_aec76c4647.mp4',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/audios/roles-video-Welrod_d24d962aea.mp4',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/1_5c8cfadaea.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/2_fec0e890c3.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/3_48cb90969c.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/4_7fbe5bb67e.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/GF2EXILIUM_c97e91ecec.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/all-bg_9a0973b3da.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/bg_ab4d61ac33.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/block_2ad5471faa.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/brief_cc3f305100.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/button-next-active_13e80c0d78.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/button-prev-active_35d64bec47.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/colse_9808f02e75.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/convod-bg_7b40828d60.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/dub-dian_e310859399.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/en-Soppo_8a90ce975f.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/en-micateam-sunborn-logo_dbadbaa54e.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/events_63c49106e3.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/ex2lium-icon_ce04aa9106.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/ex2lium_0420ea5d3f.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/exilium1_526ce1ab11.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/exilium2_d8aa65d4bf.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/exilium3_34ff5d56e1.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/footer-ESRB-MATURE_e23924ddb1.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/footer-PEGI-16_abddc88383.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/from-all-bg_03aaebb023.jpg',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/from-bg_ab4d61ac33.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/frontline2_e4edcfa773.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/girls_b311f79ea1.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/goods-bg_60f7f10a0d.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/goods-swiper-pagination-active_5b440b78c5.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/goods-swiper-pagination_d95bbedc89.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/head-Faelynn_37f8802e09.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/head-Koleda_a0ed740c0d.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/head-Mityl_dca84bd6c7.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/head-Soppo_e6c112651f.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/head-Welrod_39b4f9bedd.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/home-down-appStore_b1cd98af0a.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/home-down-googlePlay_e0d3fcfd9e.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/home-down-pc_c84aa155c9.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/hot_8ec96e8f89.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/ilus-Faelynn_af5b1e9b65.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/ilus-Koleda_5295183740.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/ilus-Mityl_a6a757bbd2.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/ilus-Soppo_02e8d4afdc.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/ilus-Welrod_d37b20627f.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/ilus-bg_7e2af63118.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/img-front-0_0f2a11bdd8.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/img-front-1_df30271e15.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/img-side-0_3b98bd9560.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/img-side-1_c75f77eedc.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/input-bg_adee9fc296.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/left-top-dian_43b8415f19.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/loading-bg_f4ad41e9c5.jpg',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/logo-200.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/main-bg-add_56b4fbeaec.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/main-bg-rectangle_6cd995c47d.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/main-img-0_16845a0373.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/main-img-1_de62885db0.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/mic-icon-active_c654177a15.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/mic-icon_caee0e9f28.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/more-bg_c266cd8d05.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/name-en-0_8b0c023b2b.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/name-en-1_91637c4369.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/notice-bg_6f22a62a12.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/notice-details-bg_75f945515e.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/notice-details-line_5a6e5dbde6.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/notice_ffc5bdd2e7.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/orange_4cf30d8de1.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/pagination-active_f081010536.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/pagination-line_b4725fe5f9.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/pagination_0f12b0065a.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/rail_cb450ee5f4.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/red-ribbon_ffa37296ce.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/role-bg-bottom_32b4ed94e5.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/role-bg-top_8785ac5a05.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/role-bg_da03870f04.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/role-class-1_a20bfb37cd.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/role-des-bg_525766091a.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/role-name-des-dian_859dc6e9ff.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/role-name-des-line_cd108977e0.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/role-see-lihui_93ff22f910.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/role-see-more_a8c6bf6ea0.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/role-see-video_741f818c29.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/roles-img-Soppo_c8534e4d46.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/rule-bg_9d6d916790.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/set-bg_4696769d07.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/slogan_ece204a12e.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/text-active-icon_74306b0f3b.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/text-bg_25dba29906.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/title-bg_504ee0156f.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/title-text-bg_c70a1eec4e.png',
      'https://gf2-us-cdn.sunborngame.com/prod/website/official_zf/pc/image/toast-bg_8e9cdbeade.png',
      'https://gf2-us-image-cdn.sunborngame.com/prod/website/cms/035F3FCF11A40947B720A571B94D6241.png',
      'https://gf2-us-image-cdn.sunborngame.com/prod/website/cms/2EDC0DF648C5758BC0C19EFE9647DC65.png',
      'https://gf2-us-image-cdn.sunborngame.com/prod/website/cms/47CB821BEE8B01FEF89F75053422ACC3.png',
      'https://gf2-us-image-cdn.sunborngame.com/prod/website/cms/797E54BF2AA5CF6A2615C0C896250BB3.png',
      'https://gf2-us-image-cdn.sunborngame.com/prod/website/cms/8B597BBB3C1EC5251E44A2E23B0D1874.png',
      'https://gf2-us-image-cdn.sunborngame.com/prod/website/cms/8FA69F7C985AB448D3BA809D80A533A4.jpeg',
      'https://gf2-us-image-cdn.sunborngame.com/prod/website/cms/9D2BD5C61A19B9ECFB1F5D0FA20C075C.png',
      'https://gf2-us-image-cdn.sunborngame.com/prod/website/cms/D51224083349942BBF51BAF42A107B0D.png',
      'https://gf2-us-image-cdn.sunborngame.com/prod/website/cms/DE624719F995D5DEE40AD8A934704687.png',
      'https://gf2-us-image-cdn.sunborngame.com/prod/website/cms/E25883E573809A91F744239AAB3F57CD.png',
    ],
  },
  {
    name: 'store',
    pageUrl: 'https://gfl-store.com/',
    referer: 'https://gfl-store.com/',
    allowedHosts: new Set(['gfl-store.com', 'cdn.shopify.com']),
    seedUrls: [
      'https://gfl-store.com/cdn/shop/files/20260623-142507.907-1.png?v=1782197456',
      'https://gfl-store.com/cdn/shop/files/20260623-142507.907-2_ad9d2a5a-e744-4264-928f-3af8781e4d40.png?v=1782197653',
      'https://gfl-store.com/cdn/shop/files/20260916-110159.525-1.jpg?v=1789527809',
      'https://gfl-store.com/cdn/shop/files/20260916-110159.525-2.jpg?v=1789527811',
      'https://gfl-store.com/cdn/shop/files/20260921-102504.236-1.png?v=1789962047',
      'https://gfl-store.com/cdn/shop/files/20260921-102504.236-2.png?v=1789962048',
      'https://gfl-store.com/cdn/shop/files/20260924-101507.png?v=1790220990',
      'https://gfl-store.com/cdn/shop/files/20260924-101521.png?v=1790221009',
      'https://gfl-store.com/cdn/shop/files/20260928-122736.png?v=1790569756',
      'https://gfl-store.com/cdn/shop/files/20260928-122743.png?v=1790569758',
      'https://gfl-store.com/cdn/shop/files/20261029-102153.png?v=1793255646',
      'https://gfl-store.com/cdn/shop/files/20261029-140222.png?v=1793255639',
      'https://gfl-store.com/cdn/shop/files/20261113-124142.png?v=1794544976',
      'https://gfl-store.com/cdn/shop/files/20261113-124148.png?v=1794544978',
      'https://gfl-store.com/cdn/shop/files/3_b5e00128-ba30-4bd7-9e1e-60eb61e37210.jpg?v=1772437629',
      'https://gfl-store.com/cdn/shop/files/BlackCatVer-HK416-BODYPILLOW.png?v=1772662184',
      'https://gfl-store.com/cdn/shop/files/C_2026_1_2c362c0f-abc1-4e76-8d9d-dca2b6603444.png?height=106&v=1774326284',
      'https://gfl-store.com/cdn/shop/files/ChibiCharacterSticker_ba685ead-3b32-431e-9148-664e2b0bf6c0.png?v=1794393376',
      'https://gfl-store.com/cdn/shop/files/DEFYMetalMoralePatch-1.png?v=1794393183',
      'https://gfl-store.com/cdn/shop/files/DEFYMetalMoralePatch-2.png?v=1794393485',
      'https://gfl-store.com/cdn/shop/files/GIRLS_FRONTLINE.png?v=1770450205',
      'https://gfl-store.com/cdn/shop/files/GIRLS_FRONTLINE_PHONE.png?v=1770450222',
      'https://gfl-store.com/cdn/shop/files/Group_450.png?v=1770453068',
      'https://gfl-store.com/cdn/shop/files/Group_451.png?v=1770453068',
      'https://gfl-store.com/cdn/shop/files/Group_452.png?v=1770453068',
      'https://gfl-store.com/cdn/shop/files/Group_453.png?v=1770453068',
      'https://gfl-store.com/cdn/shop/files/Group_454.png?v=1770453068',
      'https://gfl-store.com/cdn/shop/files/HASUKI_112_PA011_NTW-20_-9_1.jpg?v=1772872965',
      'https://gfl-store.com/cdn/shop/files/I.O.P.T-dollSeriesMetalDogTag-1.png?v=1794393466',
      'https://gfl-store.com/cdn/shop/files/I.O.P.T-dollSeriesPlushDoll.png?v=1793956947',
      'https://gfl-store.com/cdn/shop/files/IliadCollectionSet-Exilium.png?v=1793956927',
      'https://gfl-store.com/cdn/shop/files/NENDOROID-SPRINGFIELD.png?v=1770442977',
      'https://gfl-store.com/cdn/shop/files/NENDOROID-ST_AR-15.png?v=1774337418',
      'https://gfl-store.com/cdn/shop/files/PlushCharm_0702013c-dea5-4f9d-9d7f-0453de78fea9.png?v=1794393317',
      'https://gfl-store.com/cdn/shop/files/TaskForceDEFY-MeshCoinPurse.png?v=1793956975',
      'https://gfl-store.com/cdn/shop/files/Thompson-ColorblockHoodie-Gray.png?v=1776147882',
      'https://gfl-store.com/cdn/shop/files/favicon.png?crop=center&height=32&v=1773226951&width=32',
      'https://gfl-store.com/cdn/shop/files/kv1200x680.jpg?v=1773223043',
    ],
  },
];

const CATEGORY_BY_EXT = {
  '.png': 'images',
  '.jpg': 'images',
  '.jpeg': 'images',
  '.webp': 'images',
  '.gif': 'images',
  '.avif': 'images',
  '.mp4': 'videos',
  '.webm': 'videos',
  '.svg': 'icons',
  '.ico': 'icons',
};

const MEDIA_EXT_PATTERN = /\.(png|jpe?g|webp|gif|avif|svg|ico|mp4|webm)$/i;

/** Parse and validate a media URL against allowed hosts; return { canonicalKey, href } or null. */
function normalizeMediaUrl(rawUrl, baseUrl, allowedHosts) {
  if (!rawUrl) return null;
  let trimmed = rawUrl.trim().replace(/^['"]|['"]$/g, '');
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return null;
  if (trimmed.startsWith('//')) trimmed = `https:${trimmed}`;

  let parsed;
  try {
    parsed = new URL(trimmed, baseUrl);
  } catch {
    return null;
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) return null;
  if (!allowedHosts.has(parsed.hostname)) return null;

  parsed.hash = '';
  if (!MEDIA_EXT_PATTERN.test(parsed.pathname)) return null;

  const canonicalKey = `${parsed.origin}${parsed.pathname}`;
  return { canonicalKey, href: parsed.href };
}

/** Discover extra media URLs from source HTML and linked stylesheets without duplicating canonical paths. */
async function discoverAdditionalUrls(source, urlMap) {
  const headers = {
    'User-Agent': USER_AGENT,
    Referer: source.referer,
  };

  let html = '';
  try {
    const res = await fetch(source.pageUrl, { headers, signal: AbortSignal.timeout(30000) });
    if (!res.ok) {
      console.warn(`[${source.name}] HTML fetch returned HTTP ${res.status}, continuing with seed list.`);
      return;
    }
    html = await res.text();
  } catch (err) {
    console.warn(`[${source.name}] HTML fetch failed (${err.message}), continuing with seed list.`);
    return;
  }

  // Strict boundary excludes (, ), ;, quotes, angle brackets, backslash, whitespace
  const absOrProtoRelRegex = /(?:https?:)?\/\/[^\s"'<>\\();]+\.(?:png|jpe?g|webp|gif|avif|svg|ico|mp4|webm)(?:\?[^\s"'<>\\();]*)?/gi;
  for (const match of html.matchAll(absOrProtoRelRegex)) {
    const norm = normalizeMediaUrl(match[0], source.pageUrl, source.allowedHosts);
    if (norm && !urlMap.has(norm.canonicalKey)) {
      urlMap.set(norm.canonicalKey, norm.href);
    }
  }

  const cssUrls = new Set();
  const linkRegex = /<link\b[^>]*rel=["'][^"']*stylesheet[^"']*["'][^>]*href=["']([^"']+)["'][^>]*>/gi;
  const linkRegexAlt = /<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["'][^"']*stylesheet[^"']*["'][^>]*>/gi;
  for (const regex of [linkRegex, linkRegexAlt]) {
    for (const match of html.matchAll(regex)) {
      try {
        cssUrls.add(new URL(match[1], source.pageUrl).href);
      } catch {
        // Ignore malformed URLs
      }
    }
  }

  const cssUrlFnRegex = /url\(\s*([^)]+?)\s*\)/gi;
  for (const cssUrl of cssUrls) {
    try {
      const cssRes = await fetch(cssUrl, { headers, signal: AbortSignal.timeout(30000) });
      if (!cssRes.ok) continue;
      const cssText = await cssRes.text();
      for (const match of cssText.matchAll(cssUrlFnRegex)) {
        const norm = normalizeMediaUrl(match[1], cssUrl, source.allowedHosts);
        if (norm && !urlMap.has(norm.canonicalKey)) {
          urlMap.set(norm.canonicalKey, norm.href);
        }
      }
    } catch {
      // Non-fatal stylesheet fetch failure
    }
  }
}

/** Decode percent-encoded filenames safely and sanitize Windows-illegal characters. */
function safeDecodeFilename(rawName) {
  let decoded = rawName;
  try {
    decoded = decodeURIComponent(rawName);
  } catch {
    decoded = rawName;
  }
  return decoded.replace(/[<>:"/\\|?*]/g, '_');
}

/** Allocate a unique relative file path under <source>/<category>/, avoiding collisions. */
function allocateTargetFile(sourceName, assetUrl, usedNamesByCategory) {
  const parsed = new URL(assetUrl);
  const segments = parsed.pathname.split('/').filter(Boolean);
  const rawName = segments.at(-1) || 'asset';
  const decodedName = safeDecodeFilename(rawName);
  const ext = path.posix.extname(decodedName).toLowerCase();
  const category = CATEGORY_BY_EXT[ext] ?? 'images';

  if (!usedNamesByCategory.has(category)) {
    usedNamesByCategory.set(category, new Set());
  }
  const used = usedNamesByCategory.get(category);

  let candidate = decodedName;
  if (used.has(candidate)) {
    const parent = segments.length >= 2 ? safeDecodeFilename(segments.at(-2)) : 'dup';
    candidate = `${parent}_${decodedName}`;
  }
  if (used.has(candidate)) {
    const stem = path.posix.basename(decodedName, ext);
    let idx = 2;
    while (used.has(`${stem}_${idx}${ext}`)) idx += 1;
    candidate = `${stem}_${idx}${ext}`;
  }

  used.add(candidate);
  return {
    source: sourceName,
    category,
    filename: candidate,
    relPath: path.posix.join(sourceName, category, candidate),
  };
}

async function runWithConcurrency(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function runWorker() {
    while (true) {
      const current = nextIndex;
      nextIndex += 1;
      if (current >= items.length) return;
      results[current] = await worker(items[current], current);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => runWorker());
  await Promise.all(workers);
  return results;
}

async function processSource(source) {
  const urlMap = new Map();
  for (const seedUrl of source.seedUrls) {
    const norm = normalizeMediaUrl(seedUrl, source.pageUrl, source.allowedHosts);
    if (norm) urlMap.set(norm.canonicalKey, norm.href);
  }
  const seedCount = urlMap.size;

  await discoverAdditionalUrls(source, urlMap);
  const allUrls = Array.from(urlMap.values()).sort();
  console.log(`[${source.name}] Discovered ${allUrls.length} unique media URLs (${allUrls.length - seedCount} extra from HTML/CSS).`);

  const usedNamesByCategory = new Map();
  const jobs = allUrls.map((url) => ({
    url,
    referer: source.referer,
    ...allocateTargetFile(source.name, url, usedNamesByCategory),
  }));

  const categoriesPresent = new Set(jobs.map((j) => j.category));
  for (const subdir of categoriesPresent) {
    await mkdir(path.join(OUTPUT_DIR, source.name, subdir), { recursive: true });
  }

  return runWithConcurrency(jobs, 6, async (job) => {
    const outPath = path.join(OUTPUT_DIR, job.source, job.category, job.filename);
    try {
      const res = await fetch(job.url, {
        headers: {
          'User-Agent': USER_AGENT,
          Referer: job.referer,
        },
        signal: AbortSignal.timeout(90000),
      });

      if (!res.ok) {
        return {
          source: job.source,
          url: job.url,
          file: job.relPath,
          category: job.category,
          bytes: 0,
          contentType: res.headers.get('content-type') || '',
          status: `failed (HTTP ${res.status})`,
        };
      }

      const buf = Buffer.from(await res.arrayBuffer());
      await writeFile(outPath, buf);
      return {
        source: job.source,
        url: job.url,
        file: job.relPath,
        category: job.category,
        bytes: buf.length,
        contentType: res.headers.get('content-type') || '',
        status: 'ok',
      };
    } catch (err) {
      return {
        source: job.source,
        url: job.url,
        file: job.relPath,
        category: job.category,
        bytes: 0,
        contentType: '',
        status: `failed (${err.message})`,
      };
    }
  });
}

function summarize(records) {
  const downloaded = records.filter((r) => r.status === 'ok').length;
  return {
    total: records.length,
    downloaded,
    failed: records.length - downloaded,
    byCategory: {
      images: records.filter((r) => r.category === 'images' && r.status === 'ok').length,
      videos: records.filter((r) => r.category === 'videos' && r.status === 'ok').length,
      icons: records.filter((r) => r.category === 'icons' && r.status === 'ok').length,
    },
  };
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const allRecords = [];
  const bySource = {};
  for (const source of SOURCES) {
    const records = await processSource(source);
    allRecords.push(...records);
    bySource[source.name] = summarize(records);
  }

  const summary = summarize(allRecords);
  const manifest = {
    sources: SOURCES.map((s) => s.pageUrl),
    scrapedAt: new Date().toISOString(),
    summary: {
      ...summary,
      bySource,
    },
    assets: allRecords,
  };

  await writeFile(path.join(OUTPUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

  console.log(`Download complete: ${summary.downloaded}/${summary.total} succeeded, ${summary.failed} failed.`);
  console.log('By source:', JSON.stringify(bySource));
  if (summary.failed > 0) {
    console.log('Failed items:', allRecords.filter((r) => r.status !== 'ok'));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
