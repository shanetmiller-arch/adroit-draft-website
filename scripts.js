// ADROIT Draft Website - Main entry point for scripts
// Phase 1: scaffold - basic interactivity foundation
// Phase 2: core content - extended functionality including white papers
// Performance: Load scripts after performance monitoring
// NavigationManager.render(containerSelector, phase) lives in navigation_config.js.

function render(containerSelector, phase = null) {
  if (typeof window === 'undefined' || !window.NavigationManager) return;
  return window.NavigationManager.render(containerSelector, phase);
}

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', function() {
    try {
      const Performance = window.Performance;
      if (Performance) {
        Performance.init();
        // Load metrics from storage if available
        const savedMetrics = Performance.loadMetrics();
        if (savedMetrics) {
          console.log('[Performance] Loaded previous session metrics');
        }
      }
    } catch (error) {
      console.error('Performance initialization error:', error);
    }
  });
}

// Initialize analytics on DOM ready
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', function() {
    try {
      const Analytics = window.Analytics;
      if (Analytics) {
        Analytics.init();
      }
    } catch (error) {
      console.error('Analytics initialization error:', error);
    }
  });
}

// Smooth scroll for anchor links with performance optimization
const anchorLinks = document.querySelectorAll('a[href^="#"]');
anchorLinks.forEach(link => {
  link.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      e.preventDefault();
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Initialize products portfolio with maturity indicators
const productsContainer = document.getElementById('products-container');
if (productsContainer) {
  try {
    const ProductManager = window.ProductManager;
    if (ProductManager) {
      ProductManager.renderProducts(productsContainer);
    } else {
      console.warn('ProductManager not available');
    }
  } catch (error) {
    console.error('Failed to render products:', error);
  }
}

// Initialize white papers with structured data and filter functionality (Phase 2: audience alignment)
const whitePapersGrid = document.getElementById('white-papers-grid');

if (whitePapersGrid) {
  try {
    const WhitePaperManager = window.WhitePaperManager;
    if (WhitePaperManager) {
      WhitePaperManager.renderWhitePapers(whitePapersGrid);
    } else {
      console.warn('WhitePaperManager not available');
    }
  } catch (error) {
    console.error('Failed to render white papers:', error);
  }
}

// Initialize navigation management with audience awareness
try {
  const { NavigationManager, NavigationConfig } = window;
  if (NavigationManager) {
    // Render navigation after DOM is ready
    setTimeout(() => {
      NavigationManager.render('#nav-links');
      NavigationManager.initMobileNav();
      NavigationManager.setActiveLink();
      // Listen for hash changes to update active state
      window.addEventListener('hashchange', NavigationManager.setActiveLink);
    }, 100);
  }
} catch (error) {
  console.error('Navigation initialization error:', error);
}

// Initialize white papers filter functionality (Phase 2 feature) with debounce
const filterBtns = document.querySelectorAll('.filter-btn');

if (filterBtns.length > 0) {
  filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      // Update active state
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      const filter = this.getAttribute('data-filter');
      
      // Filter cards
      const cards = whitePapersGrid.querySelectorAll('.white-paper-card');
      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

// Initialize Engagement Pathways section interaction (Phase 1: scaffold)
const pathwaysSection = document.getElementById('engagement-pathways');

if (pathwaysSection) {
  // Add click handlers for pathway cards to enable future interactivity
  const pathwayCards = pathwaysSection.querySelectorAll('.pathway-card');
  pathwayCards.forEach(card => {
    card.addEventListener('click', function() {
      const pathway = this.getAttribute('data-pathway');
      console.log('Engagement pathway selected:', pathway);
      if (window.Analytics) {
        window.Analytics.trackPathwayEngagement(pathway);
      }
    });
  });
}

// Track scroll depth for analytics
window.addEventListener('scroll', function() {
  if (window.Analytics) {
    window.Analytics.trackScrollDepth();
  }
}, { passive: true });

// Track product interactions
const portfolioCards = document.querySelectorAll('.portfolio-card');
portfolioCards.forEach(card => {
  card.addEventListener('click', function(e) {
    if (window.Analytics) {
      const productId = this.querySelector('.portfolio-card--flagship') 
        ? 'rmfm' 
        : this.querySelector('.portfolio-badge')?.textContent.toLowerCase();
      window.Analytics.trackProductInteraction(productId, 'view');
    }
  });
});