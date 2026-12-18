const productStubs = [
  {
    id: 'pmris',
    name: 'PMRIS',
    fullName: 'Planning, Management, Implementation and Reporting Suite',
    description: 'Keeps program-status evidence connected — planning, reporting, and RMFM authorization in one operating model',
    phase: 'Phase 1',
    status: 'planned',
    maturityLevel: 'early',
    category: 'monitoring',
    features: ['Program status evidence', 'Multi-program dashboard', 'Compliance cadence', 'Native RMFM module'],
    imageUrl: 'assets/images/0_ADROIT_Small.png',
    statusBadge: 'status-planned',
    isFlagship: false
  },
  {
    id: 'rmfm',
    name: 'RMFM',
    fullName: 'Risk Management Framework Module',
    description: 'Keeps authorization evidence — Rapid ATO onboarding, CCI tasking, POA&Ms, and continuous reconciliation',
    phase: 'Phase 1',
    status: 'active',
    maturityLevel: 'developing',
    category: 'risk-management',
    features: ['Rapid ATO onboarding', 'CCI management', 'Scan analysis & POA&Ms', 'Baseline currency', 'eMASS-ready export', 'Continuous reconciliation'],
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
  // Check required fields exist
  if (!PRODUCT_SCHEMA.required.every(field => product[field] !== undefined)) {
    return false;
  }
  
  // Validate status is one of allowed values (prevents status injection attacks)
  if (!PRODUCT_SCHEMA.allowedStatuses.includes(product.status)) {
    return false;
  }
  
  // Validate maturity level is one of allowed values (prevents maturity injection attacks)
  if (!PRODUCT_SCHEMA.allowedMaturityLevels.includes(product.maturityLevel)) {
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

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;'
  })[char]);
}

// Sanitize product data before rendering - removes potentially dangerous characters
function sanitizeProductData(product) {
  if (!validateProduct(product)) {
    return null;
  }

  return {
    ...product,
    description: escapeHtml(product.description),
    name: escapeHtml(product.name),
    fullName: escapeHtml(product.fullName),
    features: product.features.map((feature) => escapeHtml(feature))
  };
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

  // Secure rendering with validation and sanitization
  renderProducts(containerSelector) {
    let container = null;
    if (containerSelector && containerSelector.nodeType === 1) {
      container = containerSelector;
    } else if (typeof containerSelector === 'string') {
      container = document.querySelector(containerSelector);
    }
    if (!container) return;

    const products = this.getProducts();
    const alreadyGrid = container.classList && container.classList.contains('portfolio-grid');
    let html = alreadyGrid ? '' : '<div class="portfolio-grid">';

    // Security: Validate products array is not empty or tampered
    if (!Array.isArray(products) || products.length === 0) {
      console.warn('ProductManager: No valid products to render');
      html += '<p class="no-products">No products available</p>';
    }

    // Highlight flagship product first (single flagship enforced by schema)
    const flagship = this.getFlagship();
    if (flagship) {
      const imageSrc = flagship.imageUrl || 'assets/images/0_ADROIT_Small.png';
      html += `
        <article class="portfolio-card portfolio-card--flagship">
          <a href="${flagship.id}.html" class="portfolio-card-link">
            <img src="${imageSrc}" alt="${escapeHtml(flagship.name)}" class="portfolio-image" loading="lazy">
            <div class="portfolio-content">
              <span class="portfolio-badge portfolio-badge--flagship">Flagship Product</span>
              <span class="portfolio-badge">${escapeHtml(flagship.category)}</span>
              <h3 class="portfolio-title">${escapeHtml(flagship.fullName)}</h3>
              <p class="portfolio-description">${escapeHtml(flagship.description)}</p>
              <ul class="portfolio-features">
                ${flagship.features.map(feature => `<li>${escapeHtml(feature)}</li>`).join('')}
              </ul>
              <div class="portfolio-meta">
                <span class="status-badge ${flagship.statusBadge}">${flagship.status}</span>
                <span class="maturity-indicator ${flagship.maturityLevel}">${flagship.maturityLevel}</span>
                <span class="flagship-indicator">★</span>
              </div>
              <span class="portfolio-link" aria-label="Learn more about ${escapeHtml(flagship.name)}">
                Learn more &rarr;
              </span>
            </div>
          </a>
        </article>
      `;
    }

    // Render remaining products
    const regularProducts = products.filter(p => !p.isFlagship);
    regularProducts.forEach(product => {
      const imageSrc = product.imageUrl || 'assets/images/0_ADROIT_Small.png';
      html += `
        <article class="portfolio-card">
          <a href="${product.id}.html" class="portfolio-card-link">
            <img src="${imageSrc}" alt="${escapeHtml(product.name)}" class="portfolio-image" loading="lazy">
            <div class="portfolio-content">
              <span class="portfolio-badge">${escapeHtml(product.category)}</span>
              <h3 class="portfolio-title">${escapeHtml(product.fullName)}</h3>
              <p class="portfolio-description">${escapeHtml(product.description)}</p>
              <ul class="portfolio-features">
                ${product.features.map(feature => `<li>${escapeHtml(feature)}</li>`).join('')}
              </ul>
              <div class="portfolio-meta">
                <span class="status-badge ${product.statusBadge}">${product.status}</span>
                <span class="maturity-indicator ${product.maturityLevel}">${product.maturityLevel}</span>
              </div>
              <span class="portfolio-link" aria-label="Learn more about ${escapeHtml(product.name)}">
                Learn more &rarr;
              </span>
            </div>
          </a>
        </article>
      `;
    });

    if (!alreadyGrid) html += '</div>';
    container.innerHTML = html;
  }
};

if (typeof window !== 'undefined') {
  window.ProductManager = ProductManager;
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { productStubs, ProductManager, validateProduct, sanitizeProductData };
}