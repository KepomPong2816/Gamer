import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const TARGET_PAGE = 'https://warthunder.com/en';
const ORIGIN = 'https://warthunder.com';
const OUTPUT_DIR = path.resolve('WarThunder');
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const ALLOWED_HOSTS = new Set([
  'warthunder.com',
  'staticfiles.warthunder.com',
  'login.gaijin.net',
]);

const SEED_URLS = [
  // Images — .jpg (30)
  'https://staticfiles.warthunder.com/upload/image/!2026/12/video/_thumbs/519x177/2_63_spinner_5c531007d9fce9e34932981c64fa9ad0_519x177_1e1f803d7aede007d01d516c61c0e6b7.jpg',
  'https://staticfiles.warthunder.com/upload/image/0_2022_Anons/Aircraft/_thumbs/519x293/378x213_anons_mirage_2000_9ead_uae_942ca63b706302d5e2ac865161cba725_519x293_6040012657e2b11fbc99b80bf612e69f.jpg',
  'https://staticfiles.warthunder.com/upload/image/0_2022_Anons/Aircraft/_thumbs/519x293/F_35A_7_Anons_0897409c5fc2fa31ebc6c641f5556cf5_519x293_70327518193b63a33d2b3947fc9f4c17.jpg',
  'https://staticfiles.warthunder.com/upload/image/0_2022_Anons/Ground/_thumbs/519x293/378_t_34_1941_1ba6f07f4f1d1873eeeaa25aab29f5b5_519x293_c21c3c069ed444ef726c04f7d3781176.jpg',
  'https://staticfiles.warthunder.com/upload/image/0_2022_Anons/Ground/_thumbs/519x293/378x213_anons_t_34_85_tpo_50_087e1cf8d20a19c9edcc01e72d403b62_519x293_6119df16a949091abdf4ae017499c676.jpg',
  'https://staticfiles.warthunder.com/upload/image/0_2022_Anons/Ground/_thumbs/519x293/378x213_anons_t_34_85_tpo_50_e304f18fb81c5a9c2a8fbe10b64c3e48_519x293_e6808bea3ec24152c1361169e585a1ee.jpg',
  'https://staticfiles.warthunder.com/upload/image/0_2022_Anons/Ground/_thumbs/519x293/ammo_2_Anons_c0cb8aa312cdd254bb4271b634716e10_519x293_70ec90ff42c54ff9dcb4957705d3e2a9.jpg',
  'https://staticfiles.warthunder.com/upload/image/0_2022_Anons/Navy/_thumbs/519x293/sub_2_Anons_573eeb1ae2a230bf9646f5c82bbe7559_519x293_f878dd6b0fd9059af75825303fb8c879.jpg',
  'https://staticfiles.warthunder.com/upload/image/0_2022_Anons/Other/_thumbs/519x293/378x213_THUMBNAIL_dd34a53d8e472fb1389da06302105fb1_519x293_54137630ea9e1661dc2b5d87995150cb.jpg',
  'https://staticfiles.warthunder.com/upload/image/0_2022_Anons/Other/_thumbs/519x293/378x213_anons_eagles_shadow_logo_eng_8d72f6d58d32a5fd0451de98bd541fc0_519x293_cfa676c20a4af2261b12c89e16e65f9a.jpg',
  'https://staticfiles.warthunder.com/upload/image/Carousel/880x300_spinner_eagles_shadow_946d52d0c8bf786a3818a6aca5d3f72c.jpg',
  'https://staticfiles.warthunder.com/upload/image/Carousel/880x300_spinner_germ_panzerjager_panther_g2_9d5105f06672ffa57effb3db15dafaff.jpg',
  'https://staticfiles.warthunder.com/upload/image/Carousel/880x300_spinner_t_34_85_tpo_50_5d6831d5f33a9a19841030ea7662adc9.jpg',
  'https://staticfiles.warthunder.com/upload/image/Carousel/spinner_eagleshadow_preorders_f050cd09db8daa38d8a31d748b246ed2.jpg',
  'https://staticfiles.warthunder.com/upload/image/video/1920x1080_youtube_cover_eagles_shadow_eng_053ace48e4334af3e3cc1245e32c32f7.jpg',
  'https://staticfiles.warthunder.com/upload/image/video/1920x1080_youtube_cover_sky_odyssey_eng_41598edb90a9a23412334ac8c24e4a4a.jpg',
  'https://staticfiles.warthunder.com/upload/image/video/259_Sky_Odyssey_trailer_0904fe47c41a48bdfb69edc58a675016.jpg',
  'https://staticfiles.warthunder.com/upload/image/video/2_61_Eagles_Shadow_tr_d55dd2f0ec20a84ab52bbb94f2021f46.jpg',
  'https://warthunder.com/assets/img/jpg/quick-link__about.jpg',
  'https://warthunder.com/assets/img/jpg/quick-link__community.jpg',
  'https://warthunder.com/assets/img/jpg/quick-link__start-guide.jpg',
  'https://warthunder.com/assets/img/jpg/quick-link__wiki.jpg',
  'https://warthunder.com/assets/img/jpg/widget-about-game.jpg',
  'https://warthunder.com/assets/img/jpg/widget-exchange.jpg',
  'https://warthunder.com/assets/img/jpg/widget-shop.jpg',
  'https://warthunder.com/assets/img/jpg/widget-shop_big.jpg',
  'https://warthunder.com/assets/img/jpg/widget-social.jpg',
  'https://warthunder.com/assets/img/jpg/widget-tournament.jpg',
  'https://warthunder.com/assets/img/jpg/widget-wiki.jpg',
  'https://warthunder.com/i/opengraph-wt.jpg',

  // Images — .webp (2)
  'https://warthunder.com/assets/img/webp/wtm-banner-picture.webp',
  'https://warthunder.com/i/bg-fon/site_theme_eagles_shadow_aw_249_pre_serie.webp?v=655538fa',

  // Images — .png (21)
  'https://warthunder.com/assets/img/png/pegi/en/in-game-purchases.png',
  'https://warthunder.com/assets/img/png/pegi/en/violence.png',
  'https://warthunder.com/assets/img/png/rating/pegi-16.png',
  'https://warthunder.com/i/favicons/android-icon-192x192.png',
  'https://warthunder.com/i/favicons/apple-touch-icon-114x114.png',
  'https://warthunder.com/i/favicons/apple-touch-icon-120x120.png',
  'https://warthunder.com/i/favicons/apple-touch-icon-144x144.png',
  'https://warthunder.com/i/favicons/apple-touch-icon-152x152.png',
  'https://warthunder.com/i/favicons/apple-touch-icon-180x180.png',
  'https://warthunder.com/i/favicons/apple-touch-icon-57x57.png',
  'https://warthunder.com/i/favicons/apple-touch-icon-60x60.png',
  'https://warthunder.com/i/favicons/apple-touch-icon-72x72.png',
  'https://warthunder.com/i/favicons/apple-touch-icon-76x76.png',
  'https://warthunder.com/i/favicons/apple-touch-icon.png',
  'https://warthunder.com/i/favicons/favicon-16x16.png',
  'https://warthunder.com/i/favicons/favicon-32x32.png',
  'https://warthunder.com/i/favicons/mstile-144x144.png',
  'https://warthunder.com/i/favicons/mstile-150x150.png',
  'https://warthunder.com/i/favicons/mstile-310x150.png',
  'https://warthunder.com/i/favicons/mstile-310x310.png',
  'https://warthunder.com/i/favicons/mstile-70x70.png',

  // Icons / SVGs — .ico & .svg (38)
  'https://warthunder.com/i/favicons/favicon.ico',
  'https://login.gaijin.net/gcm/flags/flag_en.svg',
  'https://login.gaijin.net/gcm/icon-gjn.svg',
  'https://warthunder.com/assets/img/svg/colored/logo-warthunder-new.svg',
  'https://warthunder.com/assets/img/svg/icon-arrow.svg',
  'https://warthunder.com/assets/img/svg/icon-arrow_small.svg',
  'https://warthunder.com/assets/img/svg/icon-book.svg',
  'https://warthunder.com/assets/img/svg/icon-cup.svg',
  'https://warthunder.com/assets/img/svg/icon-gear.svg',
  'https://warthunder.com/assets/img/svg/icon-joystick.svg',
  'https://warthunder.com/assets/img/svg/icon-out.svg',
  'https://warthunder.com/assets/img/svg/icon-pin.svg',
  'https://warthunder.com/assets/img/svg/icon-play.svg',
  'https://warthunder.com/assets/img/svg/icon-speech-bubble.svg',
  'https://warthunder.com/assets/img/svg/icon-speech-bubbles.svg',
  'https://warthunder.com/assets/img/svg/icon-userpic_small.svg',
  'https://warthunder.com/assets/img/svg/logo-gaijin.svg',
  'https://warthunder.com/assets/img/svg/logo-gaijin_small.svg',
  'https://warthunder.com/assets/img/svg/platforms/logo-gamepass.svg',
  'https://warthunder.com/assets/img/svg/platforms/logo-linux.svg',
  'https://warthunder.com/assets/img/svg/platforms/logo-mac.svg',
  'https://warthunder.com/assets/img/svg/platforms/logo-oculus.svg',
  'https://warthunder.com/assets/img/svg/platforms/logo-ps4.svg',
  'https://warthunder.com/assets/img/svg/platforms/logo-ps5.svg',
  'https://warthunder.com/assets/img/svg/platforms/logo-steam.svg',
  'https://warthunder.com/assets/img/svg/platforms/logo-vive.svg',
  'https://warthunder.com/assets/img/svg/platforms/logo-windows.svg',
  'https://warthunder.com/assets/img/svg/platforms/logo-xbox-one.svg',
  'https://warthunder.com/assets/img/svg/platforms/logo-xbox-series-xs.svg',
  'https://warthunder.com/assets/img/svg/social/logo-discord.svg',
  'https://warthunder.com/assets/img/svg/social/logo-fb.svg',
  'https://warthunder.com/assets/img/svg/social/logo-inst.svg',
  'https://warthunder.com/assets/img/svg/social/logo-tg.svg',
  'https://warthunder.com/assets/img/svg/social/logo-tw.svg',
  'https://warthunder.com/assets/img/svg/social/logo-twitch.svg',
  'https://warthunder.com/assets/img/svg/social/logo-x.svg',
  'https://warthunder.com/assets/img/svg/social/logo-yt.svg',
  'https://warthunder.com/i/favicons/safari-pinned-tab.svg',

  // Videos (3)
  'https://staticfiles.warthunder.com/upload/image/media/bg/reel-2023.mp4',
  'https://staticfiles.warthunder.com/upload/image/media/bg/reel-2023.webm',
  'https://staticfiles.warthunder.com/upload/image/media/bg/reel-2023.ogv',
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
  '.ogv': 'videos',
  '.svg': 'icons',
  '.ico': 'icons',
};

const MEDIA_EXT_PATTERN = /\.(png|jpe?g|webp|gif|avif|svg|ico|mp4|webm|ogv)$/i;

/** Parse and validate media URLs against allowed hosts, excluding font SVGs. */
function normalizeMediaUrl(rawUrl, baseUrl) {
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
  if (!ALLOWED_HOSTS.has(parsed.hostname)) return null;

  parsed.hash = '';
  if (!MEDIA_EXT_PATTERN.test(parsed.pathname)) return null;

  // Skip font SVG files under /fonts/
  if (parsed.pathname.toLowerCase().includes('/fonts/') && parsed.pathname.toLowerCase().endsWith('.svg')) {
    return null;
  }

  return { canonicalKey: `${parsed.origin}${parsed.pathname}`, href: parsed.href };
}

/** Collect any additional media URLs from HTML and linked non-font stylesheets on allowed hosts. */
async function discoverAdditionalUrls(urlMap) {
  const headers = {
    'User-Agent': USER_AGENT,
    Referer: `${ORIGIN}/`,
  };

  let html = '';
  try {
    const res = await fetch(TARGET_PAGE, { headers, signal: AbortSignal.timeout(30000) });
    if (!res.ok) {
      console.warn(`HTML fetch returned HTTP ${res.status}, continuing with seed list.`);
      return;
    }
    html = await res.text();
  } catch (err) {
    console.warn(`HTML fetch failed (${err.message}), continuing with seed list.`);
    return;
  }

  const absOrProtoRelRegex =
    /(?:https?:)?\/\/[^\s"'<>\\();]+\.(?:png|jpe?g|webp|gif|avif|svg|ico|mp4|webm|ogv)(?:\?[^\s"'<>\\();]*)?/gi;
  for (const match of html.matchAll(absOrProtoRelRegex)) {
    const norm = normalizeMediaUrl(match[0], TARGET_PAGE);
    if (norm && !urlMap.has(norm.canonicalKey)) {
      urlMap.set(norm.canonicalKey, norm.href);
    }
  }

  // Also capture relative paths in HTML like /assets/img/... or /i/...
  const relMediaRegex = /["'](\/(?:assets|i|upload)\/[^\s"'<>\\();]+\.(?:png|jpe?g|webp|gif|avif|svg|ico|mp4|webm|ogv)(?:\?[^\s"'<>\\();]*)?)["']/gi;
  for (const match of html.matchAll(relMediaRegex)) {
    const norm = normalizeMediaUrl(match[1], TARGET_PAGE);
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
        const cssParsed = new URL(match[1], TARGET_PAGE);
        if (!ALLOWED_HOSTS.has(cssParsed.hostname)) continue;
        if (path.posix.basename(cssParsed.pathname).toLowerCase() === 'fonts.css') continue;
        cssUrls.add(cssParsed.href);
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
        const norm = normalizeMediaUrl(match[1], cssUrl);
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

/** Allocate a unique relative file path inside the category directory, avoiding collisions. */
function allocateTargetFile(assetUrl, usedNamesByCategory) {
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
  return { category, filename: candidate, relPath: path.posix.join(category, candidate) };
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

async function main() {
  const urlMap = new Map();
  for (const seedUrl of SEED_URLS) {
    const norm = normalizeMediaUrl(seedUrl, TARGET_PAGE);
    if (norm) urlMap.set(norm.canonicalKey, norm.href);
  }
  const seedCount = urlMap.size;

  await discoverAdditionalUrls(urlMap);
  const allUrls = Array.from(urlMap.values()).sort();
  console.log(`Discovered ${allUrls.length} unique media URLs (${allUrls.length - seedCount} extra from HTML/CSS).`);

  const usedNamesByCategory = new Map();
  const jobs = allUrls.map((url) => ({
    url,
    ...allocateTargetFile(url, usedNamesByCategory),
  }));

  const categoriesPresent = new Set(jobs.map((j) => j.category));
  for (const subdir of categoriesPresent) {
    await mkdir(path.join(OUTPUT_DIR, subdir), { recursive: true });
  }
  await mkdir(OUTPUT_DIR, { recursive: true });

  const records = await runWithConcurrency(jobs, 6, async (job) => {
    const outPath = path.join(OUTPUT_DIR, job.category, job.filename);
    try {
      const res = await fetch(job.url, {
        headers: {
          'User-Agent': USER_AGENT,
          Referer: `${ORIGIN}/`,
        },
        signal: AbortSignal.timeout(90000),
      });

      if (!res.ok) {
        return {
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
        url: job.url,
        file: job.relPath,
        category: job.category,
        bytes: buf.length,
        contentType: res.headers.get('content-type') || '',
        status: 'ok',
      };
    } catch (err) {
      return {
        url: job.url,
        file: job.relPath,
        category: job.category,
        bytes: 0,
        contentType: '',
        status: `failed (${err.message})`,
      };
    }
  });

  const downloaded = records.filter((r) => r.status === 'ok').length;
  const failed = records.length - downloaded;
  const byCategory = {
    images: records.filter((r) => r.category === 'images' && r.status === 'ok').length,
    videos: records.filter((r) => r.category === 'videos' && r.status === 'ok').length,
    icons: records.filter((r) => r.category === 'icons' && r.status === 'ok').length,
  };

  const manifest = {
    source: TARGET_PAGE,
    scrapedAt: new Date().toISOString(),
    summary: {
      total: records.length,
      downloaded,
      failed,
      byCategory,
    },
    assets: records,
  };

  await writeFile(path.join(OUTPUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

  console.log(`Download complete: ${downloaded}/${records.length} succeeded, ${failed} failed.`);
  console.log(`By category -> images: ${byCategory.images}, videos: ${byCategory.videos}, icons: ${byCategory.icons}`);
  if (failed > 0) {
    console.log('Failed items:', records.filter((r) => r.status !== 'ok'));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
