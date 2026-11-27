document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('lx-similar-grid');
  if (!container) return;

  const groups = window.PRODUCTS_BY_GROUP || {};
  const path = window.location.pathname.replace(/\\/g, '/');
  let groupKey = window.productGroup || '';

  if (!groupKey) {
    const match = path.match(/\/products\/([^/]+)\//);
    if (match) {
      const folder = match[1];
      if (folder === 'quan') {
        groupKey = (window.productId && (window.productId.includes('ong-dung') || window.productId.includes('ao-dai')))
          ? 'quan-nu'
          : 'quan-nam';
      } else {
        groupKey = folder;
      }
    }
  }

  const products = groups[groupKey] || [];
  const currentProductId = window.productId;
  const others = products.filter((p) => p.id !== currentProductId).slice(0, 4);

  if (!others.length) {
    container.innerHTML = '<p style="color:var(--text-muted);font-size:14px;">Chưa có sản phẩm tương tự.</p>';
    return;
  }

  const rootPrefix = window.LX_ROOT || '../../../';
  const escapeHtml = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  container.innerHTML = others.map((product) => `
    <article class="lx-product-card">
      <div class="lx-card-media">
        <a href="${rootPrefix}${product.link}">
          <img class="lx-img-primary" src="${rootPrefix}${product.image}" alt="${escapeHtml(product.name)}">
        </a>
      </div>
      <a href="${rootPrefix}${product.link}" class="lx-card-title">${escapeHtml(product.name)}</a>
      <div class="lx-card-prices">
        <span class="lx-price-now">${escapeHtml(product.price_new)}</span>
        ${product.price_old ? `<span class="lx-price-old">${escapeHtml(product.price_old)}</span>` : ''}
      </div>
    </article>
  `).join('');
});
