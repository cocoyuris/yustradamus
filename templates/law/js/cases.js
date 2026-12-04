
(function () {
  'use strict';

  var slider = document.querySelector('.case-slider');
  var track = document.getElementById('caseTrack');
  if (!slider || !track) return;

  var cards = Array.prototype.slice.call(track.children);
  var cardCount = cards.length;
  var prevButton = document.querySelector('[data-case-prev]');
  var nextButton = document.querySelector('[data-case-next]');
  var toggleButton = document.querySelector('[data-case-toggle]');
  var countBox = document.getElementById('caseCount');
  var countCurrent = countBox ? countBox.querySelector('b') : null;
  var timerBar = document.querySelector('.case-timer');
  var casesSection = document.getElementById('cases');

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var interval = parseInt(slider.getAttribute('data-interval'), 10) || 5000;
  var activeIndex = 0;

  
  var pausedByUser = prefersReducedMotion;
  var pausedByPointer = false;
  var pausedByFocus = false;
  var isOffscreen = false;
  var autoTimer = null;

  if (timerBar) timerBar.style.setProperty('--case-interval', interval + 'ms');

  
  function getSlot(index) {
    var distance = (index - activeIndex + cardCount) % cardCount;
    return distance > Math.floor(cardCount / 2) ? distance - cardCount : distance;
  }

  
  function centerTrack() {
    var cardWidth = cards[0].offsetWidth;
    var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    var leftCount = cardCount - Math.floor(cardCount / 2) - 1;   
    var offset = slider.clientWidth / 2 - (leftCount * (cardWidth + gap) + cardWidth / 2);
    track.style.transform = 'translateX(' + offset + 'px)';
  }

  function applyOrder() {
    cards.forEach(function (card, index) {
      card.style.order = String(getSlot(index) + cardCount);
      var isActive = index === activeIndex;
      card.classList.toggle('is-active', isActive);
      card.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
    if (countCurrent) countCurrent.textContent = String(activeIndex + 1);
  }

  function goTo(newIndex, animate) {
    newIndex = (newIndex + cardCount) % cardCount;
    if (newIndex === activeIndex && animate) return;

    var shouldAnimate = animate && !prefersReducedMotion;
    var before = shouldAnimate ? cards.map(function (card) { return card.getBoundingClientRect().left; }) : null;

    activeIndex = newIndex;
    applyOrder();

    if (shouldAnimate) {
      var step = cards[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);
      cards.forEach(function (card, index) {
        var delta = before[index] - card.getBoundingClientRect().left;
        card.classList.remove('is-moving', 'is-wrapping');
        card.style.transform = '';
        if (Math.abs(delta) > step * 1.5) {
          
          void card.offsetWidth;
          card.classList.add('is-wrapping');
          return;
        }
        if (Math.abs(delta) < 1) return;
        card.style.transform = 'translateX(' + delta + 'px)';
        void card.offsetWidth;   
        card.classList.add('is-moving');
        card.style.transform = '';
      });
    }
    scheduleNext();
  }

  
  function canAutoPlay() {
    return !pausedByUser && !pausedByPointer && !pausedByFocus && !isOffscreen && !document.hidden;
  }

  function restartTimerBar(running) {
    if (!timerBar) return;
    timerBar.classList.remove('is-running');
    if (running) {
      void timerBar.offsetWidth;   
      timerBar.classList.add('is-running');
    }
  }

  function scheduleNext() {
    clearTimeout(autoTimer);
    var playing = canAutoPlay();
    restartTimerBar(playing);
    
    if (countBox) countBox.setAttribute('aria-live', playing ? 'off' : 'polite');
    if (playing) autoTimer = setTimeout(function () { goTo(activeIndex + 1, true); }, interval);
  }

  function updateToggle() {
    if (!toggleButton) return;
    
    toggleButton.classList.toggle('is-paused', pausedByUser);
    toggleButton.setAttribute('aria-label', pausedByUser ? '자동 넘김 재생' : '자동 넘김 멈춤');
  }

  if (toggleButton) {
    toggleButton.addEventListener('click', function () {
      pausedByUser = !pausedByUser;
      updateToggle();
      scheduleNext();
    });
  }

  slider.addEventListener('mouseenter', function () { pausedByPointer = true; scheduleNext(); });
  slider.addEventListener('mouseleave', function () { pausedByPointer = false; scheduleNext(); });
  
  [slider, toggleButton && toggleButton.parentNode].forEach(function (area) {
    if (!area) return;
    area.addEventListener('focusin', function () { pausedByFocus = true; scheduleNext(); });
    area.addEventListener('focusout', function (event) {
      if (area.contains(event.relatedTarget)) return;
      pausedByFocus = false;
      scheduleNext();
    });
  });
  document.addEventListener('visibilitychange', scheduleNext);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      isOffscreen = !entries[0].isIntersecting;
      scheduleNext();
    }, { threshold: 0.2 }).observe(slider);
  }

  
  if (prevButton) prevButton.addEventListener('click', function () { goTo(activeIndex - 1, true); });
  if (nextButton) nextButton.addEventListener('click', function () { goTo(activeIndex + 1, true); });

  track.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowRight') { event.preventDefault(); goTo(activeIndex + 1, true); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(activeIndex - 1, true); }
  });

  
  track.addEventListener('click', function (event) {
    var card = event.target.closest('.case-card');
    if (card && !card.classList.contains('is-active')) goTo(cards.indexOf(card), true);
  });

  
  var touchStartX = 0;
  var touchStartY = 0;
  track.addEventListener('touchstart', function (event) {
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
  }, { passive: true });
  track.addEventListener('touchend', function (event) {
    var deltaX = event.changedTouches[0].clientX - touchStartX;
    var deltaY = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) goTo(activeIndex + (deltaX < 0 ? 1 : -1), true);
  }, { passive: true });

  
  function showCaseById(id, shouldScroll) {
    var index = cards.indexOf(document.getElementById(id));
    if (index < 0) return false;
    goTo(index, false);
    if (shouldScroll) casesSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    return true;
  }
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="#case-"]');
    if (!link) return;
    var hash = link.getAttribute('href');
    if (showCaseById(hash.slice(1), true)) {
      event.preventDefault();
      if (history.pushState) history.pushState(null, '', hash);
    }
  });
  window.addEventListener('hashchange', function () { showCaseById(location.hash.slice(1), true); });
  window.addEventListener('popstate', function () { showCaseById(location.hash.slice(1), true); });

  window.addEventListener('resize', centerTrack);

  
  updateToggle();
  goTo(0, false);
  centerTrack();
  if (location.hash.indexOf('#case-') === 0) {
    showCaseById(location.hash.slice(1), false);
    window.addEventListener('load', function () { casesSection.scrollIntoView(); });
  }
})();
