// ADROIT Draft Website - Main entry point for scripts
// Phase 1: scaffold - basic interactivity foundation
// Phase 2: core content - extended functionality including white papers
// NavigationManager.render(containerSelector, phase) lives in navigation_config.js.
// This file boots the page without redeclaring that binding.

function render(containerSelector, phase = null) {
  if (typeof NavigationManager === 'undefined') return;
  NavigationManager.render(containerSelector, phase);
}

function boot() {
  try {
    if (window.Performance && typeof window.Performance.init === 'function') {
      window.Performance.init();
      const savedMetrics = window.Performance.loadMetrics();
      if (savedMetrics) {
        console.log('[Performance] Loaded previous session metrics');
      }
    }
  } catch (error) {
    console.error('Performance initialization error:', error);
  }

  try {
    if (window.Analytics && typeof window.Analytics.init === 'function') {
      window.Analytics.init();
    }
  } catch (error) {
    console.error('Analytics initialization error:', error);
  }

  if (typeof NavigationManager !== 'undefined') {
    NavigationManager.initMobileNav();
    NavigationManager.setActiveLink();
    if (!window.location.hash && document.body.dataset.page === 'home') {
      const homeLink = document.querySelector('.nav-links a[href="#home"]');
      if (homeLink) homeLink.classList.add('active');
    }
    window.addEventListener('hashchange', function () {
      NavigationManager.setActiveLink();
    });
  }

  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach(link => {
    link.addEventListener('click', function (event) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        event.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        if (history.replaceState) {
          history.replaceState(null, '', targetId);
        }
      }

      const navToggle = document.querySelector('.nav-toggle');
      const navLinks = document.querySelector('.nav-links');
      if (navToggle && navLinks) {
        navToggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('nav-open');
        document.body.style.overflow = '';
      }
    });
  });

  const productsContainer = document.getElementById('products-container');
  if (productsContainer && typeof ProductManager !== 'undefined') {
    try {
      ProductManager.renderProducts(productsContainer);
    } catch (error) {
      console.error('Failed to render products:', error);
    }
  }

  const whitePapersGrid = document.getElementById('white-papers-grid');
  if (whitePapersGrid && typeof WhitePaperManager !== 'undefined') {
    try {
      WhitePaperManager.renderWhitePapers(whitePapersGrid);
    } catch (error) {
      console.error('Failed to render white papers:', error);
    }
  }

  const filterBtns = document.querySelectorAll('.filter-btn');
  if (filterBtns.length > 0 && whitePapersGrid) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        filterBtns.forEach(item => {
          item.classList.remove('active');
          item.setAttribute('aria-pressed', 'false');
        });
        this.classList.add('active');
        this.setAttribute('aria-pressed', 'true');

        const filter = this.getAttribute('data-filter');
        whitePapersGrid.querySelectorAll('.white-paper-card').forEach(card => {
          const category = card.getAttribute('data-category');
          card.style.display = (filter === 'all' || category === filter) ? '' : 'none';
        });
      });
    });
  }

  const pathwaysSection = document.getElementById('engagement-pathways');
  if (pathwaysSection) {
    pathwaysSection.querySelectorAll('.pathway-card').forEach(card => {
      card.addEventListener('click', function () {
        const pathway = this.getAttribute('data-pathway');
        console.log('Engagement pathway selected:', pathway);
        if (window.Analytics && typeof window.Analytics.trackPathwayEngagement === 'function') {
          window.Analytics.trackPathwayEngagement(pathway);
        }
      });
    });
  }

  document.addEventListener('click', function (event) {
    const tracked = event.target.closest ? event.target.closest('.analytics-track') : null;
    if (tracked && window.Analytics && typeof window.Analytics.trackInteraction === 'function') {
      window.Analytics.trackInteraction(tracked, 'click');
    }

    const card = event.target.closest ? event.target.closest('.portfolio-card') : null;
    if (card && window.Analytics && typeof window.Analytics.trackProductInteraction === 'function') {
      const productId = card.classList.contains('portfolio-card--flagship') ? 'rmfm' : 'pmris';
      window.Analytics.trackProductInteraction(productId, 'view');
    }
  });

  window.addEventListener('scroll', function () {
    if (window.Analytics && typeof window.Analytics.trackScrollDepth === 'function') {
      window.Analytics.trackScrollDepth();
    }
  }, { passive: true });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
}
