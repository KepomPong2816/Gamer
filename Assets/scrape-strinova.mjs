import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const TARGET_PAGE = 'https://www.strinova.com/en-US';
const ORIGIN = 'https://www.strinova.com';
const OUTPUT_DIR = path.resolve('strinova');
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const ALLOWED_HOSTS = new Set([
  'www.strinova.com',
  'strinova.com',
  'klbq-web-cms.strinova.com',
]);

const SEED_URLS = [
  // Videos (1)
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/8c5ac0e8-cd35-452c-b722-1051fa55c74d.mp4',

  // Icons (1)
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/2605541d-f8b6-42a1-a0bb-9fd25f808c2f.ico',

  // Images (76)
  'https://klbq-web-cms.strinova.com/prod/strinova_static/v2home_v22/img/background/arms-home.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_static/v2home_v22/img/icon/carousel-arrows-gray2.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_static/v2home_v22/img/icon/carousel-arrows-hover.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_static/v2home_v22/img/icon/earth.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_static/v2home_v22/img/icon/idreamsky-white.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_static/v2home_v22/img/icon/logo-white.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_static/v2home_v22/img/logo.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_static/v2home_v22/img/v2/home/reservation/pc/ar.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_static/v2home_v22/img/v2/home/reservation/pc/b0.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_static/v2home_v22/img/v2/home/reservation/pc/b2.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202409/eecc54ae-8859-4afd-b7be-7d988230edd4.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/005d3b2e-ec34-4b66-bacb-2323f0d49d81.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/00dce964-3233-40e1-b69b-8004d14746f7.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/0503aabd-1024-4217-b26a-4198cc0dbe02.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/059531c1-ce67-43ef-ae8f-de6d78487b3b.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/090183e3-e975-487d-9c84-7404730ec2a5.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/19ca55d0-9fb0-4070-be42-29fdccf9384d.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/1d50b87c-3e67-4d39-957b-52563896193e.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/23629688-a1fa-4fb3-b106-72ae0b0aa6f7.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/2b37be53-c0cc-436c-9604-ffa12185bf15.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/30d0395c-9bb3-4dfd-9dad-5c2027c5a2ff.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/32eb7752-899c-48f7-b76b-f9eddf72d422.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/39583084-2a16-44ea-a02a-5a9c8ff1d4b5.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/3d9c0dcd-bc1b-4c7b-81d3-96a9b21cf804.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/430c6088-8945-4472-9f79-59a32875b96c.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/450fa9a5-201d-4ff3-b311-f2095c650fc9.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/478cdd85-7893-460c-a6c2-d3e9f81143df.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/4d42c599-37e7-4790-a1af-7b272fe80b14.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/4f0934cf-b58a-4135-8f39-78efdbc37344.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/4fea89d5-05b1-4162-ad93-b9651356bbd7.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/55f2b751-65a1-444a-9965-697ac66e2312.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/5b0f4ed8-7b7e-4b23-8485-f4629d9429b0.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/5e234c22-5016-4e84-86f2-e65cbbb6f97c.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/690205d4-b2cf-46b9-8169-bd2c42dd8fe5.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/6a9fdb52-f557-4266-be21-a509c2e91753.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/6bf5c18d-c1f6-4b7c-8d68-5b1d5c32475a.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/6c364b75-da18-4f2f-a0b5-bd2c3b67bb83.PNG',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/78d59f0d-de9c-4fae-bfb2-89dd9cabeb02.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/87018372-4970-4210-9494-f1cddb29d214.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/8ae3e185-e65e-41df-9bd1-472af0f77d09.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/9068717a-b90d-41a1-87b4-7ecc2756c2e1.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/93d2b641-ffec-4629-81f4-7af46a679ca2.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/99d570ed-d802-46bc-8c01-18e21b475a14.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/9c290d1b-5276-4ae4-bc51-35a363a01c3d.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/a5c27588-2054-4ca5-a7e2-f7d80cd57bad.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/a9048dc7-a1d6-4b0c-8b69-a65f4ea063b7.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/aef70012-d597-4f4b-8a23-ede6124b7efa.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/b27d9f93-110f-4f8d-b372-d1514046e712.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/b4ac308c-8f2e-417f-8b74-35369164a6d1.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/c0244a5a-0e02-47d0-af7d-f1dfb2b6b379.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/c5966114-fadf-42bb-9671-aaa1f5c3479d.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/c633d2b1-a511-47bd-a49b-15499b00f22d.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/cd28efbb-9b32-4909-bdcd-83524d87a663.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/d08316a0-cb5e-453d-ab78-1c017320bf72.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/d0e0654b-3a2e-4601-ab94-2d35f9af0808.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/d567270b-ac26-4f32-8233-a2cb2aa561f0.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/d7db481a-1892-4321-aa8c-c6491cdd126d.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/d83e664d-5a6b-44ee-b333-07e92f720208.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/db6490f3-c4cc-4dab-b833-8989dcbd3a6e.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/dcd76bc0-70e8-460f-8933-13f95032fc86.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/de93a474-8a21-4009-879e-87fdd302a800.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/df5e20ef-5a4c-4ab0-8e2e-6b4bd298d192.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/e93277c2-22c2-4daf-86d0-ee566a7e9cfa.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/ec360c1f-9da1-4d65-9164-1f4d335d55dc.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/ecd7c6af-ab34-4ce9-9442-74d91abefbaa.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/ed806e47-3d0a-4371-9372-9b978806c178.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/f037695d-bb31-48a3-9ca2-7b955e1f8f1b.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/f0cb4426-b60d-44a5-a92a-bbefc83ce007.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/f7f30481-2d37-4066-893b-ba31493f10da.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/fac84196-d79b-4214-961e-fe2700c12d15.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202411/fb76ef6a-6f56-47b6-9719-9ea2392cb905.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202412/1e37a84f-31b8-470c-9a5a-04bfd1cbe5fe.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202412/a4969b9d-4ad3-44f9-9521-9d983258d237.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202503/b753f7ce-0a59-4639-be56-4c7504b19b92.jpg',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202611/1614b6be-4995-42c8-8b83-b0a6a2f434a1.png',
  'https://klbq-web-cms.strinova.com/prod/strinova_web/images/202612/695b46f4-05d7-4a83-8d4d-93ccaaedc1b8.png',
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

/** Parse and validate media URLs against allowed hosts, skipping font SVGs under /fonts/. */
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

  if (parsed.pathname.toLowerCase().includes('/fonts/') && parsed.pathname.toLowerCase().endsWith('.svg')) {
    return null;
  }

  return { canonicalKey: `${parsed.origin}${parsed.pathname}`, href: parsed.href };
}

/** Collect any additional media URLs from HTML / __NEXT_DATA__ and linked stylesheets on allowed hosts. */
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

  // Unescape JSON-escaped forward slashes in __NEXT_DATA__ before scanning
  const unescapedHtml = html.replace(/\\\//g, '/');

  const absOrProtoRelRegex =
    /(?:https?:)?\/\/[^\s"'<>\\();]+\.(?:png|jpe?g|webp|gif|avif|svg|ico|mp4|webm|ogv)(?:\?[^\s"'<>\\();]*)?/gi;
  for (const match of unescapedHtml.matchAll(absOrProtoRelRegex)) {
    const norm = normalizeMediaUrl(match[0], TARGET_PAGE);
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
