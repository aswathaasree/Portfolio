(function () {
  'use strict';

  var THEME_STORAGE_KEY = 'portfolio-theme';
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var config = window.PORTFOLIO_CONFIG || { resume: {}, contact: {} };

  /* ========================================================================
     1. Light / Dark Theme Toggle
     ======================================================================== */
  function getCurrentTheme() {
    var attr = document.documentElement.getAttribute('data-theme');
    return attr === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);
    var toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      var label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      toggleBtn.setAttribute('aria-label', label);
      toggleBtn.setAttribute('title', label);
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch (_err) {
        // Ignore storage restrictions
      }
    }
  }

  function initTheme() {
    applyTheme(getCurrentTheme(), false);

    var toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        var next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
      });
    }

    if (window.matchMedia) {
      var media = window.matchMedia('(prefers-color-scheme: dark)');
      var onSystemChange = function (event) {
        try {
          var saved = localStorage.getItem(THEME_STORAGE_KEY);
          if (saved === 'light' || saved === 'dark') return;
        } catch (_err) {
          // Ignore storage restrictions
        }
        applyTheme(event.matches ? 'dark' : 'light', false);
      };
      if (typeof media.addEventListener === 'function') {
        media.addEventListener('change', onSystemChange);
      }
    }
  }

  /* ========================================================================
     2. Scroll Progress & Back-to-Top
     ======================================================================== */
  function initScrollIndicators() {
    var progressBar = document.getElementById('scroll-progress-bar');
    var backToTop = document.getElementById('back-to-top');
    var rafId = null;

    function update() {
      rafId = null;
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      var ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (progressBar) {
        progressBar.style.transform = 'scaleX(' + ratio + ')';
      }
      if (backToTop) {
        var visible = scrollTop > 420;
        backToTop.classList.toggle('is-visible', visible);
        backToTop.setAttribute('tabindex', visible ? '0' : '-1');
      }
    }

    function requestUpdate() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    }

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
  }

  /* ========================================================================
     3. Mobile Navigation Drawer & Active Section Tracking
     ======================================================================== */
  function initNavigation() {
    var drawer = document.getElementById('mobile-nav-drawer');
    var openBtn = document.getElementById('menu-toggle');
    var closeBtn = document.getElementById('mobile-drawer-close');
    var backdrop = document.getElementById('mobile-drawer-backdrop');
    var drawerLinks = drawer ? drawer.querySelectorAll('.mobile-drawer__link') : [];
    var prevOverflow = '';

    function setDrawerOpen(isOpen) {
      if (!drawer || !openBtn) return;
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      if (isOpen) {
        drawer.removeAttribute('inert');
      } else {
        drawer.setAttribute('inert', '');
      }
      openBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

      drawerLinks.forEach(function (link) {
        link.setAttribute('tabindex', isOpen ? '0' : '-1');
      });

      if (isOpen) {
        prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        if (closeBtn) closeBtn.focus();
      } else {
        document.body.style.overflow = prevOverflow;
      }
    }

    if (openBtn) {
      openBtn.addEventListener('click', function () {
        setDrawerOpen(true);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        setDrawerOpen(false);
        if (openBtn) openBtn.focus();
      });
    }
    if (backdrop) {
      backdrop.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    }
    drawerLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    });

    window.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        if (openBtn) openBtn.focus();
      }
    });

    var navLinks = document.querySelectorAll('.nav-links .nav-link[data-section]');
    if (!navLinks.length || typeof IntersectionObserver === 'undefined') return;

    var sections = [];
    navLinks.forEach(function (link) {
      var id = link.getAttribute('data-section');
      var el = id ? document.getElementById(id) : null;
      if (el) sections.push(el);
    });

    if (!sections.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .sort(function (a, b) {
            return b.intersectionRatio - a.intersectionRatio;
          });

        if (visible.length > 0) {
          var activeId = visible[0].target.id;
          navLinks.forEach(function (link) {
            var match = link.getAttribute('data-section') === activeId;
            link.classList.toggle('is-active', match);
            if (match) {
              link.setAttribute('aria-current', 'location');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: [0.1, 0.3, 0.6] }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ========================================================================
     4. Project Category Filtering
     ======================================================================== */
  function initProjectFilters() {
    var filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
    var projectCards = document.querySelectorAll('.project-card[data-category]');
    var liveCount = document.getElementById('projects-filter-status');

    if (!filterButtons.length || !projectCards.length) return;

    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var selected = button.getAttribute('data-filter');

        filterButtons.forEach(function (btn) {
          var isSelected = btn === button;
          btn.classList.toggle('is-active', isSelected);
          btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        });

        var count = 0;
        projectCards.forEach(function (card) {
          var category = card.getAttribute('data-category');
          var show = selected === 'All' || category === selected;
          card.hidden = !show;
          if (show) count += 1;
        });

        if (liveCount) {
          liveCount.textContent =
            'Showing ' + count + ' project' + (count === 1 ? '' : 's') + ' in ' + selected + '.';
        }
      });
    });
  }

  /* ========================================================================
     5. Resume & Contact Configuration Hydration
     ======================================================================== */
  function initResumeConfig() {
    var container = document.getElementById('resume-action-container');
    if (!container) return;

    var resume = config.resume || {};
    if (resume.available && resume.filePath) {
      var link = document.createElement('a');
      link.href = resume.filePath;
      link.setAttribute('download', '');
      link.className = 'btn btn--primary';
      link.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 20h14"/></svg>' +
        '<span>' +
        (resume.downloadLabel || 'Download Resume') +
        '</span>';
      container.innerHTML = '';
      container.appendChild(link);
    }
  }

  function applyChannelLink(id, href, text) {
    var el = document.getElementById(id);
    if (!el || !href) return;
    var link = document.createElement('a');
    link.href = href;
    link.className = 'channel-row__value';
    link.textContent = text;
    if (href.indexOf('http') === 0) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    el.replaceWith(link);
  }

  function initContactConfigAndForm() {
    var contact = config.contact || {};
    if (contact.email) {
      applyChannelLink('contact-channel-email', 'mailto:' + contact.email, contact.email);
    }
    if (contact.linkedinUrl) {
      applyChannelLink('contact-channel-linkedin', contact.linkedinUrl, 'View LinkedIn profile');
    }
    if (contact.githubUrl) {
      applyChannelLink('contact-channel-github', contact.githubUrl, 'View GitHub profile');
    }

    var noticeEl = document.getElementById('contact-setup-notice');
    if (noticeEl && contact.formConfigured) {
      noticeEl.hidden = true;
    }

    var form = document.getElementById('contact-form');
    if (!form) return;

    var nameInput = document.getElementById('contact-name');
    var emailInput = document.getElementById('contact-email');
    var messageInput = document.getElementById('contact-message');
    var websiteInput = document.getElementById('contact-website');
    var submitBtn = document.getElementById('contact-submit');
    var statusBox = document.getElementById('contact-form-status');

    function setFieldError(input, errorId, message) {
      var errEl = document.getElementById(errorId);
      if (!input || !errEl) return;
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', errorId);
        errEl.textContent = message;
        errEl.hidden = false;
      } else {
        input.setAttribute('aria-invalid', 'false');
        input.removeAttribute('aria-describedby');
        errEl.textContent = '';
        errEl.hidden = true;
      }
    }

    function setStatus(type, message) {
      if (!statusBox) return;
      if (!message) {
        statusBox.hidden = true;
        statusBox.textContent = '';
        statusBox.className = 'form-status';
        return;
      }
      statusBox.hidden = false;
      statusBox.textContent = message;
      statusBox.className =
        'form-status ' + (type === 'success' ? 'form-status--success' : 'form-status--error');
    }

    [
      { input: nameInput, errId: 'contact-name-error' },
      { input: emailInput, errId: 'contact-email-error' },
      { input: messageInput, errId: 'contact-message-error' },
    ].forEach(function (pair) {
      if (!pair.input) return;
      pair.input.addEventListener('input', function () {
        setFieldError(pair.input, pair.errId, '');
        setStatus('idle', '');
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (websiteInput && websiteInput.value.trim()) {
        return;
      }

      var nameVal = nameInput ? nameInput.value.trim() : '';
      var emailVal = emailInput ? emailInput.value.trim() : '';
      var messageVal = messageInput ? messageInput.value.trim() : '';
      var hasError = false;

      if (!nameVal) {
        setFieldError(nameInput, 'contact-name-error', 'Enter your name.');
        hasError = true;
      }
      if (!emailVal) {
        setFieldError(emailInput, 'contact-email-error', 'Enter your email address.');
        hasError = true;
      } else if (!EMAIL_PATTERN.test(emailVal)) {
        setFieldError(emailInput, 'contact-email-error', 'Enter a valid email address.');
        hasError = true;
      }
      if (!messageVal) {
        setFieldError(messageInput, 'contact-message-error', 'Write a short message.');
        hasError = true;
      } else if (messageVal.length < 10) {
        setFieldError(
          messageInput,
          'contact-message-error',
          'Add a few more details (at least 10 characters).'
        );
        hasError = true;
      }

      if (hasError) {
        setStatus('error', 'Check the highlighted fields above, then try sending again.');
        return;
      }

      if (!contact.formConfigured) {
        setStatus(
          'error',
          'This form could not deliver your message because online mail delivery is not connected yet. Direct contact links will be added beside the form soon.'
        );
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending message...';
      }
      setStatus('idle', '');

      fetch(contact.endpoint || '/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: nameVal, email: emailVal, message: messageVal }),
      })
        .then(function (response) {
          return response
            .json()
            .catch(function () {
              return {};
            })
            .then(function (payload) {
              if (!response.ok || payload.ok === false) {
                throw new Error(
                  payload.message ||
                    'The message service could not send your note right now. Try again shortly.'
                );
              }
              setStatus('success', 'Message sent. Thank you for reaching out.');
              form.reset();
            });
        })
        .catch(function (err) {
          setStatus(
            'error',
            err && err.message
              ? err.message
              : 'The message could not be delivered right now because mail delivery is not active yet.'
          );
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send message';
          }
        });
    });
  }

  /* ========================================================================
     Initialize
     ======================================================================== */
  initTheme();
  initScrollIndicators();
  initNavigation();
  initProjectFilters();
  initResumeConfig();
  initContactConfigAndForm();
})();
