/* ============================================================
   BakaFlix — Main Script
   ============================================================ */


/* ── VIDEO MODAL ── */

function openModal(videoSrc) {
  const modal = document.getElementById('modal');
  const video = document.getElementById('modal-video');
  video.src = videoSrc;
  video.play();
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const modal = document.getElementById('modal');
  const video = document.getElementById('modal-video');
  video.pause();
  video.src = '';
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

function closeModalOnBg(e) {
  if (e.target === document.getElementById('modal')) closeModal();
}

// Close modal on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});


/* ── DRAG-TO-SCROLL (mouse) ── */

let isDragging = false;
let dragStartX  = 0;
let dragScrollLeft = 0;

function startDrag(e, el) {
  isDragging     = true;
  dragStartX     = e.pageX - el.offsetLeft;
  dragScrollLeft = el.scrollLeft;
  el.style.cursor = 'grabbing';
}

function onDrag(e, el) {
  if (!isDragging) return;
  e.preventDefault();
  const x = e.pageX - el.offsetLeft;
  el.scrollLeft = dragScrollLeft - (x - dragStartX) * 1.4;
}

function endDrag(el) {
  isDragging      = false;
  el.style.cursor = 'grab';
}


/* ── CAROUSEL DOTS ── */

function setupDots(trackId, dotsId) {
  const track  = document.getElementById(trackId);
  const dotsEl = document.getElementById(dotsId);
  const items  = track.querySelectorAll('.carousel-item');

  if (!items.length) return;

  // Build dot elements
  items.forEach((_, i) => {
    const dot       = document.createElement('div');
    dot.className   = 'dot' + (i === 0 ? ' active' : '');
    dot.onclick     = () => {
      items[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    };
    dotsEl.appendChild(dot);
  });

  // Sync active dot on scroll
  track.addEventListener('scroll', () => {
    const dots  = dotsEl.querySelectorAll('.dot');
    const idx   = Math.round(track.scrollLeft / (items[0].offsetWidth + 12));
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  });
}

// Initialise all three carousels
setupDots('hugs-track',     'hugs-dots');
setupDots('sunkissed-track','sunkissed-dots');
setupDots('apsara-track',   'apsara-dots');


/* ── TOUCH SWIPE for carousels ── */

document.querySelectorAll('.carousel-track').forEach(track => {
  let touchStartX = 0;

  track.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchmove', e => {
    const diff    = touchStartX - e.touches[0].clientX;
    track.scrollLeft += diff * 0.5;
  }, { passive: true });
});
