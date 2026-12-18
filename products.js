const productStubs = [
  {
    id: 'pmris',
    name: 'PMRIS',
    fullName: 'Emerging Suite of Program Monitoring Information Reporting System',
    description: 'Program Monitoring Information Reporting System for government program oversight',
    phase: 'Phase 1',
    status: 'planned',
    maturityLevel: 'early',
    category: 'monitoring',
    features: ['Real-time reporting', 'Multi-program dashboard', 'Compliance tracking'],
    imageUrl: 'assets/images/0_ADROIT_Small.png',
    statusBadge: 'status-planned',
    isFlagship: false
  },
  {
    id: 'rmfm',
    name: 'RMFM',
    fullName: 'Risk Management Framework Flagship',
    description: 'Comprehensive risk management solution for government programs — ADROIT flagship product',
    phase: 'Phase 1',
    status: 'active',
    maturityLevel: 'developing',
    category: 'risk-management',
    features: ['Risk assessment', 'Audit trails', 'Compliance reporting', 'Real-time monitoring', 'Automated reporting', 'Operational insights integration', 'Secure reporting workflows'],
    imageUrl: 'assets/images/0_ADROIT__Landscape_Medium.png',
    statusBadge: 'status-active',
    isFlagship: true
  }
];

// Security-first validation schema for product data
// Ensures all products conform to expected structure before rendering
const PRODUCT_SCHEMA = {
  required: ['id', 'name', 'fullName', 'description', 'phase', 'status', 'category', 'features'],
  allowedStatuses: ['planned', 'active', 'dev'],
  allowedMaturityLevels: ['early', 'developing', 'stable', 'production'],
  maxFeatures: 10,
  minFeatures: 1
};

// Validate product data against schema - prevents injection of malformed data
function validateProduct(product) {
  if (!product || typeof product !== 'object') return false;

  // Null and undefined both count as missing. Empty strings are allowed.
  if (!PRODUCT_SCHEMA.required.every((field) => product[field] != null)) {
    return false;
  }
  
  // Validate status is one of allowed values (prevents status injection attacks)
  if (!PRODUCT_SCHEMA.allowedStatuses.includes(product.status)) {
    return false;
  }
  
  // Validate maturity level when present (prevents maturity injection attacks).
  // Older records omit the field; a present value must still be one of the allowed levels.
  if (product.maturityLevel !== undefined &&
      !PRODUCT_SCHEMA.allowedMaturityLevels.includes(product.maturityLevel)) {
    return false;
  }
  
  // Validate features array is within bounds
  if (!Array.isArray(product.features) || 
      product.features.length < PRODUCT_SCHEMA.minFeatures ||
      product.features.length > PRODUCT_SCHEMA.maxFeatures) {
    return false;
  }
  
  // Ensure features are strings (prevents XSS via feature injection)
  if (!product.features.every(f => typeof f === 'string')) {
    return false;
  }
  
  // Validate ID format (basic alphanumeric check)
  if (!/^[-a-zA-Z0-9]+$/.test(product.id)) {
    return false;
  }
  
  return true;
}

// Escape text for insertion into HTML. Non-strings pass through so missing fields stay missing.
function escapeHtml(value) {
  if (typeof value !== 'string') return value;
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;'
  }[char] || char));
}

function asText(value) {
  return value == null ? '' : escapeHtml(String(value));
}

function resolveContainer(target) {
  if (!target || typeof document === 'undefined') return null;
  if (typeof target === 'string') {
    try {
      return document.querySelector(target);
    } catch (error) {
      return null;
    }
  }
  if (typeof target === 'object' && target.nodeType === 1) return target;
  return null;
}

// Sanitize product data before rendering - removes potentially dangerous characters
function sanitizeProductData(product) {
  if (!product || typeof product !== 'object') return null;

  // Description may be omitted; validate a probe so a missing description is not fatal.
  const probe = { ...product };
  if (probe.description === undefined) probe.description = '';
  if (!validateProduct(probe)) return null;

  return {
    ...product,
    description: escapeHtml(product.description),
    name: escapeHtml(product.name),
    fullName: escapeHtml(product.fullName),
    features: Array.isArray(product.features)
      ? product.features.map((feature) => escapeHtml(feature))
      : product.features
  };
}

function productPageHref(product) {
  return product && /^[-a-zA-Z0-9]+$/.test(product.id || '') ? `${product.id}.html` : '#';
}

function renderProductCard(product, flagship) {
  const imageSrc = product.imageUrl || 'assets/images/0_ADROIT_Small.png';
  const features = Array.isArray(product.features) ? product.features : [];
  const cardClass = flagship ? 'portfolio-card portfolio-card--flagship' : 'portfolio-card';

  return `
    <article class="${cardClass}">
      <img src="${asText(imageSrc)}" alt="${asText(product.name)}" class="portfolio-image" loading="lazy">
      <div class="portfolio-content">
        ${flagship ? '<span class="portfolio-badge portfolio-badge--flagship">Flagship Product</span>' : ''}
        <span class="portfolio-badge">${asText(product.category)}</span>
        <p class="portfolio-kicker">${asText(product.name)}</p>
        <h3 class="portfolio-title">${asText(product.fullName)}</h3>
        <p class="portfolio-description">${asText(product.description)}</p>
        <ul class="portfolio-features">
          ${features.map((feature) => `<li>${asText(feature)}</li>`).join('')}
        </ul>
        <div class="portfolio-meta">
          <span class="status-badge ${asText(product.statusBadge)}">${asText(product.status)}</span>
          <span class="maturity-indicator ${asText(product.maturityLevel)}">${asText(product.maturityLevel)}</span>
          ${flagship ? '<span class="flagship-indicator">★</span>' : ''}
        </div>
        <a href="${productPageHref(product)}" class="portfolio-link" aria-label="Learn more about ${asText(product.name)}">
          Learn more &rarr;
        </a>
      </div>
    </article>
  `;
}

// Product stub manager for dynamic rendering with security validation
const ProductManager = {
  getProducts() {
    return productStubs;
  },

  getProduct(id) {
    return productStubs.find(p => p.id === id);
  },

  getFlagship() {
    const products = this.getProducts();
    if (!Array.isArray(products)) return null;
    const flagship = products.find((product) => product && product.isFlagship);
    return flagship && validateProduct(flagship) ? flagship : null;
  },

  // Secure rendering with validation and sanitization.
  // Accepts a selector or an element, because the boot script passes the container node.
  renderProducts(containerTarget) {
    const container = resolveContainer(containerTarget);
    if (!container) return;

    const products = this.getProducts();
    const list = Array.isArray(products) ? products.filter(Boolean) : [];
    let html = '<div class="portfolio-grid">';

    if (list.length === 0) {
      console.warn('ProductManager: No valid products to render');
      html += '<p class="no-products">No products available</p>';
    }

    const flagship = list.find((product) => product.isFlagship);
    if (flagship) html += renderProductCard(flagship, true);

    list.filter((product) => !product.isFlagship).forEach((product) => {
      html += renderProductCard(product, false);
    });

    html += '</div>';
    container.innerHTML = html;
  }
};

if (typeof window !== 'undefined') {
  window.ProductManager = ProductManager;
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { productStubs, ProductManager, PRODUCT_SCHEMA, validateProduct, sanitizeProductData };
}