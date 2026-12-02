#!/usr/bin/env node
/*
 * Ghép các trang tĩnh: src/partials/header.html + src/pages/<trang>.html + src/partials/footer.html
 * -> <trang>.html ở thư mục gốc.  Chạy:  node build.js
 *
 * Mỗi file trong src/pages bắt đầu bằng khối cấu hình:
 * <!--
 * title: Tiêu đề trang
 * description: Mô tả (tuỳ chọn)
 * nav: home | about | shop | ppf | project | news | contact
 * bodyClass: lớp cho <body> (tuỳ chọn)
 * head: thẻ thêm vào <head> (tuỳ chọn, 1 dòng)
 * scripts: các file js thêm, cách nhau bởi dấu phẩy (tuỳ chọn)
 * -->
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const SITE_URL = 'https://nanoceramicfilms.site';
const SITE_NAME = 'Nano Ceramic Window Films';
const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/images/logo-nanoceramicfilms-white.webp`;
const header = fs.readFileSync(path.join(SRC, 'partials/header.html'), 'utf8');
const footer = fs.readFileSync(path.join(SRC, 'partials/footer.html'), 'utf8');
const DEFAULT_DESC = 'Nano Ceramic Window Films - Phim cách nhiệt thế hệ mới từ Hàn Quốc, phim chất lượng cao với mức giá phù hợp';

function parsePage(src) {
  const m = src.match(/^<!--\r?\n([\s\S]*?)\r?\n-->\r?\n/);
  const meta = {};
  if (m) {
    m[1].split('\n').forEach(line => {
      const i = line.indexOf(':');
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    });
  }
  return { meta, body: m ? src.slice(m[0].length) : src };
}

function markActive(html, nav) {
  if (!nav) return html;
  return html.replace(new RegExp('<li([^>]*?)\\sdata-nav="' + nav + '"([^>]*)>', 'g'), (all, a, b) => {
    const attrs = a + b;
    return /class="/.test(attrs)
      ? '<li' + attrs.replace(/class="([^"]*)"/, 'class="$1 active"') + '>'
      : '<li' + attrs + ' class="active">';
  });
}

/* ---------- Khối nội dung sinh từ dữ liệu ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const safeJsonLd = obj => JSON.stringify(obj).replace(/<\//g, '<\\/');
const posts = JSON.parse(fs.readFileSync(path.join(SRC, 'data/posts.json'), 'utf8'));
const articles = JSON.parse(fs.readFileSync(path.join(SRC, 'data/articles.json'), 'utf8'));
const products = JSON.parse(fs.readFileSync(path.join(SRC, 'data/products.json'), 'utf8'));
const carFilmPricing = JSON.parse(fs.readFileSync(path.join(SRC, 'data/car-film-pricing.json'), 'utf8'));

// Danh sách bài viết dạng thẻ ngang (blog archive của Flatsome); 10 bài/trang do JS phân trang
function renderPosts(key) {
  const list = posts[key] || [];
  const items = list.map(p => {
    const isLocalArticle = Object.prototype.hasOwnProperty.call(articles, path.basename(p.url));
    const link = isLocalArticle ? `href="${esc(p.url)}"` : `href="${esc(p.url)}" target="_blank" rel="noopener"`;
    const image = p.img ? `
          <a ${link} class="box-image" aria-label="${esc(p.title)}"><img src="${esc(p.img)}" alt="" loading="lazy"></a>` : '';
    const badge = p.img && p.day ? `
          <div class="badge post-date"><div class="badge-inner"><span class="post-date-day">${esc(p.day)}</span><span class="post-date-month">${esc(p.month)}</span></div></div>` : '';
    const meta = !p.img && p.date ? `<div class="post-meta">${esc(p.date)}</div>` : '';
    return `
      <div class="post-item">
        <article class="box-blog-post archive-post has-hover${p.img ? '' : ' no-image'}">${image}
          <div class="box-text">
            <h5 class="post-title"><a ${link}>${esc(p.title)}</a></h5>${meta}
            <div class="is-divider"></div>
            <p class="excerpt">${esc(p.excerpt)}</p>
          </div>${badge}
        </article>
      </div>`;
  }).join('');
  return `<div class="post-list" data-paginate="10">${items}
    </div>
    <nav class="pagination" aria-label="Phân trang"></nav>`;
}

// Lưới sản phẩm (WooCommerce/Flatsome); dữ liệu "Xem nhanh" gắn vào data-product
function renderProducts() {
  return products.map((p, i) => {
    const cat = p.cat.toLowerCase().replace(/\s+/g, '-');
    const price = p.prices.length > 1
      ? `<span class="amount">${p.prices[0]}&nbsp;₫</span> – <span class="amount">${p.prices[1]}&nbsp;₫</span>`
      : `<span class="amount">${p.prices[0]}&nbsp;₫</span>`;
    const data = (JSON.stringify({ name: p.name, cat: p.cat, img: p.img, prices: p.prices, desc: p.desc, variations: p.variations, options: p.options })).replace(/</g, '\\u003c');
    return `
        <div class="product-col" data-cat="${cat}" data-order="${i}" data-price="${parseInt(p.prices[0].replace(/\./g, ''), 10)}">
          <div class="product-small has-hover">
            <div class="box-image">
              <a href="#" class="quick-view-trigger" aria-label="${esc(p.name)}">
                <img src="${esc(p.img)}" alt="${esc(p.name)}" width="300" height="300" loading="lazy">${p.img2 ? `
                <img src="${esc(p.img2)}" class="back-image" alt="" aria-hidden="true" width="300" height="300" loading="lazy">` : ''}
              </a>
              <button type="button" class="quick-view quick-view-trigger">Xem nhanh</button>
            </div>
            <div class="box-text-products">
              <p class="product-cat">${esc(p.cat)}</p>
              <p class="product-title"><a href="#" class="quick-view-trigger">${esc(p.name)}</a></p>
              <div class="price">${price}</div>
            </div>
            <script type="application/json" class="product-data">${data}</script>
          </div>
        </div>`;
  }).join('');
}

function renderCarFilmPricing() {
  const vehicleSections = carFilmPricing.vehicles.map(vehicle => {
    const cards = vehicle.packages.map(pkg => {
      const details = pkg.items.map(([position, film, price]) => `
                <div class="auto-price-detail">
                  <span>${esc(position)}</span><span class="auto-price-film">${esc(film)}</span><strong>${esc(price)}</strong>
                </div>`).join('');
      return `
            <article class="auto-price-card">
              <header class="auto-price-head">
                <h3>${esc(pkg.name)}</h3>
                <p>${esc(pkg.total)}</p>
              </header>
              <div class="auto-price-details">${details}</div>
              <a href="#booking-form" class="button primary" data-booking-trigger data-booking-service="Phim cách nhiệt ô tô" data-booking-package="${esc(pkg.name)}" data-booking-vehicle="${esc(vehicle.name)}">Đặt lịch dán</a>
            </article>`;
    }).join('');
    return `
        <section class="auto-price-section">
          <h2 class="pricing-title">BẢNG GIÁ XE ${esc(vehicle.name)}</h2>
          <div class="auto-pricing-grid">${cards}
          </div>
        </section>`;
  }).join('');
  const rows = carFilmPricing.largeVehicles.map(([film, packages, price, positions]) => `
              <tr><td>${esc(film)}</td><td>${esc(packages)}</td><td>${esc(price)}</td><td>${esc(positions)}</td></tr>`).join('');
  return `${vehicleSections}
        <section class="auto-price-section">
          <h2 class="pricing-title">BẢNG GIÁ XE 29+ CHỖ</h2>
          <p class="auto-price-note">Giá gói dán được tính theo mã phim và diện tích kính thực tế.</p>
          <div class="auto-price-table-wrap">
            <table class="auto-price-table">
              <thead><tr><th>Mã phim</th><th>Gói dán</th><th>Giá</th><th>Vị trí dán phù hợp</th></tr></thead>
              <tbody>${rows}
              </tbody>
            </table>
          </div>
          <div class="text-center"><a href="#booking-form" class="button primary" data-booking-trigger data-booking-service="Phim cách nhiệt ô tô" data-booking-vehicle="Xe 29+ chỗ">Đặt lịch dán</a></div>
        </section>`;
}

function renderBlocks(body) {
  return body
    .replace(/\{\{posts:([\w-]+)\}\}/g, (_, k) => renderPosts(k))
    .replace(/\{\{products\}\}/g, () => renderProducts())
    .replace(/\{\{carFilmPricing\}\}/g, () => renderCarFilmPricing());
}

function fillTemplate(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? '');
}

const sitemapEntries = [];
const pages = fs.readdirSync(path.join(SRC, 'pages')).filter(f => f.endsWith('.html'));
for (const file of pages) {
  const { meta, body } = parsePage(fs.readFileSync(path.join(SRC, 'pages', file), 'utf8'));
  const scripts = (meta.scripts || '').split(',').map(s => s.trim()).filter(Boolean)
    .map(s => '\n<script src="' + s + '"></script>').join('');
  const pageCanonical = `${SITE_URL}/${file === 'index.html' ? '' : file}`;
  const pageHead = [
    `<link rel="canonical" href="${esc(pageCanonical)}">`,
    meta.head || ''
  ].filter(Boolean).join('\n');
  const vars = {
    title: meta.title || SITE_NAME,
    description: meta.description || DEFAULT_DESC,
    bodyClass: meta.bodyClass || 'page',
    head: '\n' + pageHead,
    scripts
  };
  const html = markActive(fillTemplate(header, vars), meta.nav) + renderBlocks(body) + markActive(fillTemplate(footer, vars), meta.nav);
  fs.writeFileSync(path.join(ROOT, file), html);
  sitemapEntries.push({ loc: pageCanonical, priority: file === 'index.html' ? '1.0' : '0.8' });
  console.log('✓', file);
}

for (const post of posts['tin-tuc'] || []) {
  const file = path.basename(post.url);
  const article = articles[file];
  if (!article) throw new Error(`Missing article content for ${file}`);

  const metaDesc = article.metaDescription || article.intro || DEFAULT_DESC;
  const canonicalUrl = `${SITE_URL}/${file}`;
  const ogImage = post.img ? `${SITE_URL}/${post.img.replace(/^\.\//, '')}` : DEFAULT_OG_IMAGE;

  const keywordsTag = article.keywords
    ? `\n<meta name="keywords" content="${esc(Array.isArray(article.keywords) ? article.keywords.join(', ') : article.keywords)}">`
    : '';

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: metaDesc,
    image: [ogImage],
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl
    },
    inLanguage: 'vi',
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: DEFAULT_OG_IMAGE
      }
    }
  };
  if (article.publishedAt) {
    articleSchema.datePublished = article.publishedAt;
    articleSchema.dateModified = article.publishedAt;
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Tin tức', item: `${SITE_URL}/tin-tuc.html` },
      { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl }
    ]
  };

  const schemas = [articleSchema, breadcrumbSchema];
  const validFaqs = Array.isArray(article.faqs)
    ? article.faqs.filter(f => f && f.q && f.a)
    : [];
  if (validFaqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: validFaqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a
        }
      }))
    });
  }

  const seoHead = [
    `<link rel="canonical" href="${esc(canonicalUrl)}">${keywordsTag}`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:locale" content="vi_VN">`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}">`,
    `<meta property="og:title" content="${esc(post.title)}">`,
    `<meta property="og:description" content="${esc(metaDesc)}">`,
    `<meta property="og:url" content="${esc(canonicalUrl)}">`,
    `<meta property="og:image" content="${esc(ogImage)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(post.title)}">`,
    `<meta name="twitter:description" content="${esc(metaDesc)}">`,
    `<meta name="twitter:image" content="${esc(ogImage)}">`,
    ...schemas.map(s => `<script type="application/ld+json">${safeJsonLd(s)}</script>`)
  ].join('\n');

  const quickAnswerBlock = article.quickAnswer ? `
      <aside class="aeo-summary" aria-label="Tóm tắt trả lời nhanh">
        <strong>Tóm tắt nhanh</strong>
        <p>${esc(article.quickAnswer)}</p>
      </aside>` : '';

  const keyPointsBlock = Array.isArray(article.keyPoints) && article.keyPoints.length > 0 ? `
      <div class="article-keypoints">
        <h2>Điểm chính cần nhớ</h2>
        <ul>
          ${article.keyPoints.map(pt => `<li>${esc(pt)}</li>`).join('\n          ')}
        </ul>
      </div>` : '';

  const sections = (article.sections || []).map(section => {
    const paragraphsHtml = (section.paragraphs || []).map(p => `<p>${esc(p)}</p>`).join('\n            ');
    const bulletsHtml = Array.isArray(section.bullets) && section.bullets.length > 0
      ? `\n            <ul>\n              ${section.bullets.map(b => `<li>${esc(b)}</li>`).join('\n              ')}\n            </ul>`
      : '';
    return `
          <section>
            <h2>${esc(section.heading)}</h2>
            ${paragraphsHtml}${bulletsHtml}
          </section>`;
  }).join('');

  const faqBlock = validFaqs.length > 0 ? `
      <section class="article-faq" aria-label="Câu hỏi thường gặp">
        <h2>Câu hỏi thường gặp</h2>
        <div class="faq-list">
          ${validFaqs.map(f => `<details class="faq-item" open><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n          ')}
        </div>
      </section>` : '';

  const date = post.date || (post.day && post.month ? `${post.day} ${post.month}` : '');
  const image = post.img
    ? `<img class="article-image" src="${esc(post.img)}" alt="${esc(post.title)}">`
    : '';
  const body = `
  <main id="main" class="article-page">
    <article class="container article-content">
      <nav class="article-breadcrumb" aria-label="Điều hướng">
        <a href="index.html">Trang chủ</a><span aria-hidden="true">/</span><a href="tin-tuc.html">Tin tức</a>
      </nav>
      <header class="article-header">
        <h1>${esc(post.title)}</h1>
        ${date ? `<p class="article-date">${esc(date)}</p>` : ''}
        <p class="article-intro">${esc(article.intro)}</p>
      </header>${quickAnswerBlock}
      ${image}${keyPointsBlock}
      <div class="article-body">${sections}</div>${faqBlock}
      <a href="tin-tuc.html" class="button primary article-back">Quay lại Tin tức</a>
    </article>
  </main>`;
  const vars = {
    title: `${post.title} - ${SITE_NAME}`,
    description: metaDesc,
    bodyClass: 'page page-single-article',
    head: '\n' + seoHead,
    scripts: ''
  };
  const html = markActive(fillTemplate(header, vars), 'news') + body + markActive(fillTemplate(footer, vars), 'news');
  fs.writeFileSync(path.join(ROOT, file), html);
  sitemapEntries.push({ loc: canonicalUrl, priority: '0.7', lastmod: article.publishedAt || '' });
  console.log('✓', file);
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map(u => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${esc(u.lastmod)}</lastmod>` : ''}<priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml);
console.log('✓ sitemap.xml');

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt);
console.log('✓ robots.txt');
