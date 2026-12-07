
(function () {
  'use strict';

  var $ = function (selector, context) {
    return Array.from((context || document).querySelectorAll(selector));
  };

  // MOBILE MENU
  var burger = $('.burger')[0];
  var links = $('.links')[0];

  if (burger && links) {
    burger.setAttribute('aria-expanded', 'false');

    burger.addEventListener('click', function () {
      var isOpen = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(isOpen));
    });

    $('.links a', links).forEach(function (link) {
      link.addEventListener('click', function () {
        links.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // SERVICES TABS
  var buttons = $('.svc-list button');
  var items = $('.svc-item');

  if (buttons.length && items.length) {
    buttons.forEach(function (button) {
      function activateService() {
        var index = Number(button.dataset.i);
        if (!Number.isInteger(index) || !items[index]) return;

        buttons.forEach(function (item) {
          item.classList.remove('on');
          item.setAttribute('aria-selected', 'false');
        });
        items.forEach(function (item) { item.classList.remove('on'); });

        button.classList.add('on');
        button.setAttribute('aria-selected', 'true');
        items[index].classList.add('on');
      }

      button.addEventListener('click', activateService);
      button.addEventListener('mouseenter', activateService);
      button.addEventListener('pointerenter', activateService);
      button.addEventListener('focus', activateService);
    });
  }


  // FLOATING CONTACT PANEL
  var chatWidget = document.getElementById('chat-widget');
  if (chatWidget) {
    var chatPanel = document.getElementById('chat-panel');
    var chatLaunch = $('.chat-launch', chatWidget)[0];
    var chatClose = $('.chat-close', chatWidget)[0];

    function setChatOpen(open) {
      if (!chatPanel || !chatLaunch) return;
      chatPanel.hidden = !open;
      chatPanel.classList.remove('run');
      if (open) { void chatPanel.offsetWidth; chatPanel.classList.add('run'); }
      chatLaunch.setAttribute('aria-expanded', String(open));
      if (open) chatClose && chatClose.focus();
      else chatLaunch.focus();
    }

    if (chatLaunch) chatLaunch.addEventListener('click', function () {
      setChatOpen(chatPanel.hidden);
    });
    if (chatClose) chatClose.addEventListener('click', function () {
      setChatOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && chatPanel && !chatPanel.hidden) setChatOpen(false);
    });
  }

  // FAQ: ONE OPEN AT A TIME
  var faqs = $('.faq details');

  faqs.forEach(function (faq) {
    faq.addEventListener('toggle', function () {
      if (faq.open) {
        faqs.forEach(function (other) {
          if (other !== faq) other.open = false;
        });
      }
    });
  });

  // SCROLL REVEAL
  var revealElements = $(
    '.card, .t, .big, .sec-head, .about-grid, .grid4 > div'
  );

  var reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (!reduceMotion && 'IntersectionObserver' in window) {
    revealElements.forEach(function (element) {
      element.classList.add('rv');
    });

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    $('.rv').forEach(function (element) {
      revealObserver.observe(element);
    });
  }

  // ANIMATED COUNTERS
  var counters = $('.num');

  if (!reduceMotion && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;

          counterObserver.unobserve(entry.target);

          var element = entry.target;
          var target = Number(element.dataset.to);
          var padding = Number(element.dataset.pad) || 0;
          var suffix = element.dataset.suf || '';

          if (!Number.isFinite(target)) return;

          var startTime = performance.now();
          var duration = 1400;

          function animate(time) {
            var progress = Math.min(
              (time - startTime) / duration,
              1
            );

            var value = Math.round(
              target * (1 - Math.pow(1 - progress, 3))
            );

            element.textContent =
              String(value).padStart(padding, '0') + suffix;

            if (progress < 1) {
              requestAnimationFrame(animate);
            }
          }

          requestAnimationFrame(animate);
        });
      },
      { threshold: 0.6 }
    );

    counters.forEach(function (counter) {
      counterObserver.observe(counter);
    });
  }

  // HERO PARALLAX
  var wordmark = document.getElementById('wordmark');

  if (
    wordmark &&
    !reduceMotion &&
    'requestAnimationFrame' in window
  ) {
    var ticking = false;

    window.addEventListener(
      'scroll',
      function () {
        if (ticking) return;

        ticking = true;

        requestAnimationFrame(function () {
          var scrollPosition = window.scrollY;

          if (scrollPosition < window.innerHeight) {
            wordmark.style.transform =
              'translateY(' + scrollPosition * 0.12 + 'px)';
          }

          ticking = false;
        });
      },
      { passive: true }
    );
  }
})();
