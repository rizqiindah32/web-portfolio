/* =========================================
   OPENING & MULTI-PAGE NAVIGATION
========================================= */
const dots = document.querySelectorAll('.dot');
const opening = document.getElementById('opening');

let currentSlide = 0;
let isNavigating = false;
let navigationFallbackTimer = null;

function resetNavigationState() {
  isNavigating = false;
  if (navigationFallbackTimer) {
    clearTimeout(navigationFallbackTimer);
    navigationFallbackTimer = null;
  }
  if (opening) {
    opening.classList.remove('leaving');
  }
}

function navigateWithTransition(destination) {
  if (!destination || isNavigating) return;
  isNavigating = true;

  if (navigationFallbackTimer) {
    clearTimeout(navigationFallbackTimer);
  }
  navigationFallbackTimer = setTimeout(() => {
    isNavigating = false;
    if (opening) opening.classList.remove('leaving');
  }, 2500);

  if (!opening) {
    window.location.href = destination;
    return;
  }

  opening.classList.add('leaving');
  setTimeout(() => {
    window.location.href = destination;
  }, 300);
}

function enterPortfolio(targetHash = '') {
  const destination = targetHash ? `portfolio.html${targetHash}` : 'portfolio.html';
  navigateWithTransition(destination);
}

function setActiveDot(index) {
  if (!dots.length || index < 0 || index >= dots.length) return;
  dots[currentSlide].classList.remove('active');
  currentSlide = index;
  dots[currentSlide].classList.add('active');
}

function goToSlide(index) {
  if (!dots.length) {
    enterPortfolio('#about');
    return;
  }

  if (index < 0 || index >= dots.length) return;

  setActiveDot(index);

  // Dot 0: tetap di Opening (index.html)
  if (index === 0) return;

  // Dot 1: About (portfolio.html#about)
  if (index === 1) {
    enterPortfolio('#about');
    return;
  }

  // Dot 2: Projects (projects.html)
  if (index === 2) {
    navigateWithTransition('projects.html');
    return;
  }

  // Dot 3 & 4: Contact (contact.html)
  navigateWithTransition('contact.html');
}

function nextSlide() {
  enterPortfolio('#about');
}

// Reset state saat kembali lewat tombol Back browser (bfcache) atau tab aktif lagi
window.addEventListener('pageshow', resetNavigationState);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    resetNavigationState();
  }
});

/* =========================================
   PROJECT / CERTIFICATE MODAL PREVIEW
========================================= */
const imageModal = document.getElementById('imageModal');
const modalImage = document.getElementById('modalImage');
const modalCaption = document.getElementById('modalCaption');
const closeModalBtn = document.getElementById('closeModalBtn');
const prevModalBtn = document.getElementById('prevModalBtn');
const nextModalBtn = document.getElementById('nextModalBtn');

let galleryItems = [];
let currentGalleryIndex = 0;
let lastFocusedElement = null;

function renderModalSlide() {
  if (!imageModal || !modalImage || !galleryItems.length) return;
  const item = galleryItems[currentGalleryIndex];
  modalImage.src = item.src;
  modalImage.alt = item.caption || 'Project Preview';

  if (modalCaption) {
    const counter = `${currentGalleryIndex + 1} / ${galleryItems.length}`;
    modalCaption.textContent = item.caption ? `${counter} · ${item.caption}` : counter;
  }

  const hasMultiple = galleryItems.length > 1;
  if (prevModalBtn) {
    prevModalBtn.hidden = !hasMultiple;
    prevModalBtn.disabled = currentGalleryIndex === 0;
  }
  if (nextModalBtn) {
    nextModalBtn.hidden = !hasMultiple;
    nextModalBtn.disabled = currentGalleryIndex === galleryItems.length - 1;
  }
}

function openGalleryModal(items, startIndex = 0) {
  if (!imageModal || !modalImage || !Array.isArray(items) || !items.length) return;
  lastFocusedElement = document.activeElement;
  galleryItems = items;
  currentGalleryIndex = Math.max(0, Math.min(startIndex, items.length - 1));
  renderModalSlide();
  imageModal.hidden = false;
  imageModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  if (closeModalBtn) {
    closeModalBtn.focus();
  }
}

function openModal(imageSrc) {
  openGalleryModal([{ src: imageSrc, caption: '' }], 0);
}

function nextModalSlide() {
  if (currentGalleryIndex < galleryItems.length - 1) {
    currentGalleryIndex += 1;
    renderModalSlide();
  }
}

function prevModalSlide() {
  if (currentGalleryIndex > 0) {
    currentGalleryIndex -= 1;
    renderModalSlide();
  }
}

function closeModal() {
  if (!imageModal || !modalImage) return;
  imageModal.hidden = true;
  imageModal.classList.add('hidden');
  modalImage.src = '';
  galleryItems = [];
  currentGalleryIndex = 0;
  document.body.style.overflow = '';

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
if (nextModalBtn) nextModalBtn.addEventListener('click', nextModalSlide);
if (prevModalBtn) prevModalBtn.addEventListener('click', prevModalSlide);

if (imageModal) {
  imageModal.addEventListener('click', (e) => {
    if (e.target === imageModal) closeModal();
  });
}

/* =========================================
   KEYBOARD CONTROLS
========================================= */
document.addEventListener('keydown', (e) => {
  // Kontrol modal diutamakan saat terbuka
  if (imageModal && !imageModal.hidden) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextModalSlide();
      return;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevModalSlide();
      return;
    }
  }

  // Navigasi slide hanya aktif di halaman opening
  if (!opening) return;

  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  if (e.key === 'Enter' || e.key === 'ArrowRight') {
    e.preventDefault();
    nextSlide();
  } else if (e.key === 'ArrowLeft' && currentSlide > 0) {
    e.preventDefault();
    setActiveDot(currentSlide - 1);
  }
});