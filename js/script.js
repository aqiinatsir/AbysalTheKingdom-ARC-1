/**
 * ABYSSALTHEKINGDOM — Main Interactive Controller
 * Vanilla JavaScript (ES6+)
 */

(function () {
  'use strict';

  const SERVER_IP = 'basic-1.mineidhost.com:24755';

  /* ========================================================================
     1. TOAST NOTIFICATION SYSTEM
     ======================================================================== */
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    // Replace existing toast so rapid clicks stay clean
    container.innerHTML = '';

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-dot"></span><span>${message}</span>`;

    container.appendChild(toast);

    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      window.setTimeout(() => {
        if (toast.parentNode === container) {
          container.removeChild(toast);
        }
      }, 260);
    }, 3000);
  }

  /* ========================================================================
     2. COPY SERVER IP (CLIPBOARD API + FALLBACK)
     ======================================================================== */
  async function copyServerIP(ipText) {
    const targetIP = ipText || SERVER_IP;
    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(targetIP);
        copied = true;
      } catch (err) {
        copied = false;
      }
    }

    if (!copied) {
      const tempInput = document.createElement('textarea');
      tempInput.value = targetIP;
      tempInput.setAttribute('readonly', '');
      tempInput.style.position = 'fixed';
      tempInput.style.opacity = '0';
      document.body.appendChild(tempInput);
      tempInput.select();
      try {
        copied = document.execCommand('copy');
      } catch (err) {
        copied = false;
      }
      document.body.removeChild(tempInput);
    }

    if (copied) {
      showToast('Server IP berhasil disalin!');
      const inlineFeedback = document.getElementById('copy-inline-feedback');
      if (inlineFeedback) {
        inlineFeedback.textContent = 'Server IP berhasil disalin!';
        window.setTimeout(() => {
          inlineFeedback.textContent = '';
        }, 3200);
      }
    } else {
      showToast('Gagal menyalin otomatis. Salin manual: ' + targetIP);
    }
  }

  function initCopyButtons() {
    const copyButtons = document.querySelectorAll('.copy-ip-btn');
    copyButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const ip = btn.getAttribute('data-ip') || SERVER_IP;
        copyServerIP(ip);
      });
    });
  }

  /* ========================================================================
     3. NAVBAR SCROLL STATE & ACTIVE LINK INDICATOR
     ======================================================================== */
  function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Scroll glass effect
    const handleScroll = () => {
      if (navbar) {
        if (window.scrollY > 24) {
          navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled');
        }
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Active navigation indicator based on current filename
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      if (href === currentPath) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Mobile drawer toggle
    if (navToggle && navMenu) {
      navToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('is-open');
        navToggle.classList.toggle('is-open', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
      });

      // Close mobile menu when clicking a navigation link
      navLinks.forEach((link) => {
        link.addEventListener('click', () => {
          navMenu.classList.remove('is-open');
          navToggle.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
        });
      });

      // Close mobile menu when clicking outside
      document.addEventListener('click', (e) => {
        if (
          navMenu.classList.contains('is-open') &&
          !navMenu.contains(e.target) &&
          !navToggle.contains(e.target)
        ) {
          navMenu.classList.remove('is-open');
          navToggle.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* ========================================================================
     4. MODALS (JOIN SERVER & CONTACT ADMIN ON STORE)
     ======================================================================== */
  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function initModals() {
    // Join Server Modal
    const joinModal = document.getElementById('join-modal');
    const joinTriggers = document.querySelectorAll('.join-server-trigger');
    const joinClose = document.getElementById('join-modal-close');

    joinTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        // Close mobile menu if open
        const navMenu = document.getElementById('nav-menu');
        const navToggle = document.getElementById('nav-toggle');
        if (navMenu && navMenu.classList.contains('is-open')) {
          navMenu.classList.remove('is-open');
          if (navToggle) {
            navToggle.classList.remove('is-open');
            navToggle.setAttribute('aria-expanded', 'false');
          }
        }
        openModal(joinModal);
      });
    });

    if (joinClose) {
      joinClose.addEventListener('click', () => closeModal(joinModal));
    }

    if (joinModal) {
      joinModal.addEventListener('click', (e) => {
        if (e.target === joinModal) closeModal(joinModal);
      });
    }

    // Store Contact Admin Modal
    const adminModal = document.getElementById('admin-modal');
    const adminTriggers = document.querySelectorAll('.contact-admin-trigger');
    const adminClose = document.getElementById('admin-modal-close');
    const productLabel = document.getElementById('selected-product-label');

    adminTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const productName = trigger.getAttribute('data-product') || '';
        const productPrice = trigger.getAttribute('data-price') || '';
        if (productLabel) {
          productLabel.textContent = `${productName} (${productPrice})`;
        }
        openModal(adminModal);
      });
    });

    if (adminClose) {
      adminClose.addEventListener('click', () => closeModal(adminModal));
    }

    if (adminModal) {
      adminModal.addEventListener('click', (e) => {
        if (e.target === adminModal) closeModal(adminModal);
      });
    }

    // Escape key closes active modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal(joinModal);
        closeModal(adminModal);
      }
    });
  }

  /* ========================================================================
     5. SCROLL REVEAL ANIMATION
     ======================================================================== */
  function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    if (!revealElements.length) return;

    if (!('IntersectionObserver' in window)) {
      revealElements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     6. BACK TO TOP BUTTON
     ======================================================================== */
  function initBackToTop() {
    const backToTopBtn = document.getElementById('back-to-top');
    if (!backToTopBtn) return;

    const toggleVisibility = () => {
      if (window.scrollY > 360) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    };

    toggleVisibility();
    window.addEventListener('scroll', toggleVisibility, { passive: true });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    });
  }

  /* ========================================================================
     7. SMOOTH INTERNAL PAGE TRANSITIONS
     ======================================================================== */
  function initPageTransitions() {
    const internalLinks = document.querySelectorAll('a[href$=".html"]');

    internalLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        const target = link.getAttribute('target');
        if (!href || target === '_blank' || e.metaKey || e.ctrlKey) return;

        const currentFile = window.location.pathname.split('/').pop() || 'index.html';
        if (href === currentFile) return;

        e.preventDefault();
        document.body.classList.add('page-leaving');
        window.setTimeout(() => {
          window.location.href = href;
        }, 200);
      });
    });

    // Reset transition state if user navigates via browser back/forward cache
    window.addEventListener('pageshow', () => {
      document.body.classList.remove('page-leaving');
    });
  }

  /* ========================================================================
     8. FOOTER YEAR
     ======================================================================== */
  function initFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ========================================================================
     INITIALIZE ALL MODULES
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initCopyButtons();
    initModals();
    initScrollReveal();
    initBackToTop();
    initPageTransitions();
    initFooterYear();
  });
})();