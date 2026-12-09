/* Simple, theme-wide Publii gallery lightbox. */
(() => {
  'use strict';

  let overlay;
  let enlargedImage;
  let previousFocus;

  function closeLightbox() {
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gallery-lightbox-open');
    if (enlargedImage) enlargedImage.removeAttribute('src');
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
  }

  function ensureLightbox() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'gallery-lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Enlarged gallery image');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.tabIndex = -1;

    enlargedImage = document.createElement('img');
    enlargedImage.className = 'gallery-lightbox__image';
    enlargedImage.alt = '';
    enlargedImage.addEventListener('click', closeLightbox);
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) closeLightbox();
    });
    overlay.appendChild(enlargedImage);
    document.body.appendChild(overlay);
  }

  document.addEventListener('click', (event) => {
    const image = event.target.closest('.gallery-wrapper .gallery img, .gallery .gallery__item img');
    if (!image) return;

    event.preventDefault();
    ensureLightbox();
    previousFocus = image;

    const link = image.closest('a');
    const linkedImage = link && link.href && /\.(avif|gif|jpe?g|png|webp|bmp|svg)(?:[?#].*)?$/i.test(link.href);
    enlargedImage.src = linkedImage ? link.href : (image.currentSrc || image.src);
    enlargedImage.alt = image.alt || '';

    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gallery-lightbox-open');
    overlay.focus();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && overlay && overlay.classList.contains('is-open')) {
      closeLightbox();
    }
  });
})();
