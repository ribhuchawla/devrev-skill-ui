// Settings Navigation
document.addEventListener('DOMContentLoaded', function() {
  // Navigation handling
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.settings-section');
  const currentSectionSpan = document.getElementById('currentSection');

  // Section name mapping
  const sectionNames = {
    'profile': 'Profile',
    'experience': 'Experience',
    'accounts': 'Connected Accounts',
    'general': 'General',
    'members': 'Members',
    'roles': 'Roles',
    'billing': 'Billing',
    'data-model': 'Data Model',
    'feature-flags': 'Feature Flags',
    'emails-calendar': 'Emails & Calendar',
    'applications': 'Applications',
    'apis': 'APIs & Keys',
    'webhooks': 'Webhooks',
    'security': 'Security'
  };

  // Handle nav item clicks
  navItems.forEach(item => {
    item.addEventListener('click', function(e) {
      e.preventDefault();
      const sectionId = this.getAttribute('data-section');
      navigateToSection(sectionId);
    });
  });

  // Navigate to section function (also used by navigation cards)
  window.navigateToSection = function(sectionId) {
    // Update nav items
    navItems.forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('data-section') === sectionId) {
        item.classList.add('active');
      }
    });

    // Update sections
    sections.forEach(section => {
      section.classList.remove('active');
    });

    const targetSection = document.getElementById(`${sectionId}-section`);
    if (targetSection) {
      targetSection.classList.add('active');
    }

    // Update breadcrumb
    if (currentSectionSpan && sectionNames[sectionId]) {
      currentSectionSpan.textContent = sectionNames[sectionId];
    }

    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle hash changes
  function handleHashChange() {
    const hash = window.location.hash.slice(1);
    if (hash && sectionNames[hash]) {
      navigateToSection(hash);
    }
  }

  window.addEventListener('hashchange', handleHashChange);

  // Check initial hash
  if (window.location.hash) {
    handleHashChange();
  }

  // Advanced mode toggle
  const advancedModeToggle = document.getElementById('advancedMode');
  if (advancedModeToggle) {
    advancedModeToggle.addEventListener('change', function() {
      document.body.classList.toggle('advanced-mode', this.checked);
    });
  }

  // Theme switching
  const themeInputs = document.querySelectorAll('input[name="theme"]');
  themeInputs.forEach(input => {
    input.addEventListener('change', function() {
      const theme = this.value;
      applyTheme(theme);
    });
  });

  function applyTheme(theme) {
    const root = document.documentElement;

    if (theme === 'dark') {
      root.style.setProperty('--color-bg', '#1a1a1a');
      root.style.setProperty('--color-bg-white', '#2d2d2d');
      root.style.setProperty('--color-bg-hover', '#3a3a3a');
      root.style.setProperty('--color-bg-active', '#444444');
      root.style.setProperty('--color-border', '#404040');
      root.style.setProperty('--color-border-light', '#333333');
      root.style.setProperty('--color-text-primary', '#ffffff');
      root.style.setProperty('--color-text-secondary', '#a0a0a0');
      root.style.setProperty('--color-text-tertiary', '#666666');
    } else if (theme === 'light' || theme === 'system') {
      root.style.setProperty('--color-bg', '#fafafa');
      root.style.setProperty('--color-bg-white', '#ffffff');
      root.style.setProperty('--color-bg-hover', '#f5f5f5');
      root.style.setProperty('--color-bg-active', '#ebebeb');
      root.style.setProperty('--color-border', '#e5e5e5');
      root.style.setProperty('--color-border-light', '#f0f0f0');
      root.style.setProperty('--color-text-primary', '#141414');
      root.style.setProperty('--color-text-secondary', '#666666');
      root.style.setProperty('--color-text-tertiary', '#999999');
    }
  }

  // Copy to clipboard functionality for API keys
  document.querySelectorAll('.api-key-actions .btn-icon[title="Copy"]').forEach(btn => {
    btn.addEventListener('click', function() {
      const keyValue = this.closest('.api-key-item').querySelector('.api-key-value').textContent;
      navigator.clipboard.writeText(keyValue).then(() => {
        // Show feedback with safer DOM manipulation
        const originalContent = Array.from(this.childNodes).map(node => node.cloneNode(true));
        const tempDiv = document.createElement('div');
        tempDiv.insertAdjacentHTML('beforeend', '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 8L7 11L12 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
        this.replaceChildren(...tempDiv.childNodes);
        setTimeout(() => {
          this.replaceChildren(...originalContent);
        }, 2000);
      });
    });
  });

  // Mobile sidebar toggle
  const createMobileMenuButton = () => {
    const button = document.createElement('button');
    button.className = 'mobile-menu-btn';
    button.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 5H17M3 10H17M3 15H17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    button.addEventListener('click', () => {
      document.querySelector('.sidebar').classList.toggle('open');
    });
    return button;
  };

  // Add mobile menu button if on mobile
  if (window.innerWidth <= 768) {
    const breadcrumb = document.querySelector('.breadcrumb');
    if (breadcrumb) {
      breadcrumb.insertBefore(createMobileMenuButton(), breadcrumb.firstChild);
    }
  }

  // Close sidebar when clicking outside on mobile
  document.addEventListener('click', function(e) {
    const sidebar = document.querySelector('.sidebar');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');

    if (window.innerWidth <= 768 &&
        sidebar.classList.contains('open') &&
        !sidebar.contains(e.target) &&
        e.target !== mobileMenuBtn) {
      sidebar.classList.remove('open');
    }
  });

  // Form validation feedback
  const inputs = document.querySelectorAll('input[type="text"], input[type="email"]');
  inputs.forEach(input => {
    input.addEventListener('blur', function() {
      if (this.value.trim() === '' && this.hasAttribute('required')) {
        this.style.borderColor = 'var(--color-danger)';
      } else {
        this.style.borderColor = '';
      }
    });

    input.addEventListener('focus', function() {
      this.style.borderColor = '';
    });
  });

  // Animate sections on load
  const activeSection = document.querySelector('.settings-section.active');
  if (activeSection) {
    activeSection.style.opacity = '0';
    activeSection.style.transform = 'translateY(10px)';

    requestAnimationFrame(() => {
      activeSection.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      activeSection.style.opacity = '1';
      activeSection.style.transform = 'translateY(0)';
    });
  }
});

// Add some helpful CSS for mobile menu button
const style = document.createElement('style');
style.textContent = `
  .mobile-menu-btn {
    display: none;
    padding: 8px;
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-secondary);
    margin-right: 8px;
  }

  @media (max-width: 768px) {
    .mobile-menu-btn {
      display: flex;
    }
  }
`;
document.head.appendChild(style);
