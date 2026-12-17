const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
  revealObserver.observe(element);
});

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');
menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  });
});

const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav a');
const activeObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
  });
}, { rootMargin: '-35% 0px -55% 0px' });
sections.forEach((section) => activeObserver.observe(section));

const certTabs = [...document.querySelectorAll('.cert-tab')];
const certCards = [...document.querySelectorAll('.certification-card')];
const certPanel = document.querySelector('.certification-viewport');
let activeCert = 0;

function showCertificate(index) {
  if (!certCards.length || !certTabs.length) return;
  activeCert = (index + certTabs.length) % certTabs.length;
  certTabs.forEach((tab, i) => {
    const selected = i === activeCert;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  certCards.forEach((card, i) => {
    let offset = i - activeCert;
    const count = certCards.length;
    if (offset > count / 2) offset -= count;
    if (offset < -count / 2) offset += count;
    const scale = offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.84 : 0.68;
    const opacity = offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.62 : 0;
    card.style.transform = `translate(-50%, -50%) translateX(${offset * 92}%) rotateY(${offset * -19}deg) scale(${scale})`;
    card.style.opacity = String(opacity);
    card.style.zIndex = String(10 - Math.abs(offset));
    card.style.pointerEvents = Math.abs(offset) <= 1 ? 'auto' : 'none';
    card.classList.toggle('is-active', offset === 0);
    card.setAttribute('aria-hidden', String(Math.abs(offset) > 1));
    card.setAttribute('aria-pressed', String(offset === 0));
    card.tabIndex = offset === 0 ? 0 : -1;
  });
  certPanel.setAttribute('aria-labelledby', certTabs[activeCert].id);
}

let suppressCertClickUntil = 0;
if (certPanel && certTabs.length && certCards.length) {
  certTabs.forEach((tab, i) => tab.addEventListener('click', () => showCertificate(i)));
  document.querySelector('.cert-prev')?.addEventListener('click', () => showCertificate(activeCert - 1));
  document.querySelector('.cert-next')?.addEventListener('click', () => showCertificate(activeCert + 1));
  document.querySelector('.cert-side-prev')?.addEventListener('click', () => showCertificate(activeCert - 1));
  document.querySelector('.cert-side-next')?.addEventListener('click', () => showCertificate(activeCert + 1));
  certPanel.addEventListener('click', (event) => {
    if (Date.now() < suppressCertClickUntil) { event.preventDefault(); return; }
    const card = event.target.closest('.certification-card');
    if (!card) return;
    const index = certCards.indexOf(card);
    if (index >= 0) showCertificate(index);
  });
  certCards.forEach((card, i) => {
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showCertificate(i); }
    });
  });
  document.querySelector('.cert-tabs')?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); showCertificate(activeCert + 1); certTabs[activeCert].focus(); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); showCertificate(activeCert - 1); certTabs[activeCert].focus(); }
    if (event.key === 'Home') { event.preventDefault(); showCertificate(0); certTabs[0].focus(); }
    if (event.key === 'End') { event.preventDefault(); showCertificate(certTabs.length - 1); certTabs[activeCert].focus(); }
  });
  showCertificate(0);
}

const galleryViewport = document.querySelector('.training-gallery-viewport');
const gallerySlides = [...document.querySelectorAll('.gallery-slide')];
const galleryCount = document.querySelector('.gallery-count');
let activeGallerySlide = 0;
let galleryDragStart = null;
let galleryDragDistance = 0;

function showGallerySlide(index) {
  if (!gallerySlides.length) return;
  activeGallerySlide = (index + gallerySlides.length) % gallerySlides.length;
  gallerySlides.forEach((slide, i) => {
    let offset = i - activeGallerySlide;
    if (offset > gallerySlides.length / 2) offset -= gallerySlides.length;
    if (offset < -gallerySlides.length / 2) offset += gallerySlides.length;
    const distance = offset * 84 + (galleryDragDistance ? galleryDragDistance * 0.22 : 0);
    const scale = offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.88 : 0.76;
    const opacity = offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.48 : 0;
    slide.style.transform = `translate(-50%, -50%) translateX(${distance}%) rotateY(${offset * -8}deg) scale(${scale})`;
    slide.style.opacity = String(opacity);
    slide.style.zIndex = String(10 - Math.abs(offset));
    slide.style.pointerEvents = Math.abs(offset) <= 1 ? 'auto' : 'none';
    slide.setAttribute('aria-hidden', String(offset !== 0));
    slide.classList.toggle('is-active', offset === 0);
  });
  if (galleryCount) galleryCount.textContent = `${String(activeGallerySlide + 1).padStart(2, '0')} / ${String(gallerySlides.length).padStart(2, '0')}`;
}

if (galleryViewport && gallerySlides.length) {
  document.querySelector('.gallery-prev')?.addEventListener('click', () => showGallerySlide(activeGallerySlide - 1));
  document.querySelector('.gallery-next')?.addEventListener('click', () => showGallerySlide(activeGallerySlide + 1));
  gallerySlides.forEach((slide, i) => slide.addEventListener('click', () => {
    if (i !== activeGallerySlide) showGallerySlide(i);
  }));
  galleryViewport.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); showGallerySlide(activeGallerySlide - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showGallerySlide(activeGallerySlide + 1); }
  });
  galleryViewport.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    galleryDragStart = event.clientX;
    galleryDragDistance = 0;
    galleryViewport.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (event) => {
    if (galleryDragStart === null) return;
    galleryDragDistance = event.clientX - galleryDragStart;
    showGallerySlide(activeGallerySlide);
  }, { passive: true });
  window.addEventListener('pointerup', () => {
    if (galleryDragStart === null) return;
    const distance = galleryDragDistance;
    galleryDragStart = null;
    galleryDragDistance = 0;
    galleryViewport.classList.remove('is-dragging');
    showGallerySlide(activeGallerySlide + (distance < -45 ? 1 : distance > 45 ? -1 : 0));
  });
  window.addEventListener('pointercancel', () => {
    galleryDragStart = null;
    galleryDragDistance = 0;
    galleryViewport.classList.remove('is-dragging');
    showGallerySlide(activeGallerySlide);
  });
  showGallerySlide(0);
}

let certDragStart = null;
certPanel.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  certDragStart = event.clientX;
  certPanel.classList.add('is-dragging');
});
window.addEventListener('pointermove', (event) => {
  if (certDragStart === null) return;
  const distance = event.clientX - certDragStart;
  if (Math.abs(distance) > 8) {
    certPanel.querySelector('.certification-track').style.transition = 'none';
    certPanel.querySelector('.certification-track').style.transform = `translate3d(${distance * 0.16}px, 0, 0)`;
  }
});
window.addEventListener('pointerup', (event) => {
  if (certDragStart === null) return;
  const distance = event.clientX - certDragStart;
  const wasDrag = Math.abs(distance) > 45;
  const track = certPanel.querySelector('.certification-track');
  certPanel.classList.remove('is-dragging');
  track.style.transition = '';
  track.style.transform = '';
  certDragStart = null;
  if (wasDrag) {
    suppressCertClickUntil = Date.now() + 350;
    showCertificate(activeCert + (distance < 0 ? 1 : -1));
  }
});
window.addEventListener('pointercancel', () => {
  certDragStart = null;
  certPanel.classList.remove('is-dragging');
  const track = certPanel.querySelector('.certification-track');
  track.style.transition = '';
  track.style.transform = '';
});

const art = document.querySelector('.hero-art');
if (window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  window.addEventListener('pointermove', (event) => {
    const x = (event.clientX / window.innerWidth - 0.5) * 5;
    const y = (event.clientY / window.innerHeight - 0.5) * -5;
    art.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }, { passive: true });
}

const nameToDecode = document.querySelector('.built em');
if (nameToDecode && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const name = 'VEDANT JOSHI';
  const symbols = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&';
  let frame = 0;
  const decodeTimer = window.setInterval(() => {
    const locked = Math.floor(frame / 3);
    nameToDecode.textContent = name.split('').map((letter, index) => {
      if (letter === ' ') return ' ';
      if (index < locked) return letter;
      return symbols[Math.floor(Math.random() * symbols.length)];
    }).join('');
    frame += 1;
    if (locked >= name.length) {
      nameToDecode.textContent = name;
      window.clearInterval(decodeTimer);
    }
  }, 38);
}
