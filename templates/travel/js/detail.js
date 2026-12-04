
(function () {
  'use strict';

  
  var MIN_PEOPLE = 1;
  var MAX_PEOPLE = 10;   // 상품 정원에 맞춰 바꾼다
  var peopleEl = document.querySelector('[data-people]');
  var totalEl = document.querySelector('[data-total]');
  var stepBtns = Array.prototype.slice.call(document.querySelectorAll('.stepper-btn'));

  if (peopleEl && totalEl) {
    var people = MIN_PEOPLE;
    var unitPrice = Number(totalEl.dataset.unitPrice) || 0;

    var render = function () {
      peopleEl.textContent = String(people);
      totalEl.textContent = (unitPrice * people).toLocaleString('ko-KR') + '원';
      stepBtns.forEach(function (btn) {
        var step = Number(btn.dataset.step);
        btn.disabled = (step < 0 && people <= MIN_PEOPLE) || (step > 0 && people >= MAX_PEOPLE);
      });
    };

    stepBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        people = Math.min(MAX_PEOPLE, Math.max(MIN_PEOPLE, people + Number(btn.dataset.step)));
        render();
      });
    });
    render();
  }

  
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.detail-nav a[href^="#"]'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);

  if (navLinks.length && sections.length) {
    var setCurrent = function () {
      var line = document.querySelector('.header').offsetHeight + 90;
      var currentId = null;
      sections.forEach(function (sec) {
        if (sec.getBoundingClientRect().top - line <= 0) currentId = sec.id;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        currentId = sections[sections.length - 1].id;
      }
      navLinks.forEach(function (a) {
        if (currentId && a.getAttribute('href') === '#' + currentId) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { setCurrent(); ticking = false; });
    }, { passive: true });
    setCurrent();
  }

  
  var galleryList = document.querySelector('.gallery-list');
  var galleryCurrent = document.querySelector('[data-gallery-current]');
  if (galleryList && galleryCurrent) {
    galleryList.addEventListener('scroll', function () {
      var item = galleryList.firstElementChild;
      if (!item) return;
      var step = item.getBoundingClientRect().width + parseFloat(getComputedStyle(galleryList).columnGap || 0);
      galleryCurrent.textContent = String(Math.round(galleryList.scrollLeft / step) + 1);
    }, { passive: true });
  }

  
  var bar = document.querySelector('.booking-bar');
  var booking = document.getElementById('booking');
  if (bar && booking && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var visible = entries[0].isIntersecting;
      bar.classList.toggle('is-hidden', visible);
      bar.querySelectorAll('a').forEach(function (a) { a.tabIndex = visible ? -1 : 0; });
      bar.setAttribute('aria-hidden', String(visible));
    }).observe(booking);
  }
})();
