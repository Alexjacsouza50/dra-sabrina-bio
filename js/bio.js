const reelList = document.querySelector('#reels');
const videoNavigation = document.querySelector('.video-nav');
const videos = reelList.querySelectorAll('video');

videoNavigation.hidden = false;
videoNavigation.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-scroll]');
  if (!button) return;

  reelList.scrollBy({
    left: Number(button.dataset.scroll) * reelList.clientWidth * 0.8,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
});

videos.forEach((video) => {
  video.addEventListener('play', () => {
    videos.forEach((otherVideo) => {
      if (otherVideo !== video) otherVideo.pause();
    });
  });
});
