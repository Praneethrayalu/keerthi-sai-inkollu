/* Keerthi Sai Inkollu — portfolio interactions
   Vanilla JS, no dependencies. Everything degrades without JS. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var body = document.body;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var prefersReduced = reduceQuery.matches;

  var supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- hero entrance ---------- */
  var hero = document.querySelector('.hero');
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        hero.classList.add('is-in');
      });
    });
  }

  /* ---------- header state + scroll progress ---------- */
  var header = document.getElementById('siteHeader');
  var progress = document.getElementById('scrollProgress');
  var docHeight = 0;

  function measure() {
    docHeight = Math.max(
      body.scrollHeight - window.innerHeight,
      1
    );
  }
  measure();

  var lastScroll = -1;
  function onScrollChrome() {
    var y = window.pageYOffset || doc.scrollTop;
    if (y === lastScroll) return;
    lastScroll = y;

    if (header) header.classList.toggle('is-scrolled', y > 24);

    if (progress) {
      var pct = Math.min(Math.max(y / docHeight, 0), 1) * 100;
      progress.style.width = pct.toFixed(2) + '%';
    }
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(
    document.querySelectorAll('[data-reveal]')
  );

  // stagger siblings so grids and lists cascade
  revealEls.forEach(function (el) {
    var parent = el.parentElement;
    if (!parent) return;
    var sibs = Array.prototype.filter.call(parent.children, function (c) {
      return c.hasAttribute && c.hasAttribute('data-reveal');
    });
    var i = sibs.indexOf(el);
    if (i > 0) {
      el.style.setProperty('--d', Math.min(i * 70, 280) + 'ms');
    }
  });

  var pendingReveals = [];

  if ('IntersectionObserver' in window && !prefersReduced) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    revealEls.forEach(function (el) {
      pendingReveals.push(el);
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- active nav link ---------- */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.site-nav a[href^="#"]')
  );
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href').slice(1);
      return { link: link, section: document.getElementById(id) };
    })
    .filter(function (pair) { return pair.section; });

  function setActive(id) {
    navLinks.forEach(function (link) {
      if (link.getAttribute('href') === '#' + id) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var visible = {};
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting
            ? entry.intersectionRatio
            : 0;
        });
        var bestId = null;
        var bestRatio = 0;
        Object.keys(visible).forEach(function (id) {
          if (visible[id] > bestRatio) {
            bestRatio = visible[id];
            bestId = id;
          }
        });
        if (bestId) setActive(bestId);
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: [0, 0.2, 0.5, 1] }
    );
    sections.forEach(function (pair) {
      sectionObserver.observe(pair.section);
    });
  }

  /* ---------- parallax + timeline rail ---------- */
  var parallaxEls = Array.prototype.slice.call(
    document.querySelectorAll('[data-parallax]')
  );
  var timeline = document.querySelector('.timeline');
  var timelineFill = document.getElementById('timelineFill');
  var ticking = false;

  function frame() {
    ticking = false;
    var y = window.pageYOffset || doc.scrollTop;

    if (!prefersReduced) {
      parallaxEls.forEach(function (el) {
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0;
        el.style.setProperty('--py', (y * speed).toFixed(2) + 'px');
      });
    }

    /* safety net: reveal anything that has reached the viewport, including
       elements whose clip-path hides them from IntersectionObserver */
    if (pendingReveals.length) {
      var vh = window.innerHeight;
      pendingReveals = pendingReveals.filter(function (el) {
        var top = el.getBoundingClientRect().top;
        if (top < vh * 0.92) {
          el.classList.add('is-in');
          return false;
        }
        return true;
      });
    }

    if (timeline && timelineFill) {
      var rect = timeline.getBoundingClientRect();
      var anchor = window.innerHeight * 0.62;
      var travelled = anchor - rect.top;
      var ratio = travelled / Math.max(rect.height, 1);
      ratio = Math.min(Math.max(ratio, 0), 1);
      timelineFill.style.height = (ratio * 100).toFixed(2) + '%';
    }
  }

  function requestFrame() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(frame);
    }
  }

  function onScroll() {
    onScrollChrome();
    requestFrame();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    measure();
    requestFrame();
  });

  /* ---------- card spotlight + project tilt (pointer) ---------- */
  if (supportsHover && !prefersReduced) {
    Array.prototype.forEach.call(
      document.querySelectorAll('[data-spotlight]'),
      function (card) {
        var tilts = card.classList.contains('project-card');

        card.addEventListener(
          'pointermove',
          function (event) {
            var rect = card.getBoundingClientRect();
            var x = event.clientX - rect.left;
            var y = event.clientY - rect.top;
            card.style.setProperty('--mx', x + 'px');
            card.style.setProperty('--my', y + 'px');

            if (tilts) {
              var nx = x / rect.width - 0.5;
              var ny = y / rect.height - 0.5;
              card.style.setProperty('--ry', (nx * 2.2).toFixed(2) + 'deg');
              card.style.setProperty('--rx', (-ny * 1.6).toFixed(2) + 'deg');
            }
          },
          { passive: true }
        );

        card.addEventListener('pointerleave', function () {
          card.style.setProperty('--mx', '50%');
          card.style.setProperty('--my', '50%');
          if (tilts) {
            card.style.setProperty('--rx', '0deg');
            card.style.setProperty('--ry', '0deg');
          }
        });
      }
    );
  }

  /* ---------- pointer aura ---------- */
  var aura = document.querySelector('.aura');
  if (aura && supportsHover && !prefersReduced) {
    var auraFrame = null;
    var auraX = 50;
    var auraY = 35;
    var paintAura = function () {
      auraFrame = null;
      document.documentElement.style.setProperty('--ax', auraX.toFixed(2) + '%');
      document.documentElement.style.setProperty('--ay', auraY.toFixed(2) + '%');
    };
    window.addEventListener(
      'pointermove',
      function (event) {
        auraX = (event.clientX / window.innerWidth) * 100;
        auraY = (event.clientY / window.innerHeight) * 100;
        if (!aura.classList.contains('is-live')) aura.classList.add('is-live');
        if (!auraFrame) auraFrame = requestAnimationFrame(paintAura);
      },
      { passive: true }
    );
  }

  /* ---------- magnetic hover ---------- */
  if (supportsHover && !prefersReduced) {
    Array.prototype.forEach.call(
      document.querySelectorAll('[data-magnetic]'),
      function (el) {
        var strength = 6;
        el.addEventListener(
          'pointermove',
          function (event) {
            var rect = el.getBoundingClientRect();
            var dx = (event.clientX - rect.left) / rect.width - 0.5;
            var dy = (event.clientY - rect.top) / rect.height - 0.5;
            el.style.transform =
              'translate(' + (dx * strength).toFixed(2) + 'px,' + (dy * strength * 0.6).toFixed(2) + 'px)';
          },
          { passive: true }
        );
        el.addEventListener('pointerleave', function () {
          el.style.transform = '';
        });
      }
    );
  }

  /* ---------- stat count-up ---------- */
  var counters = Array.prototype.slice.call(
    document.querySelectorAll('[data-count]')
  );

  if (counters.length) {
    if (!('IntersectionObserver' in window) || prefersReduced) {
      counters.forEach(function (el) {
        el.textContent = el.getAttribute('data-count');
      });
    } else {
      var animateCount = function (el) {
        var target = parseInt(el.getAttribute('data-count'), 10);
        if (isNaN(target)) return;
        var duration = 1200;
        var start = null;

        var step = function (now) {
          if (start === null) start = now;
          var progress = Math.min((now - start) / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(target * eased);
          if (progress < 1) requestAnimationFrame(step);
          else el.textContent = target;
        };
        requestAnimationFrame(step);
      };

      counters.forEach(function (el) { el.textContent = '0'; });

      var countObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              countObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach(function (el) { countObserver.observe(el); });
    }
  }

  /* ---------- copy email ---------- */
  var copyBtn = document.getElementById('copyEmail');
  if (copyBtn) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      copyBtn.hidden = true;
    } else {
      copyBtn.addEventListener('click', function () {
        navigator.clipboard
          .writeText(copyBtn.getAttribute('data-email'))
          .then(function () {
            var label = copyBtn.querySelector('.copy-label');
            if (label) label.textContent = 'Copied';
            copyBtn.classList.add('is-copied');
            window.setTimeout(function () {
              if (label) label.textContent = 'Copy email';
              copyBtn.classList.remove('is-copied');
            }, 2200);
          })
          .catch(function () {
            copyBtn.hidden = true;
          });
      });
    }
  }

  /* ---------- initial paint ---------- */
  onScrollChrome();
  frame();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      measure();
      frame();
    });
  }
})();
