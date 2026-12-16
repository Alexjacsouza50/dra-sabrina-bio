const reelList = document.querySelector('#reels');
const videoNavigation = document.querySelector('.video-nav');
const motionButton = videoNavigation.querySelector('.video-motion');
const videos = [...reelList.querySelectorAll('video')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const visibleVideos = new Set();
let previewsPaused = reducedMotion.matches || navigator.connection?.saveData === true;
function loadPoster(video) {
  if (video.dataset.poster) {
    video.poster = video.dataset.poster;
    delete video.dataset.poster;
  }
}
if ('IntersectionObserver' in window) {
  const posters = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      loadPoster(entry.target);
      posters.unobserve(entry.target);
    }
  }, {rootMargin: '500px'});
  videos.forEach(video => posters.observe(video));
} else videos.forEach(loadPoster);

function updatePreviews() {
  const shouldPlay = !previewsPaused && !document.hidden && !document.querySelector('dialog[open]');

  videos.forEach((video) => {
    if (shouldPlay && visibleVideos.has(video)) {
      video.muted = true;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  });
}

function setPreviewsPaused(paused) {
  previewsPaused = paused;
  motionButton.textContent = paused ? 'Reproduzir prévias' : 'Pausar prévias';
  motionButton.setAttribute('aria-pressed', String(paused));
  updatePreviews();
}

videoNavigation.hidden = false;
videoNavigation.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-scroll]');
  if (!button) return;

  const reel = reelList.firstElementChild;
  const gap = parseFloat(getComputedStyle(reelList).columnGap);
  reelList.scrollBy({
    left: Number(button.dataset.scroll) * (reel.offsetWidth + gap),
    behavior: reducedMotion.matches ? 'instant' : 'smooth',
  });
});

if ('IntersectionObserver' in window) {
  const visibilityObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, intersectionRatio }) => {
      if (intersectionRatio >= 0.65) {
        visibleVideos.add(target);
      } else {
        visibleVideos.delete(target);
      }
    });
    updatePreviews();
  }, { threshold: 0.65 });

  videos.forEach((video) => visibilityObserver.observe(video));
  motionButton.addEventListener('click', () => setPreviewsPaused(!previewsPaused));
  reducedMotion.addEventListener('change', (event) => setPreviewsPaused(event.matches));
  document.addEventListener('visibilitychange', updatePreviews);
  setPreviewsPaused(previewsPaused);
} else {
  motionButton.hidden = true;
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;

      revealObserver.unobserve(target);
      if (!reducedMotion.matches) {
        target.animate([
          { opacity: .45, transform: 'translateY(24px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 780, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      }
    });
  }, { threshold: .12 });

  document.querySelectorAll('.about-photo, .about-copy, .section-head, .reels')
    .forEach((element) => revealObserver.observe(element));
}

const mapFrame = document.querySelector('#contato iframe[data-src]');
if (mapFrame) {
  const loadMap = () => {
    mapFrame.src = mapFrame.dataset.src;
    mapFrame.removeAttribute('data-src');
  };
  if ('IntersectionObserver' in window) {
    const mapObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        mapObserver.disconnect();
        loadMap();
      }
    }, {rootMargin: '650px'});
    mapObserver.observe(mapFrame);
  } else loadMap();
}
