const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

menuButton?.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menuButton.setAttribute('aria-label', expanded ? 'Abrir menu' : 'Fechar menu');
  nav?.classList.toggle('is-open', !expanded);
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Abrir menu');
  });
});

document.querySelector('#ano').textContent = new Date().getFullYear();

const contactForm = document.querySelector('#contact-form');

if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const fields = Array.from(contactForm.querySelectorAll('[required]'));
    fields.forEach((field) => { field.value = field.value.trim(); });
    if (!contactForm.reportValidity()) return;

    const data = new FormData(contactForm);
    const message = [
      'Olá, ASTRAC!',
      '',
      `Nome: ${data.get('nome')}`,
      `E-mail: ${data.get('email')}`,
      '',
      data.get('mensagem'),
    ].join('\n');
    const whatsapp = new URL(contactForm.action);
    whatsapp.searchParams.set('text', message);
    window.location.assign(whatsapp.href);
  });
  contactForm.hidden = false;
}

const revealItems = document.querySelectorAll('.reveal');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !reduceMotion) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -36px 0px' });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const fieldVideo = document.querySelector('.field-video');
const fieldVideoToggle = document.querySelector('.field-video-toggle');

if (fieldVideo && fieldVideoToggle) {
  let playInView = !reduceMotion;
  const playVideo = () => fieldVideo.play().catch(() => {});
  const updateVideoLabel = () => {
    fieldVideoToggle.textContent = fieldVideo.paused ? 'Reproduzir vídeo do banner' : 'Pausar vídeo do banner';
  };

  fieldVideoToggle.addEventListener('click', () => {
    playInView = fieldVideo.paused;
    if (playInView) playVideo();
    else fieldVideo.pause();
  });
  fieldVideo.addEventListener('play', updateVideoLabel);
  fieldVideo.addEventListener('pause', updateVideoLabel);
  fieldVideoToggle.hidden = false;

  if ('IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && playInView) playVideo();
      else fieldVideo.pause();
    }, { threshold: .15 });
    videoObserver.observe(fieldVideo.closest('.field-note'));
  }
}

const videoPreview = document.querySelector('.video-preview');

// YouTube needs an HTTP referrer. The direct link also works in a file preview.
if (videoPreview && /^https?:$/.test(window.location.protocol)) {
  videoPreview.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    const embedURL = new URL(`https://www.youtube-nocookie.com/embed/${videoPreview.dataset.videoId}`);
    embedURL.search = new URLSearchParams({ autoplay: '1', rel: '0', origin: window.location.origin });

    const player = document.createElement('iframe');
    player.src = embedURL.href;
    player.title = 'Vídeo do canal oficial da Associação ASTRAC';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; web-share';
    player.allowFullscreen = true;
    videoPreview.replaceWith(player);
    player.focus();
  });
}

const galleryLightbox = document.querySelector('#gallery-lightbox');
const galleryTriggers = Array.from(document.querySelectorAll('.gallery-trigger'));

if (galleryLightbox && galleryTriggers.length) {
  const galleryImage = galleryLightbox.querySelector('.gallery-lightbox-image');
  const galleryCaption = galleryLightbox.querySelector('.gallery-lightbox-caption');
  const galleryCount = galleryLightbox.querySelector('.gallery-lightbox-count');
  const galleryClose = galleryLightbox.querySelector('.gallery-lightbox-close');
  const galleryPrevious = galleryLightbox.querySelector('.gallery-lightbox-prev');
  const galleryNext = galleryLightbox.querySelector('.gallery-lightbox-next');
  let galleryIndex = 0;
  let galleryPreviousFocus = null;

  const updateGallery = () => {
    const image = galleryTriggers[galleryIndex].querySelector('img');
    galleryImage.src = image.src;
    galleryImage.alt = image.alt;
    galleryCaption.textContent = image.alt;
    galleryCount.textContent = `${galleryIndex + 1} / ${galleryTriggers.length}`;
  };

  const openGallery = (index) => {
    galleryIndex = (index + galleryTriggers.length) % galleryTriggers.length;
    galleryPreviousFocus = document.activeElement;
    updateGallery();
    galleryLightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    galleryClose.focus();
  };

  const closeGallery = () => {
    galleryLightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    galleryPreviousFocus?.focus();
  };

  galleryTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openGallery(Number(trigger.dataset.galleryIndex)));
  });
  galleryClose.addEventListener('click', closeGallery);
  galleryPrevious.addEventListener('click', () => {
    galleryIndex = (galleryIndex - 1 + galleryTriggers.length) % galleryTriggers.length;
    updateGallery();
  });
  galleryNext.addEventListener('click', () => {
    galleryIndex = (galleryIndex + 1) % galleryTriggers.length;
    updateGallery();
  });
  galleryLightbox.addEventListener('click', (event) => {
    if (event.target === galleryLightbox) closeGallery();
  });
  document.addEventListener('keydown', (event) => {
    if (galleryLightbox.hidden) return;
    if (event.key === 'Escape') closeGallery();
    if (event.key === 'ArrowLeft') galleryPrevious.click();
    if (event.key === 'ArrowRight') galleryNext.click();
  });
}

