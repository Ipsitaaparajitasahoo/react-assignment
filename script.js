/**
 * Mangalam HDPE Pipes - Product Page JavaScript
 * Vanilla JS only - no frameworks or libraries
 *
 * Features:
 * 1. Sticky header with scroll-based visibility
 * 2. Mobile navigation toggle
 * 3. Image carousel with zoom + touch swipe + keyboard nav
 * 4. FAQ accordion with aria-expanded
 * 5. Applications carousel with arrow navigation
 * 6. Manufacturing process tabs
 * 7. Modals with focus management
 * 8. Smooth scroll for anchor links
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. STICKY HEADER - appears on scroll past hero, hides when back at hero
  // ==========================================
  const stickyHeader = document.getElementById('stickyHeader');
  const hero = document.getElementById('hero');

  if (stickyHeader && hero) {
    let lastScrollY = 0;

    function updateStickyHeader() {
      const currentScrollY = window.scrollY;
      // Calculate hero bottom edge dynamically (accounts for resize)
      const heroBottom = hero.offsetTop + hero.offsetHeight;

      if (currentScrollY <= heroBottom) {
        // Above hero fold — always hide
        stickyHeader.classList.remove('visible');
      } else if (currentScrollY > lastScrollY) {
        // Scrolling DOWN past hero — show sticky header
        stickyHeader.classList.add('visible');
      } else {
        // Scrolling UP past hero — hide sticky header
        stickyHeader.classList.remove('visible');
      }

      lastScrollY = currentScrollY;
    }

    // Throttle scroll handler with requestAnimationFrame to prevent jank
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateStickyHeader();
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  // ==========================================
  // 2. MOBILE NAVIGATION TOGGLE
  // ==========================================
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('active');
      navMenu.classList.toggle('open');
      // Update ARIA state for screen readers
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close menu when clicking a link (event delegation)
    navMenu.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ==========================================
  // 3. IMAGE CAROUSEL WITH ZOOM
  // ==========================================
  const carouselImages = [
    'https://picsum.photos/seed/hdpe1/600/450',
    'https://picsum.photos/seed/hdpe2/600/450',
    'https://picsum.photos/seed/hdpe3/600/450',
    'https://picsum.photos/seed/hdpe4/600/450',
    'https://picsum.photos/seed/hdpe5/600/450',
    'https://picsum.photos/seed/hdpe6/600/450'
  ];

  // High-res versions for the zoom panel
  const carouselImagesHiRes = [
    'https://picsum.photos/seed/hdpe1/1200/900',
    'https://picsum.photos/seed/hdpe2/1200/900',
    'https://picsum.photos/seed/hdpe3/1200/900',
    'https://picsum.photos/seed/hdpe4/1200/900',
    'https://picsum.photos/seed/hdpe5/1200/900',
    'https://picsum.photos/seed/hdpe6/1200/900'
  ];

  let currentSlide = 0;
  const mainImage = document.getElementById('mainImage');
  const carouselMain = document.getElementById('carouselMain');
  const carouselZoom = document.getElementById('carouselZoom');
  const thumbs = document.querySelectorAll('.carousel__thumb');
  const carouselPrev = document.getElementById('carouselPrev');
  const carouselNext = document.getElementById('carouselNext');

  function updateCarousel(index) {
    currentSlide = index;
    if (mainImage) mainImage.src = carouselImages[index];
    thumbs.forEach((t, i) => {
      t.classList.toggle('active', i === index);
    });
    // Update zoom panel if it's currently visible (user is hovering)
    if (carouselZoom && carouselZoom.classList.contains('active')) {
      carouselZoom.style.backgroundImage = `url(${carouselImagesHiRes[index]})`;
    }
  }

  // Thumbnail clicks
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      const index = parseInt(thumb.dataset.index);
      if (!isNaN(index)) updateCarousel(index);
    });
  });

  // Arrow navigation — wraps around using modulo
  if (carouselPrev) {
    carouselPrev.addEventListener('click', () => {
      const newIndex = (currentSlide - 1 + carouselImages.length) % carouselImages.length;
      updateCarousel(newIndex);
    });
  }

  if (carouselNext) {
    carouselNext.addEventListener('click', () => {
      const newIndex = (currentSlide + 1) % carouselImages.length;
      updateCarousel(newIndex);
    });
  }

  // Keyboard navigation for carousel (ArrowLeft / ArrowRight)
  if (carouselMain) {
    carouselMain.setAttribute('tabindex', '0');
    carouselMain.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const newIndex = (currentSlide - 1 + carouselImages.length) % carouselImages.length;
        updateCarousel(newIndex);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const newIndex = (currentSlide + 1) % carouselImages.length;
        updateCarousel(newIndex);
      }
    });
  }

  // Touch swipe support for mobile carousel
  if (carouselMain) {
    let touchStartX = 0;
    let touchStartY = 0;

    carouselMain.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    carouselMain.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;

      // Only trigger if horizontal swipe > 50px and dominant direction is horizontal
      if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX < 0) {
          // Swiped left — show next
          updateCarousel((currentSlide + 1) % carouselImages.length);
        } else {
          // Swiped right — show previous
          updateCarousel((currentSlide - 1 + carouselImages.length) % carouselImages.length);
        }
      }
    }, { passive: true });
  }

  // Zoom on hover — shows magnified view in adjacent panel (desktop only)
  if (carouselMain && carouselZoom) {
    carouselMain.addEventListener('mouseenter', () => {
      if (window.innerWidth >= 1024) {
        carouselZoom.classList.add('active');
        carouselZoom.style.backgroundImage = `url(${carouselImagesHiRes[currentSlide]})`;
      }
    });

    // Throttle mousemove with rAF to avoid layout thrashing from getBoundingClientRect
    let zoomTicking = false;
    carouselMain.addEventListener('mousemove', (e) => {
      if (window.innerWidth < 1024) return;
      if (!zoomTicking) {
        window.requestAnimationFrame(() => {
          const rect = carouselMain.getBoundingClientRect();
          // Calculate mouse position as percentage for background-position
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          carouselZoom.style.backgroundPosition = `${x}% ${y}%`;
          carouselZoom.style.backgroundImage = `url(${carouselImagesHiRes[currentSlide]})`;
          zoomTicking = false;
        });
        zoomTicking = true;
      }
    });

    carouselMain.addEventListener('mouseleave', () => {
      carouselZoom.classList.remove('active');
    });
  }

  // ==========================================
  // 4. FAQ ACCORDION
  // ==========================================
  const accordionItems = document.querySelectorAll('.accordion__item');

  accordionItems.forEach(item => {
    const header = item.querySelector('.accordion__header');
    if (!header) return;

    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all items and reset aria-expanded
      accordionItems.forEach(i => {
        i.classList.remove('active');
        const h = i.querySelector('.accordion__header');
        if (h) h.setAttribute('aria-expanded', 'false');
      });

      // Toggle current item
      if (!isActive) {
        item.classList.add('active');
        header.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ==========================================
  // 5. APPLICATIONS CAROUSEL (horizontal scroll with arrows)
  // ==========================================
  const appCarousel = document.getElementById('applicationsCarousel');
  const appPrev = document.getElementById('appPrev');
  const appNext = document.getElementById('appNext');

  if (appCarousel && appPrev && appNext) {
    const scrollAmount = 320;

    appPrev.addEventListener('click', () => {
      appCarousel.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });

    appNext.addEventListener('click', () => {
      appCarousel.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
  }

  // ==========================================
  // 6. MANUFACTURING PROCESS TABS
  // ==========================================
  const processTabs = document.querySelectorAll('.process__tab');
  const processPanels = document.querySelectorAll('.process__panel');
  const processPrev = document.getElementById('processPrev');
  const processNext = document.getElementById('processNext');
  let currentStep = 0;

  function updateProcessTab(stepIndex) {
    currentStep = stepIndex;
    processTabs.forEach((tab, i) => {
      tab.classList.toggle('active', i === stepIndex);
    });
    processPanels.forEach((panel, i) => {
      panel.classList.toggle('active', i === stepIndex);
    });

    // Scroll the active tab into view for horizontal tab lists
    if (processTabs[stepIndex]) {
      processTabs[stepIndex].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }

  processTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const step = parseInt(tab.dataset.step);
      if (!isNaN(step)) updateProcessTab(step);
    });
  });

  // Previous/Next buttons for process steps with boundary checks
  if (processPrev) {
    processPrev.addEventListener('click', () => {
      if (currentStep > 0) {
        updateProcessTab(currentStep - 1);
      }
    });
  }

  if (processNext) {
    processNext.addEventListener('click', () => {
      if (currentStep < processTabs.length - 1) {
        updateProcessTab(currentStep + 1);
      }
    });
  }

  // ==========================================
  // 7. MODALS with focus management
  // ==========================================
  const modalCatalogue = document.getElementById('modalCatalogue');
  const modalCallback = document.getElementById('modalCallback');
  let lastFocusedElement = null; // Track which button opened the modal

  // Open modals via data-modal attribute (event delegation)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-modal]');
    if (!btn) return;

    lastFocusedElement = btn;
    const modalType = btn.dataset.modal;
    let targetModal = null;

    if (modalType === 'catalogue' && modalCatalogue) {
      targetModal = modalCatalogue;
    } else if (modalType === 'callback' && modalCallback) {
      targetModal = modalCallback;
    }

    if (targetModal) {
      targetModal.classList.add('active');
      targetModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      // Move focus to first input or close button for accessibility
      const firstFocusable = targetModal.querySelector('input, button');
      if (firstFocusable) firstFocusable.focus();
    }
  });

  /**
   * Close a modal overlay and restore body scroll + focus
   */
  function closeModal(overlay) {
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    // Restore focus to the element that opened the modal
    if (lastFocusedElement) {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  // Close modals via close button
  document.querySelectorAll('.modal__close').forEach(closeBtn => {
    closeBtn.addEventListener('click', () => {
      const overlay = closeBtn.closest('.modal-overlay');
      if (overlay) closeModal(overlay);
    });
  });

  // Close on overlay click (outside modal content)
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay);
      }
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.active').forEach(overlay => {
        closeModal(overlay);
      });
    }
  });

  // ==========================================
  // 8. SMOOTH SCROLL for anchor links (e.g. "View Technical Specs")
  // ==========================================
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

});
