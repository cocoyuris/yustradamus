

(function () {
  'use strict';

  
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canObserve = 'IntersectionObserver' in window;

  
  var lastInput = 'mouse';
  document.addEventListener('pointerdown', function (event) { lastInput = event.pointerType === 'touch' ? 'touch' : 'mouse'; }, true);
  document.addEventListener('keydown', function () { lastInput = 'key'; }, true);

  
  var header = document.getElementById('header');
  var quickTop = document.getElementById('quickTop');

  function updateHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
    if (quickTop) quickTop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  
  document.addEventListener('click', function (event) {
    if (event.target.closest('[data-placeholder-link]')) event.preventDefault();
  });

  
  var nav = document.getElementById('nav');
  var navToggle = document.querySelector('.nav-toggle');
  var navItems = Array.prototype.slice.call(nav.querySelectorAll('.nav-item'));
  var mobileNavQuery = window.matchMedia('(max-width: 1240px)');
  var megaCloseTimer = null;
  var isMegaDismissed = false;   

  function isMobileNav() { return mobileNavQuery.matches; }
  function isNavOpen() { return navToggle.getAttribute('aria-expanded') === 'true'; }
  function isMegaOpen() { return header.classList.contains('is-mega'); }

  
  function setSubOpen(item, isOpen) {
    var button = item.querySelector('.nav-sub-toggle');
    var label = item.querySelector('.nav-link').textContent;
    item.classList.toggle('is-expanded', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
    button.setAttribute('aria-label', label + (isOpen ? ' 하위 메뉴 닫기' : ' 하위 메뉴 열기'));
  }

  function setNavOpen(isOpen) {
    nav.classList.toggle('is-open', isOpen);
    header.classList.toggle('is-open', isOpen);   
    document.documentElement.classList.toggle('is-menu-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
    if (!isOpen) navItems.forEach(function (item) { setSubOpen(item, false); });
  }

  navToggle.addEventListener('click', function () { setNavOpen(!isNavOpen()); });

  
  navItems.forEach(function (item) {
    item.querySelector('.nav-sub-toggle').addEventListener('click', function () {
      var willOpen = !item.classList.contains('is-expanded');
      navItems.forEach(function (other) { setSubOpen(other, other === item && willOpen); });
    });
  });

  
  header.addEventListener('keydown', function (event) {
    if (event.key !== 'Tab' || !isNavOpen()) return;
    var focusable = Array.prototype.filter.call(header.querySelectorAll('a[href], button'), function (element) {
      return element.offsetParent !== null;
    });
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  
  function setMegaOpen(isOpen) {
    clearTimeout(megaCloseTimer);
    if (isOpen && isMobileNav()) return;
    header.classList.toggle('is-mega', isOpen);
    
    navItems.forEach(function (item) { item.querySelector('.nav-link').setAttribute('aria-expanded', String(isOpen)); });
  }

  function syncNavMode() {
    setNavOpen(false);
    setMegaOpen(false);
    navItems.forEach(function (item) {
      var link = item.querySelector('.nav-link');
      if (isMobileNav()) { link.removeAttribute('aria-expanded'); link.removeAttribute('aria-controls'); }
      else { link.setAttribute('aria-expanded', 'false'); link.setAttribute('aria-controls', item.querySelector('.nav-sub').id); }
    });
  }
  syncNavMode();
  if (mobileNavQuery.addEventListener) mobileNavQuery.addEventListener('change', syncNavMode);
  else mobileNavQuery.addListener(syncNavMode);

  
  nav.querySelector('.nav-list').addEventListener('mouseenter', function () {
    if (lastInput === 'touch') return;   
    isMegaDismissed = false;
    setMegaOpen(true);
  });
  header.addEventListener('mouseenter', function () { clearTimeout(megaCloseTimer); });
  header.addEventListener('mouseleave', function () {
    clearTimeout(megaCloseTimer);
    megaCloseTimer = setTimeout(function () {
      if (!nav.contains(document.activeElement) || lastInput !== 'key') setMegaOpen(false);
    }, 160);
  });

  
  nav.addEventListener('focusin', function () {
    if (lastInput === 'key' && !isMegaDismissed) setMegaOpen(true);
  });
  nav.addEventListener('focusout', function (event) {
    if (nav.contains(event.relatedTarget)) return;
    isMegaDismissed = false;
    if (!isMobileNav()) setMegaOpen(false);
  });
  nav.addEventListener('keydown', function (event) {
    if (event.key !== 'ArrowDown' || isMobileNav() || !event.target.classList.contains('nav-link')) return;
    event.preventDefault();
    isMegaDismissed = false;
    setMegaOpen(true);
    event.target.parentElement.querySelector('.nav-sub a').focus();
  });

  
  nav.addEventListener('click', function (event) {
    var link = event.target.closest('a');
    if (!link) return;
    if (!isMobileNav() && lastInput === 'touch' && link.classList.contains('nav-link') && !isMegaOpen()) {
      event.preventDefault();
      setMegaOpen(true);
      return;
    }
    setNavOpen(false);
    setMegaOpen(false);
    isMegaDismissed = true;   
  });

  
  document.addEventListener('pointerdown', function (event) {
    if (isMegaOpen() && !header.contains(event.target)) setMegaOpen(false);
  });

  
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (isNavOpen()) {
      setNavOpen(false);
      navToggle.focus();
    } else if (isMegaOpen()) {
      var activeItem = document.activeElement && document.activeElement.closest ? document.activeElement.closest('.nav-item') : null;
      isMegaDismissed = true;
      setMegaOpen(false);
      if (activeItem) activeItem.querySelector('.nav-link').focus();
    }
  });

  
  var hero = document.querySelector('.hero');
  var heroSlides = hero ? Array.prototype.slice.call(hero.querySelectorAll('.hero-slide')) : [];
  var heroControls = document.getElementById('heroControls');

  if (heroSlides.length > 1 && heroControls && !prefersReducedMotion) {
    var heroPause = document.getElementById('heroPause');
    var heroDots = document.getElementById('heroDots');
    var heroCount = document.getElementById('heroCount');
    var heroInterval = Number(hero.getAttribute('data-interval')) || 7000;
    var heroFade = parseFloat(getComputedStyle(hero).getPropertyValue('--hero-fade')) * 1000 || 2000;
    var heroIndex = 0;
    var heroTimer = null;
    var isHeroPaused = false;

    hero.style.setProperty('--hero-interval', heroInterval + 'ms');   
    heroCount.innerHTML = '<b>1</b> / ' + heroSlides.length;
    var heroCurrent = heroCount.querySelector('b');

    
    var dots = heroSlides.map(function (slide, index) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero-dot';
      dot.setAttribute('aria-label', heroSlides.length + '장 중 ' + (index + 1) + '번째 사진 보기');
      dot.setAttribute('aria-current', String(index === 0));
      dot.addEventListener('click', function () { showHeroSlide(index); restartHeroTimer(); });
      heroDots.appendChild(dot);
      return dot;
    });

    function showHeroSlide(nextIndex) {
      if (nextIndex === heroIndex) return;
      var leaving = heroSlides[heroIndex];
      var entering = heroSlides[nextIndex];
      
      leaving.classList.remove('is-active');
      leaving.classList.add('is-leaving');
      clearTimeout(leaving.leaveTimer);
      leaving.leaveTimer = setTimeout(function () { leaving.classList.remove('is-leaving'); }, heroFade);
      clearTimeout(entering.leaveTimer);
      entering.classList.remove('is-leaving');
      entering.classList.add('is-active');
      dots[heroIndex].setAttribute('aria-current', 'false');
      dots[nextIndex].setAttribute('aria-current', 'true');
      heroCurrent.textContent = String(nextIndex + 1);
      heroIndex = nextIndex;
    }

    function restartHeroTimer() {
      clearTimeout(heroTimer);
      if (isHeroPaused || document.hidden) return;
      heroTimer = setTimeout(function () {
        showHeroSlide((heroIndex + 1) % heroSlides.length);
        restartHeroTimer();
      }, heroInterval);
    }

    heroPause.addEventListener('click', function () {
      isHeroPaused = !isHeroPaused;
      hero.classList.toggle('is-paused', isHeroPaused);
      heroPause.setAttribute('aria-label', isHeroPaused ? '배경 사진 자동 넘김 다시 재생' : '배경 사진 자동 넘김 멈추기');
      restartHeroTimer();
    });

    document.addEventListener('visibilitychange', restartHeroTimer);

    heroControls.hidden = false;
    restartHeroTimer();
  }

  
  var revealItems = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !canObserve) {
    revealItems.forEach(function (item) { item.classList.add('is-in'); });
  } else {
    revealItems.forEach(function (item) {
      var siblings = Array.prototype.filter.call(item.parentElement.children, function (child) {
        return child.classList.contains('reveal');
      });
      var order = siblings.indexOf(item);
      if (order > 0) item.style.setProperty('--delay', Math.min(order, 5) * 0.1 + 's');
    });

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealItems.forEach(function (item) { revealObserver.observe(item); });
  }

  
  var parallaxItems = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var parallaxQuery = window.matchMedia('(min-width: 1025px)');
  var isParallaxQueued = false;

  function updateParallax() {
    isParallaxQueued = false;
    var viewportCenter = window.innerHeight / 2;
    parallaxItems.forEach(function (item) {
      if (!parallaxQuery.matches) { item.style.removeProperty('--parallax-y'); return; }
      
      var box = item.parentElement.getBoundingClientRect();
      if (box.bottom < -200 || box.top > window.innerHeight + 200) return;
      var shift = (box.top + box.height / 2 - viewportCenter) * Number(item.getAttribute('data-parallax'));
      var limit = Number(item.getAttribute('data-parallax-max')) || 80;
      shift = Math.max(-limit, Math.min(limit, shift));
      item.style.setProperty('--parallax-y', shift.toFixed(1) + 'px');
    });
  }

  function queueParallax() {
    if (isParallaxQueued) return;
    isParallaxQueued = true;
    requestAnimationFrame(updateParallax);
  }

  if (parallaxItems.length && !prefersReducedMotion) {
    window.addEventListener('scroll', queueParallax, { passive: true });
    window.addEventListener('resize', queueParallax);
    updateParallax();
  }

  
  var COUNT_DURATION = 1800;   
  var counters = document.querySelectorAll('[data-count]');

  function formatNumber(value) {
    return value.toLocaleString('ko-KR');
  }

  function runCounter(counter) {
    var target = Number(counter.getAttribute('data-count'));
    var startTime = null;

    function step(now) {
      if (startTime === null) startTime = now;
      var progress = Math.min((now - startTime) / COUNT_DURATION, 1);
      var eased = 1 - Math.pow(1 - progress, 3);   
      counter.textContent = formatNumber(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (!prefersReducedMotion && canObserve) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach(function (counter) {
      
      counter.style.display = 'inline-block';
      counter.style.minWidth = counter.offsetWidth + 'px';
      counter.textContent = '0';
      countObserver.observe(counter);
    });
  }

  

  
  var quickBar = document.getElementById('quickBar');
  var contactSection = document.getElementById('contact');

  if (quickBar && contactSection && canObserve) {
    new IntersectionObserver(function (entries) {
      quickBar.classList.toggle('is-hidden', entries[0].isIntersecting);
    }, { threshold: 0.08 }).observe(contactSection);
  }

  
  document.addEventListener('click', function (event) {
    var opener = event.target.closest('[data-modal-open]');
    if (opener) {
      var modal = document.getElementById(opener.getAttribute('data-modal-open'));
      if (modal) modal.showModal();
      return;
    }

    var closer = event.target.closest('[data-modal-close]');
    if (closer) {
      closer.closest('dialog').close();
      return;
    }

    
    if (event.target.tagName === 'DIALOG') event.target.close();
  });

  
  var chatLog = document.getElementById('chatLog');
  var chatBody = document.getElementById('chatBody');

  function addChatMessage(text, type) {
    var message = document.createElement('p');
    message.className = 'chat-msg ' + type;
    message.textContent = text;
    chatLog.appendChild(message);
    return message;
  }

  if (chatLog && chatBody) {
    chatBody.addEventListener('click', function (event) {
      var question = event.target.closest('.chat-question');
      if (!question) return;
      var asked = addChatMessage(question.textContent, 'is-user');
      addChatMessage(question.getAttribute('data-answer'), 'is-bot');
      
      chatBody.scrollTo({ top: asked.offsetTop - chatBody.offsetTop - 12, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  
  var form = document.getElementById('consultForm');
  var formNote = document.getElementById('formNote');
  var doneModal = document.getElementById('doneModal');

  var requiredMessages = {
    name: '이름을 입력해 주세요.',
    phone: '연락처를 입력해 주세요.',
    message: '상담 내용을 입력해 주세요.',
    agree: '개인정보 수집 · 이용에 동의해 주세요.'
  };

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var names = Object.keys(requiredMessages);
    for (var i = 0; i < names.length; i++) {
      var input = form.elements[names[i]];
      var isEmpty = input.type === 'checkbox' ? !input.checked : input.value.trim() === '';
      if (isEmpty) {
        formNote.textContent = requiredMessages[names[i]];
        formNote.hidden = false;
        input.focus();
        return;
      }
    }

    formNote.hidden = true;
    form.reset();
    doneModal.showModal();
  });
})();
