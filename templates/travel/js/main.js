
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  
  var nav = document.getElementById('nav');
  var toggle = document.querySelector('.nav-toggle');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    document.documentElement.classList.toggle('nav-open', open);
  }

  if (nav && toggle) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 1025px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  
  var setsWrap = document.querySelector('.hero-sets');
  if (setsWrap) {
    var sets = Array.prototype.slice.call(setsWrap.querySelectorAll('.hero-set'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dots button'));
    var pauseBtn = document.querySelector('.hero-pause');
    var interval = Number(setsWrap.dataset.interval) || 7000;
    var current = 0;
    var timer = null;
    var userPaused = reduceMotion;   // 움직임 줄이기 설정이면 처음부터 멈춰 둔다
    var hoverPaused = false;

    function show(index) {
      current = (index + sets.length) % sets.length;
      sets.forEach(function (set, i) {
        var active = i === current;
        set.classList.toggle('is-active', active);
        set.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach(function (dot, i) {
        if (i === current) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }

    function stop() { clearInterval(timer); timer = null; }
    function start() {
      stop();
      if (userPaused || hoverPaused || sets.length < 2) return;
      timer = setInterval(function () { show(current + 1); }, interval);
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { show(i); start(); });
    });

    if (pauseBtn) {
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', userPaused ? '사진 넘김 다시 시작' : '사진 넘김 멈추기');
      pauseBtn.addEventListener('click', function () {
        userPaused = !userPaused;
        pauseBtn.setAttribute('aria-pressed', String(userPaused));
        pauseBtn.setAttribute('aria-label', userPaused ? '사진 넘김 다시 시작' : '사진 넘김 멈추기');
        start();
      });
    }
    var sets_ = document.querySelector('.hero-sets');
    sets_.addEventListener('mouseenter', function () { hoverPaused = true; stop(); });
    sets_.addEventListener('mouseleave', function () { hoverPaused = false; start(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });

    show(0);
    start();
  }

  
  var tablist = document.querySelector('.tabs[role="tablist"]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));

    function selectTab(tab, moveFocus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
      if (moveFocus) tab.focus();
      var shown = document.getElementById(tab.getAttribute('aria-controls'));
      if (shown) shown.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next, true); }
      });
    });
  }

  
  document.addEventListener('click', function (e) {
    var like = e.target.closest('.like');
    if (!like) return;
    like.setAttribute('aria-pressed', String(like.getAttribute('aria-pressed') !== 'true'));
  });

  
  var reveals = document.querySelectorAll('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  
  var toTop = document.querySelector('.to-top');
  if (toTop) {
    var onScroll = function () { toTop.classList.toggle('is-shown', window.scrollY > window.innerHeight * .8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
