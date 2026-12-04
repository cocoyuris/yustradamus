
(function () {
  'use strict';

  var track = document.getElementById('pressTrack');
  if (!track) return;

  var bar = document.getElementById('pressBar');
  var prevButton = document.querySelector('[data-press-prev]');
  var nextButton = document.querySelector('[data-press-next]');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function stepSize() {
    var firstCard = track.querySelector('li');
    if (!firstCard) return track.clientWidth;
    var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return firstCard.getBoundingClientRect().width + gap;
  }

  function move(direction) {
    track.scrollBy({ left: direction * stepSize(), behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  function update() {
    var maxScroll = track.scrollWidth - track.clientWidth;
    var visibleRatio = track.clientWidth / track.scrollWidth;
    if (bar) {
      bar.style.width = (visibleRatio * 100) + '%';
      bar.style.left = (maxScroll > 0 ? (track.scrollLeft / maxScroll) * (1 - visibleRatio) * 100 : 0) + '%';
    }
    if (prevButton) prevButton.disabled = track.scrollLeft <= 2;
    if (nextButton) nextButton.disabled = track.scrollLeft >= maxScroll - 2;
  }

  if (prevButton) prevButton.addEventListener('click', function () { move(-1); });
  if (nextButton) nextButton.addEventListener('click', function () { move(1); });
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
