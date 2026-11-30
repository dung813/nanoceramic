#!/usr/bin/env node
/**
 * Script kiểm tra chất lượng dữ liệu, ảnh, link nội bộ, SEO và sinh sitemap.xml
 * Chạy: node .agents/skills/pre-deploy-seo-audit/scripts/audit.js [--write-sitemap]
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../../../..');
const SRC = path.join(ROOT, 'src');
const BASE_URL = 'https://nanoceramicfilms.com.vn';

let errors = 0;
let warnings = 0;

function logError(msg) {
  console.error('❌ [LỖI]', msg);
  errors++;
}

function logWarn(msg) {
  console.warn('⚠️ [CẢNH BÁO]', msg);
  warnings++;
}

function parseVnd(str) {
  const digits = String(str).replace(/\D/g, '');
  return digits ? parseInt(digits, 10) : NaN;
}

// 1. Kiểm tra posts.json & articles.json
const posts = JSON.parse(fs.readFileSync(path.join(SRC, 'data/posts.json'), 'utf8'));
const articles = JSON.parse(fs.readFileSync(path.join(SRC, 'data/articles.json'), 'utf8'));

for (const post of posts['tin-tuc'] || []) {
  const file = path.basename(post.url);
  if (!articles[file]) {
    logError(`Bài viết "${post.title}" (${file}) trong posts.json chưa có nội dung trong articles.json`);
  } else {
    if (!articles[file].intro || !articles[file].intro.trim()) {
      logWarn(`Bài viết ${file} thiếu đoạn mở đầu (intro) trong articles.json`);
    }
    if (!Array.isArray(articles[file].sections) || articles[file].sections.length === 0) {
      logError(`Bài viết ${file} không có mục nội dung (sections) nào trong articles.json`);
    }
  }
}

// 2. Kiểm tra tổng tiền gói trong car-film-pricing.json
const carPricing = JSON.parse(fs.readFileSync(path.join(SRC, 'data/car-film-pricing.json'), 'utf8'));
for (const vehicle of carPricing.vehicles || []) {
  for (const pkg of vehicle.packages || []) {
    const expectedTotal = parseVnd(pkg.total);
    const sumItems = (pkg.items || []).reduce((sum, item) => sum + (parseVnd(item[2]) || 0), 0);
    if (expectedTotal !== sumItems) {
      logError(
        `Xe "${vehicle.name}" - Gói "${pkg.name}": Tổng gói ghi "${pkg.total}" (${expectedTotal}) nhưng tổng các vị trí kính là ${sumItems.toLocaleString('vi-VN')}đ`
      );
    }
  }
}

// 3. Kiểm tra định dạng products.json
const products = JSON.parse(fs.readFileSync(path.join(SRC, 'data/products.json'), 'utf8'));
for (const p of products) {
  if (!Array.isArray(p.prices) || p.prices.length === 0) {
    logError(`Sản phẩm "${p.name}" thiếu mảng prices`);
  }
  if (p.img && !fs.existsSync(path.join(ROOT, p.img))) {
    logError(`Sản phẩm "${p.name}" thiếu file ảnh: ${p.img}`);
  }
  if (p.img2 && !fs.existsSync(path.join(ROOT, p.img2))) {
    logError(`Sản phẩm "${p.name}" thiếu file ảnh phụ: ${p.img2}`);
  }
}

// 4. Kiểm tra các file HTML đã sinh ở thư mục gốc
const htmlFiles = fs.readdirSync(ROOT).filter(f => f.endsWith('.html'));
for (const file of htmlFiles) {
  const content = fs.readFileSync(path.join(ROOT, file), 'utf8');

  // Kiểm tra title & meta description
  if (!/<title>[^<]+<\/title>/i.test(content)) {
    logWarn(`${file}: Thiếu thẻ <title>`);
  }
  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(content)) {
    logWarn(`${file}: Thiếu thẻ <meta name="description">`);
  }

  // Kiểm tra các đường dẫn tài nguyên nội bộ (src="assets/..." và href="*.html")
  const assetRegex = /\b(?:src|href)="([^"#?]+)(?:[?#][^"]*)?"/gi;
  let match;
  while ((match = assetRegex.exec(content)) !== null) {
    const ref = match[1].trim();
    if (
      !ref ||
      ref.startsWith('http://') ||
      ref.startsWith('https://') ||
      ref.startsWith('tel:') ||
      ref.startsWith('mailto:') ||
      ref.startsWith('javascript:') ||
      ref.startsWith('data:')
    ) {
      continue;
    }
    const targetPath = path.join(ROOT, ref);
    if (!fs.existsSync(targetPath)) {
      logError(`${file}: Đường dẫn nội bộ không tồn tại -> "${ref}"`);
    }
  }
}

// 5. Sinh sitemap.xml nếu có cờ --write-sitemap
if (process.argv.includes('--write-sitemap')) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = htmlFiles.sort().map(file => {
    const loc = file === 'index.html' ? `${BASE_URL}/` : `${BASE_URL}/${file}`;
    const priority = file === 'index.html' ? '1.0' : file.startsWith('bai-viet-') ? '0.7' : '0.8';
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
  });
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');
  console.log(`✓ Đã tạo sitemap.xml với ${htmlFiles.length} trang.`);
}

console.log(`\nHoàn tất kiểm tra ${htmlFiles.length} trang HTML: ${errors} lỗi, ${warnings} cảnh báo.`);
process.exit(errors > 0 ? 1 : 0);
