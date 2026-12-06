import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const TARGET_PAGE = 'https://starsavior.com/en';
const ORIGIN = 'https://starsavior.com';
const OUTPUT_DIR = path.resolve('StarSavior');
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const SEED_URLS = [
  // Favicon & OG Meta (2)
  'https://starsavior.com/favicon.ico',
  'https://starsavior.com/api/og-meta/image-019e15f4-d0e0-765d-a38a-f29b95606cd5.webp',

  // Hero, Header & Store Buttons (15)
  'https://starsavior.com/api/home/en/mobile/background-019a75ae-3076-776d-a5fd-cb41bf355ce0.webp',
  'https://starsavior.com/api/home/en/pc/background-019a75ae-573f-77d9-a224-9a6968fe0ce2.webp',
  'https://starsavior.com/api/home/global/button-019f91e4-5464-73dd-a52e-22a46a6b74db.png',
  'https://starsavior.com/api/home/global/button-019f91e4-eba5-731b-8ee0-6ef6e117e4cf.png',
  'https://starsavior.com/api/home/global/button-01a0f53f-1ed7-76c0-a3b9-6d1242a2c736.png',
  'https://starsavior.com/assets/hero-main-play-btn-dqqVH2PR.avif',
  'https://starsavior.com/assets/hero-main-text-Wcf3BN1z.avif',
  'https://starsavior.com/assets/hero-main-text-cn-BKVfs0AO.png',
  'https://starsavior.com/assets/hero-main-text-en-DXXOnE6b.avif',
  'https://starsavior.com/assets/hero-main-text-jp-D7sNumlp.avif',
  'https://starsavior.com/assets/m-main-bg-eOmVQBXX.avif',
  'https://starsavior.com/assets/main-bg-CVJHZ67b.avif',
  'https://starsavior.com/assets/main-bg-fhd-KIhOYmf8.avif',
  'https://starsavior.com/assets/main-bg-mobile-Cv9RXOcP.avif',
  'https://starsavior.com/assets/main-logo-en-BoKuiTCl.avif',

  // PV Section (12)
  'https://starsavior.com/assets/pv-play-btn-AirZxUGX.avif',
  'https://starsavior.com/api/pv-page/019a2475-b753-79b1-8f53-8ffe8abca14c/pc_background/image-019a7af7-c3b0-739e-93f3-ff4bbf149d57.webp',
  'https://starsavior.com/api/pv/019a5d25-7ff1-73ac-ac13-20cd42a6740a/thumbnail/image-019a5d28-551d-7709-8694-b6c0945b04a0.webp',
  'https://starsavior.com/api/pv/019a5d25-8560-7630-ad31-37cf4de4b7b3/thumbnail/image-019a5d28-6c3b-753f-9227-8adcc62bf457.webp',
  'https://starsavior.com/api/pv/019a5d25-8a7a-7448-b913-a9b37a34f4b2/thumbnail/image-019a5d28-867e-72e9-b0cd-bed2c392033a.webp',
  'https://starsavior.com/api/pv/019a5d25-8ee5-708b-90f4-3528fec160fa/thumbnail/image-019a5d28-a3ca-7078-8432-ea91c3aa3a3b.webp',
  'https://starsavior.com/api/pv/019a5d25-935b-75cb-9ed9-4436db8d6012/thumbnail/image-019a5d28-c0d5-71a8-b5d9-125ce19a5066.webp',
  'https://starsavior.com/api/pv/019a5d25-97b1-762c-9f6c-efd81d83475a/thumbnail/image-019a5d28-fc67-71d8-b838-1d7efd0bf45c.webp',
  'https://starsavior.com/api/pv/019a5d25-9bed-72fe-89ad-edf060223cb5/thumbnail/image-019a5d27-b3dc-713f-8642-fedcf4a89cc7.webp',
  'https://starsavior.com/api/pv/019a5d25-a0c0-702c-99c8-85f6e3a80ab4/thumbnail/image-019a5d27-d259-7279-a399-8af7465a0f62.webp',
  'https://starsavior.com/api/pv/019a5d25-a584-7573-b86f-63a3b3679f92/thumbnail/image-019a5d28-1199-72f9-a66e-1cd60a2f4acf.webp',
  'https://starsavior.com/api/pv/019a5d25-a9ae-775d-afce-56cf5aecabdd/thumbnail/image-019a5d28-3d83-7474-9407-3609419ae676.webp',

  // Journey Section (9)
  'https://starsavior.com/assets/journey-first-BTtodUDp.avif',
  'https://starsavior.com/assets/journey-first-content-en-DFXjcBuR.avif',
  'https://starsavior.com/assets/m-journey-first-content-en-BKCoesSY.avif',
  'https://starsavior.com/assets/journey_01-BAXWFnST.avif',
  'https://starsavior.com/assets/journey_02-CenNz8zj.avif',
  'https://starsavior.com/assets/journey_03-CmaFcfkh.avif',
  'https://starsavior.com/assets/journey_04-D1lQPjIt.avif',
  'https://starsavior.com/assets/journey_05-DVGhSOYR.avif',
  'https://starsavior.com/assets/journey_06-D9HKBBBf.avif',

  // Saviors Section (26)
  'https://starsavior.com/assets/m-savior-bottom-object-D4OYv6vM.avif',
  'https://starsavior.com/api/character/019a5d31-b73d-7727-b6c0-a4d74353f189/mobileback_image/image-019a5d5e-f3b7-747b-9115-b00ee6c3583c.webp',
  'https://starsavior.com/api/character/019a5d31-b73d-7727-b6c0-a4d74353f189/mobilestand_image/image-019a5d5e-fd4c-737c-a9ed-2378d4a19a6c.webp',
  'https://starsavior.com/api/character/019a5d31-b73d-7727-b6c0-a4d74353f189/pcback_image/image-019a5d5e-ebec-75da-b042-5ccb0e549406.webp',
  'https://starsavior.com/api/character/019a5d31-b73d-7727-b6c0-a4d74353f189/pcstand_image/image-019a5d5e-f845-73d2-a37d-bbb353ab27bb.webp',
  'https://starsavior.com/api/character/019a5d31-b73d-7727-b6c0-a4d74353f189/thumbnail_image/image-019a5d5e-65ab-778d-b393-31ad367d098c.webp',
  'https://starsavior.com/api/character/019a5d5a-522c-7139-acf6-28af0d7ee32c/mobileback_image/image-019a5d5f-7486-757a-a3b3-921076c8b763.webp',
  'https://starsavior.com/api/character/019a5d5a-522c-7139-acf6-28af0d7ee32c/mobilestand_image/image-019a5d5f-7e6f-76db-a6aa-ca62876e3340.webp',
  'https://starsavior.com/api/character/019a5d5a-522c-7139-acf6-28af0d7ee32c/pcback_image/image-019a5d5f-6ba1-70ee-8517-488bb9f0e0db.webp',
  'https://starsavior.com/api/character/019a5d5a-522c-7139-acf6-28af0d7ee32c/pcstand_image/image-019a5d5f-78f3-756b-8e50-32052198a807.webp',
  'https://starsavior.com/api/character/019a5d5a-522c-7139-acf6-28af0d7ee32c/thumbnail_image/image-019a5d5e-6083-773a-bb3c-c109cd97f492.webp',
  'https://starsavior.com/api/character/019a5d5a-57d4-720a-b415-7fccb320874a/mobileback_image/image-019a5d60-1cde-712b-afad-4b41ed805971.webp',
  'https://starsavior.com/api/character/019a5d5a-57d4-720a-b415-7fccb320874a/mobilestand_image/image-019a5d60-2dcc-7669-9bce-a9920a05972b.webp',
  'https://starsavior.com/api/character/019a5d5a-57d4-720a-b415-7fccb320874a/pcback_image/image-019a5d60-154a-7758-978c-7ca59369142b.webp',
  'https://starsavior.com/api/character/019a5d5a-57d4-720a-b415-7fccb320874a/pcstand_image/image-019a5d60-28bb-7521-ab01-6dd3ab3bcfae.webp',
  'https://starsavior.com/api/character/019a5d5a-57d4-720a-b415-7fccb320874a/thumbnail_image/image-019a5d5e-5974-737a-889a-ec04badf92a5.webp',
  'https://starsavior.com/api/character/019a5d5a-5e27-704c-87d7-deb0b14bcfb6/mobileback_image/image-019a5d60-9fdc-7577-a697-5e5a407e1dc2.webp',
  'https://starsavior.com/api/character/019a5d5a-5e27-704c-87d7-deb0b14bcfb6/mobilestand_image/image-019a5d60-aa7e-7631-bd5e-05bbfb327ec4.webp',
  'https://starsavior.com/api/character/019a5d5a-5e27-704c-87d7-deb0b14bcfb6/pcback_image/image-019a5d60-b619-7698-86a9-776b8ba3a168.webp',
  'https://starsavior.com/api/character/019a5d5a-5e27-704c-87d7-deb0b14bcfb6/pcstand_image/image-019a5d60-a50c-751f-8322-4be459a19e45.webp',
  'https://starsavior.com/api/character/019a5d5a-5e27-704c-87d7-deb0b14bcfb6/thumbnail_image/image-019a5d5e-5517-734e-a906-8e1f893c59be.webp',
  'https://starsavior.com/api/character/019a5d5a-638c-723c-a779-ef49477abc6e/mobileback_image/image-019a5d61-3cf5-775a-a946-bf2b969102df.webp',
  'https://starsavior.com/api/character/019a5d5a-638c-723c-a779-ef49477abc6e/mobilestand_image/image-019a5d61-4821-727f-9e7c-5f6b0ddfa5a5.webp',
  'https://starsavior.com/api/character/019a5d5a-638c-723c-a779-ef49477abc6e/pcback_image/image-019a5d61-3482-7139-a577-0b7369cf5a50.webp',
  'https://starsavior.com/api/character/019a5d5a-638c-723c-a779-ef49477abc6e/pcstand_image/image-019a5d61-4160-71b6-8411-14cbd9330e0b.webp',
  'https://starsavior.com/api/character/019a5d5a-638c-723c-a779-ef49477abc6e/thumbnail_image/image-019a5d5e-5022-72ff-ae4e-fda4032a9584.webp',

  // System Section (7)
  'https://starsavior.com/assets/07-%ED%9B%88%EB%A0%A8-DcTJax-B.avif',
  'https://starsavior.com/assets/08-2_%ED%8A%B9%EB%B3%84%ED%95%9C_%EC%9D%BC%EC%83%81_EN-BivOgpTj.avif',
  'https://starsavior.com/assets/09-%EC%A0%84%EB%9E%B5%EC%A0%81%EC%9D%B8%20%EC%A0%84%ED%88%AC-BSxD8mzc.avif',
  'https://starsavior.com/assets/10-%ED%8F%89%EA%B0%80%EC%A0%84-Bp1jjkUP.avif',
  'https://starsavior.com/assets/11-%EB%8C%80%EB%A5%99%EC%9D%84%20%EB%AC%B4%EB%8C%80%EB%A1%9C%20%ED%8E%BC%EC%B3%90%EC%A7%80%EB%8A%94%20%EB%AA%A8%ED%97%98-DrbnEnjb.avif',
  'https://starsavior.com/assets/12-%EC%95%84%EB%A5%B4%EC%B9%B4%EB%82%98-ezmmhuig.avif',
  'https://starsavior.com/assets/m-system-bottom-pattern-z2XqyWLL.avif',

  // Farewell Section (5)
  'https://starsavior.com/assets/farewell-bg-B_m0hG37.avif',
  'https://starsavior.com/assets/farewell-text-en-C2fwt0c_.avif',
  'https://starsavior.com/assets/m-farewell-bg-Cj20xUcG.avif',
  'https://starsavior.com/assets/m-farewell-text-1-en-CWJxVbHH.avif',
  'https://starsavior.com/assets/m-farewell-text-2-en-Cn9QkPck.avif',
];

const CATEGORY_BY_EXT = {
  '.avif': 'images',
  '.webp': 'images',
  '.png': 'images',
  '.jpg': 'images',
  '.jpeg': 'images',
  '.gif': 'images',
  '.mp4': 'videos',
  '.webm': 'videos',
  '.svg': 'icons',
  '.ico': 'icons',
};

const MEDIA_EXT_PATTERN = /\.(avif|webp|png|jpe?g|gif|svg|ico|mp4|webm)$/i;

/** Return normalized clean same-origin media URL (without #hash), or null if unsupported. */
function normalizeMediaUrl(rawUrl, baseUrl) {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim().replace(/^['"]|['"]$/g, '');
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return null;

  let parsed;
  try {
    parsed = new URL(trimmed, baseUrl);
  } catch {
    return null;
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) return null;
  if (parsed.origin !== ORIGIN) return null;

  parsed.hash = '';
  if (!MEDIA_EXT_PATTERN.test(parsed.pathname)) return null;
  return parsed.href;
}

/** Collect any extra same-origin media URLs from the HTML and linked CSS stylesheets. */
async function discoverAdditionalUrls(urlSet) {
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

  // Extract relative or absolute same-origin media paths in HTML
  const htmlMediaRegex = /(?:https?:\/\/starsavior\.com)?\/[^\s"'<>\\();]+\.(?:avif|webp|png|jpe?g|gif|svg|ico|mp4|webm)/gi;
  for (const match of html.matchAll(htmlMediaRegex)) {
    const normalized = normalizeMediaUrl(match[0], TARGET_PAGE);
    if (normalized) urlSet.add(normalized);
  }

  // Extract linked stylesheets and scan CSS url(...) rules
  const cssUrls = new Set();
  const linkRegex = /<link\b[^>]*rel=["'][^"']*stylesheet[^"']*["'][^>]*href=["']([^"']+)["'][^>]*>/gi;
  const linkRegexAlt = /<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["'][^"']*stylesheet[^"']*["'][^>]*>/gi;
  for (const regex of [linkRegex, linkRegexAlt]) {
    for (const match of html.matchAll(regex)) {
      try {
        cssUrls.add(new URL(match[1], TARGET_PAGE).href);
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
        const normalized = normalizeMediaUrl(match[1], cssUrl);
        if (normalized) urlSet.add(normalized);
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
  const urlSet = new Set(SEED_URLS);
  const initialCount = urlSet.size;

  await discoverAdditionalUrls(urlSet);
  const allUrls = Array.from(urlSet).sort();
  console.log(`Discovered ${allUrls.length} unique media URLs (${allUrls.length - initialCount} extra from HTML/CSS).`);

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
        signal: AbortSignal.timeout(60000),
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
    note: 'Video modals embed YouTube iframes; no self-hosted video files were served on the page.',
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
