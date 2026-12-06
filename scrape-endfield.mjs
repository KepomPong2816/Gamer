import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const TARGET_PAGE = 'https://endfield.gryphline.com/id-id';
const OUTPUT_DIR = path.resolve('Endfield');
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const SEED_URLS = [
  // Videos (5)
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/video/01.1e0eb1.mp4',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/video/02.9ab299.mp4',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/video/03.422a72.mp4',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/video/04.7beddb.mp4',
  'https://web-static.hg-cdn.com/upload/video/20261124/200190333f3fd1be052df83704ed1c4f.mp4',

  // Images & Icons (39)
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/01.aae95e75.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/02.e58f9497.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/03.722342c9.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/04.924992fa.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/05.bc9f3f37.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/appStore.ea0615a1.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/blurred_logo.eccbe4f3.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/content.ec029983.jpg',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/epic.7b9f0f97.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/googlePlay.bab7c0ef.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/gpg.37836d7a.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/ps5.ff9ebc6a.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/share-oversea.6f430b84.jpg',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/steam.3b5f9e6a.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/timeline.8db5cdbe.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/title.58bb3924.png',
  'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/windows.f03ec02f.png',
  'https://web-static.hg-cdn.com/gl_web_sdk/2.1.6/assets/copyright.160113cbd1f4597b075d.png',
  'https://web-static.hg-cdn.com/gryphline/favicon.ico',
  'https://web-static.hg-cdn.com/upload/image/20260902/ba27e67e86875125749e52d614946fb4.png',
  'https://web-static.hg-cdn.com/upload/image/20261006/291595a090228530ba3be0358ac5e5fd.png',
  'https://web-static.hg-cdn.com/upload/image/20261006/d74014e0a9600abbc28495b8150bc0f4.jpg',
  'https://web-static.hg-cdn.com/upload/image/20261008/291595a090228530ba3be0358ac5e5fd.png',
  'https://web-static.hg-cdn.com/upload/image/20261014/f7b31a500225ebf3b40f02d175e94d4c.png',
  'https://web-static.hg-cdn.com/upload/image/20261104/f6f0aab8efdac620fc2e43ac767c9d23.jpg',
  'https://web-static.hg-cdn.com/upload/image/20261118/1d663fec93719ec8da58d1f4726cb1ea.png',
  'https://web-static.hg-cdn.com/upload/image/20261119/4632496b04bdc02746cfeb3cc6980e62.png',
  'https://web-static.hg-cdn.com/upload/image/20261119/cd58141480944019e90ef679b0326b22.jpg',
  'https://web-static.hg-cdn.com/upload/image/20261120/1efb9aeec385e0ffd5126a7327b40193.jpg',
  'https://web-static.hg-cdn.com/upload/image/20261120/21342f810ad4c90a3865ac32db4d7eb2.jpg',
  'https://web-static.hg-cdn.com/upload/image/20261121/403bf925be6e27f0d11179998ae52e10.png',
  'https://web-static.hg-cdn.com/upload/image/20261121/c98ae7151d6b0f497697f55792ccd7be.png',
  'https://web-static.hg-cdn.com/upload/image/20261121/f8185e6a52b42254434eaa5441076f5b.jpg',
  'https://web-static.hg-cdn.com/upload/image/20261123/7e8c88be0702d46e3263607483c0c579.png',
  'https://web-static.hg-cdn.com/upload/image/20261123/a6a10ab690998a4b643bf1afb633ce71.png',
  'https://web-static.hg-cdn.com/upload/image/20261123/a7fd6ca5d119e41ea79f83bdcbe62a5b.png',
  'https://web-static.hg-cdn.com/upload/image/20261124/74a59a7295a94c1515ff4058ae457ac3.jpg',
  'https://web-static.hg-cdn.com/upload/image/20261124/83afa49de99397a009d6d55eb65b2d59.jpg',
  'https://web-static.hg-cdn.com/upload/image/20261124/f0dff9296093b15b00a115487ea611ab.png',

  // UI SVG (1)
  'https://web-static.hg-cdn.com/gl_web_sdk/2.1.6/assets/title.1457e7b3acf74f0a6213.svg',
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

/** Return normalized clean URL (stripped of #hash) if it points to a supported media asset, else null. */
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

  parsed.hash = '';
  const pathname = parsed.pathname;
  if (!MEDIA_EXT_PATTERN.test(pathname)) return null;

  const baseName = path.posix.basename(pathname);
  if (/^SourceHanSans.*\.svg$/i.test(baseName)) return null;

  return parsed.href;
}

/** Collect media and stylesheet URLs from the rendered/initial HTML and linked CSS files. */
async function discoverAdditionalUrls(urlSet) {
  const headers = {
    'User-Agent': USER_AGENT,
    Referer: 'https://endfield.gryphline.com/',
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

  // Extract any direct web-static.hg-cdn.com media URLs embedded in HTML or __NEXT_DATA__
  const cdnRegex = /https?:\/\/web-static\.hg-cdn\.com\/[^\s"'<>\\)]+/g;
  for (const match of html.matchAll(cdnRegex)) {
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

/** Allocate a unique relative file path inside the category directory, avoiding collisions. */
function allocateTargetFile(assetUrl, usedNamesByCategory) {
  const parsed = new URL(assetUrl);
  const segments = parsed.pathname.split('/').filter(Boolean);
  const rawName = segments.at(-1) || 'asset';
  const ext = path.posix.extname(rawName).toLowerCase();
  const category = CATEGORY_BY_EXT[ext] ?? 'images';

  if (!usedNamesByCategory.has(category)) {
    usedNamesByCategory.set(category, new Set());
  }
  const used = usedNamesByCategory.get(category);

  let candidate = rawName;
  if (used.has(candidate)) {
    const parent = segments.length >= 2 ? segments.at(-2) : 'dup';
    candidate = `${parent}_${rawName}`;
  }
  if (used.has(candidate)) {
    const stem = path.posix.basename(rawName, ext);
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

  for (const subdir of ['images', 'videos', 'icons']) {
    await mkdir(path.join(OUTPUT_DIR, subdir), { recursive: true });
  }

  const usedNamesByCategory = new Map();
  const jobs = allUrls.map((url) => ({
    url,
    ...allocateTargetFile(url, usedNamesByCategory),
  }));

  const records = await runWithConcurrency(jobs, 6, async (job) => {
    const outPath = path.join(OUTPUT_DIR, job.category, job.filename);
    try {
      const res = await fetch(job.url, {
        headers: {
          'User-Agent': USER_AGENT,
          Referer: 'https://endfield.gryphline.com/',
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
    source: `${TARGET_PAGE}#home`,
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
