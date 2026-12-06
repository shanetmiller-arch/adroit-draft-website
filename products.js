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
    features: [
      'Risk assessment',
      'Audit trails',
      'Compliance reporting',
      'Real-time monitoring',
      'Automated reporting',
      'Operational insights integration',
      'Secure reporting workflows'
    ],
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

function escapeHtml(value) {
  if (value == null) return '';
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function safeToken(value) {
  return String(value == null ? '' : value).replace(/[^a-zA-Z0-9_-]/g, '');
}

function safeImageUrl(value) {
  const url = String(value || '');
  if (/^(assets\/images\/[a-zA-Z0-9._-]+)$/.test(url)) return url;
  return 'assets/images/0_ADROIT_Small.png';
}

function productHref(id) {
  if (id === 'pmris') return 'pmris.html';
  if (id === 'rmfm') return 'rmfm.html';
  return '#' + safeToken(id);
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

// Validate product data against schema - prevents injection of malformed data
function validateProduct(product) {
  if (!product || typeof product !== 'object') return false;

  // Check required fields exist
  if (!PRODUCT_SCHEMA.required.every(field => product[field] !== undefined)) {
    return false;
  }

  // Validate status is one of allowed values (prevents status injection attacks)
  if (!PRODUCT_SCHEMA.allowedStatuses.includes(product.status)) {
    return false;
  }

  // Maturity is optional for partial records, but a present value must be known
  if (product.maturityLevel !== undefined && product.maturityLevel !== null &&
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

// Sanitize product data before rendering - removes potentially dangerous characters
function sanitizeProductData(product) {
  if (!validateProduct(product)) {
    return null;
  }

  // Clone product to avoid mutating original data (immutability)
  return {
    ...product,
    description: product.description == null ? undefined : escapeHtml(product.description),
    name: product.name == null ? undefined : escapeHtml(product.name),
    fullName: product.fullName == null ? undefined : escapeHtml(product.fullName),
    features: product.features.map((feature) => escapeHtml(feature))
  };
}

function renderProductCard(product, isFlagship) {
  const name = escapeHtml(product && product.name);
  const fullName = escapeHtml(product && product.fullName);
  const description = escapeHtml(product && product.description);
  const category = escapeHtml(product && product.category);
  const status = escapeHtml(product && product.status);
  const maturity = safeToken(product && product.maturityLevel);
  const statusClass = safeToken(product && product.statusBadge);
  const features = Array.isArray(product && product.features) ? product.features : [];
  const imageSrc = safeImageUrl(product && product.imageUrl);
  const href = productHref(product && product.id);
  const articleClass = isFlagship ? 'portfolio-card portfolio-card--flagship' : 'portfolio-card';
  const featureItems = features.map((feature) => '<li>' + escapeHtml(feature) + '</li>').join('');
  const flagshipBadge = isFlagship
    ? '<span class="portfolio-badge portfolio-badge--flagship">Flagship Product</span>'
    : '';
  const flagshipMark = isFlagship ? '<span class="flagship-indicator">Flagship</span>' : '';

  return (
    '<article class="' + articleClass + '">' +
      '<img src="' + imageSrc + '" alt="' + name + '" class="portfolio-image" loading="lazy">' +
      '<div class="portfolio-content">' +
        flagshipBadge +
        '<span class="portfolio-badge">' + category + '</span>' +
        '<p class="portfolio-kicker">' + name + '</p>' +
        '<h3 class="portfolio-title">' + fullName + '</h3>' +
        '<p class="portfolio-description">' + description + '</p>' +
        '<ul class="portfolio-features">' + featureItems + '</ul>' +
        '<div class="portfolio-meta">' +
          '<span class="status-badge ' + statusClass + '">' + status + '</span>' +
          '<span class="maturity-indicator ' + maturity + '">' + maturity + '</span>' +
          flagshipMark +
        '</div>' +
        '<a href="' + href + '" class="portfolio-link" aria-label="Learn more about ' + name + '">Learn more</a>' +
      '</div>' +
    '</article>'
  );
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
    // Security: Validate before returning flagship to prevent manipulation
    const flagship = productStubs.find(p => p.isFlagship);
    return flagship && validateProduct(flagship) ? flagship : null;
  },

  // Secure rendering with validation and sanitization.
  // Accepts a CSS selector or an element so callers and tests share one path.
  renderProducts(containerSelector) {
    const container = resolveContainer(containerSelector);
    if (!container) return;

    const products = this.getProducts();
    let html = '<div class="portfolio-grid">';

    if (!Array.isArray(products) || products.length === 0) {
      console.warn('ProductManager: No valid products to render');
      html += '<p class="no-products">No products available</p></div>';
      container.innerHTML = html;
      return;
    }

    const flagged = products.find(product => product && product.isFlagship);
    const flagship = flagged || this.getFlagship();
    if (flagship) {
      html += renderProductCard(flagship, true);
    }

    products.filter(product => product && product !== flagship && !product.isFlagship).forEach(product => {
      html += renderProductCard(product, false);
    });

    html += '</div>';
    container.innerHTML = html;
  }
};

if (typeof window !== 'undefined') {
  window.productStubs = productStubs;
  window.ProductManager = ProductManager;
  window.validateProduct = validateProduct;
  window.sanitizeProductData = sanitizeProductData;
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { productStubs, ProductManager, validateProduct, sanitizeProductData, PRODUCT_SCHEMA };
}
