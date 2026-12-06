const NavigationConfig = {
  // Navigation items organized by phase
  // Phase 1 items are scaffold, Phase 2 items will be added as core content
  navItems: {
    // Always visible items (phase-agnostic)
    phaseAgnostic: [
      {
        id: 'home',
        label: 'Home',
        'aria-label': 'Home',
        href: '#home',
        icon: '🏠',
        phase: 'all',
        'data-phase': 'all'
      },
      {
        id: 'about',
        label: 'About',
        'aria-label': 'About',
        href: '#about',
        icon: 'ℹ️',
        phase: 'all',
        'data-phase': 'all'
      },
      {
        id: 'contact',
        label: 'Contact',
        'aria-label': 'Contact',
        href: '#contact',
        icon: '📧',
        phase: 'all',
        'data-phase': 'all'
      }
    ],
    
    // Phase 1: scaffold foundation items
    phase1: [
      {
        id: 'proof',
        label: 'Proof',
        href: '#proof',
        icon: '🔍',
        phase: '1',
        description: 'Operational validation'
      },
      {
        id: 'workflow',
        label: 'Workflow',
        href: '#workflow',
        icon: '📊',
        phase: '1',
        description: 'Product lifecycle tracking'
      },
      {
        id: 'portfolio',
        label: 'Products',
        href: '#portfolio',
        icon: '📦',
        phase: '1',
        description: 'Product portfolio'
      }
    ],
    
    // Phase 2: core content items - properly integrated for audience alignment
    phase2: [
      {
        id: 'white-papers',
        label: 'White Papers',
        href: '#white-papers',
        icon: '📄',
        phase: '2',
        description: 'Technical documentation & operational insights',
        status: 'active',
        audienceTarget: 'government-program-operators'
      }
    ]
  },
  
  // Get items for current phase. Callers pass "1" / "2" / "all",
  // while the stored groups are named phase1 / phase2 / phaseAgnostic.
  getPhaseItems(phase) {
    if (phase === null || phase === undefined || phase === '') return [];
    if (phase === 'all') return this.navItems.phaseAgnostic;
    if (phase === '1' || phase === 'phase1') return this.navItems.phase1;
    if (phase === '2' || phase === 'phase2') return this.navItems.phase2;
    return this.navItems[phase] || [];
  },
  
  // Get all items in order
  getAllItems() {
    return [
      ...this.navItems.phaseAgnostic,
      ...this.navItems.phase1,
      ...this.navItems.phase2
    ];
  },
  
  // Check if item belongs to a phase
  isInPhase(id, phase) {
    const item = this.navItems.phaseAgnostic.find(i => i.id === id) ||
                this.navItems.phase1.find(i => i.id === id) ||
                this.navItems.phase2.find(i => i.id === id);
    return Boolean(item && (item.phase === 'all' || item.phase === phase));
  },
  
  // Get available phases
  getAvailablePhases() {
    return ['all', '1', '2'];
  }
};

// Navigation Manager for dynamic rendering with audience-aware phase filtering
const NavigationManager = {
  // Render navigation based on configuration and current phase
  render(containerSelector, phase = null, audienceContext = null) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    
    const items = phase 
      ? NavigationConfig.getPhaseItems(phase)
      : NavigationConfig.getAllItems();
    
    let html = '<ul class="nav-links">';
    
    items.forEach(item => {
      // Skip placeholder items unless explicitly requested
      if (item.status === 'placeholder' && !phase) return;
      
      // Audience alignment: filter by audience context when provided
      if (audienceContext && item.audienceTarget !== audienceContext && item.phase === '2') {
        return;
      }
      
      html += `<li><a href="${item.href}" aria-label="${item.label}" class="nav-link" data-phase="${item.phase}">${item.label}</a></li>`;
    });
    
    html += '</ul>';
    container.innerHTML = html;
  },
  
  // Initialize mobile navigation toggle
  initMobileNav() {
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (navToggle && navLinks) {
      navToggle.addEventListener('click', function(event) {
        event.stopPropagation();
        const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute('aria-expanded', String(!isExpanded));
        
        if (!isExpanded) {
          navLinks.classList.add('nav-open');
          document.body.style.overflow = 'hidden'; // Prevent scroll when menu open
        } else {
          navLinks.classList.remove('nav-open');
          document.body.style.overflow = ''; // Restore scroll
        }
      });
      
      // Close navigation when clicking outside
      document.addEventListener('click', function(event) {
        if (!navToggle.contains(event.target) && !navLinks.contains(event.target)) {
          navToggle.setAttribute('aria-expanded', 'false');
          navLinks.classList.remove('nav-open');
          document.body.style.overflow = '';
        }
      });
    }
  },
  
  // Set active link based on current hash
  setActiveLink() {
    const navLinks = document.querySelectorAll('.nav-links a, .nav-link');
    const hash = window.location.hash.replace(/^#/, '');

    navLinks.forEach(link => {
      const href = link.getAttribute('href') || '';
      const target = href.startsWith('#') ? href.slice(1) : '';
      if (target && target === hash) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  },
  
  // Update navigation for phase change
  updatePhase(phase) {
    // Remove non-phase items
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      const linkPhase = link.getAttribute('data-phase');
      if (linkPhase !== 'all' && linkPhase !== phase) {
        link.style.display = 'none';
      } else {
        link.style.display = 'block';
      }
    });
  }
};

if (typeof window !== 'undefined') {
  window.NavigationConfig = NavigationConfig;
  window.NavigationManager = NavigationManager;
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { NavigationConfig, NavigationManager };
}
