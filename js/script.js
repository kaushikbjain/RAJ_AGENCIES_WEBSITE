(function () {
  'use strict';

  const CONFIG = {
    whatsappUrl: 'https://wa.me/917411196731',
    desktopVideo: 'videos/landscape-raj.mp4',
    mobileVideo: 'videos/portrait-raj.mp4'
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileVideoQuery = window.matchMedia('(max-width: 768px), (orientation: portrait)');

  /* ----------------------------------------------------------------------
     Footer Year
     ---------------------------------------------------------------------- */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ----------------------------------------------------------------------
     Fixed Background Video (Desktop / Mobile Switching Without Dual Load)
     ---------------------------------------------------------------------- */
  const bgStage = document.getElementById('bg-stage');
  const bgVideo = document.getElementById('bg-video');
  let currentVideoSrc = '';
  let pendingPlaybackTime = 0;

  if (bgVideo) {
    // A single metadata listener handles source changes, including rapid
    // orientation switches while the previous source is still initializing.
    bgVideo.addEventListener('loadedmetadata', function () {
      const timeToRestore = pendingPlaybackTime;
      pendingPlaybackTime = 0;

      if (timeToRestore > 0 && Number.isFinite(bgVideo.duration) && bgVideo.duration > 0) {
        try {
          bgVideo.currentTime = timeToRestore % bgVideo.duration;
        } catch (_) {
          /* Ignore seek restrictions while a source initializes. */
        }
      }
    });
  }

  function selectVideoSource() {
    return mobileVideoQuery.matches ? CONFIG.mobileVideo : CONFIG.desktopVideo;
  }

  function syncVideoSource() {
    if (!bgVideo || prefersReducedMotion) return;
    const nextSrc = selectVideoSource();
    if (nextSrc === currentVideoSrc) return;

    pendingPlaybackTime = Number.isFinite(bgVideo.currentTime) ? bgVideo.currentTime : 0;
    currentVideoSrc = nextSrc;
    bgVideo.src = nextSrc;
    bgVideo.load();

    const playPromise = bgVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {
        /* Fallback remains visible when autoplay is blocked */
      });
    }
  }

  if (bgVideo && bgStage) {
    bgVideo.addEventListener('playing', function () {
      bgStage.classList.add('is-playing');
    });
    bgVideo.addEventListener('error', function () {
      bgStage.classList.remove('is-playing');
    });

    if (!prefersReducedMotion) {
      syncVideoSource();

      const handleVideoQueryChange = function () {
        syncVideoSource();
        scheduleScrollUpdate();
      };

      if (typeof mobileVideoQuery.addEventListener === 'function') {
        mobileVideoQuery.addEventListener('change', handleVideoQueryChange);
      } else if (typeof mobileVideoQuery.addListener === 'function') {
        mobileVideoQuery.addListener(handleVideoQueryChange);
      }

      document.addEventListener('visibilitychange', function () {
        if (!document.hidden && bgVideo.paused) {
          const resumePromise = bgVideo.play();

          if (resumePromise && typeof resumePromise.catch === 'function') {
            resumePromise.catch(function () {});
          }
        }
      });
    }
  }

  /* ----------------------------------------------------------------------
     Scroll-Driven Progressive Blur, White Wash & Header Elevation
     ---------------------------------------------------------------------- */
  const siteHeader = document.getElementById('site-header');
  let scrollRafId = 0;
  let lastScrolled = null;

  function updateScrollVisuals() {
    scrollRafId = 0;
    const scrolled = (window.scrollY || window.pageYOffset || 0) > 24;
    if (scrolled !== lastScrolled) {
      lastScrolled = scrolled;
      if (siteHeader) siteHeader.classList.toggle('is-scrolled', scrolled);
    }
  }

  function scheduleScrollUpdate() {
    if (scrollRafId) return;
    scrollRafId = window.requestAnimationFrame(updateScrollVisuals);
  }

  window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  window.addEventListener('resize', scheduleScrollUpdate, { passive: true });
  updateScrollVisuals();

  /* ----------------------------------------------------------------------
     Responsive Mobile Navigation & Keyboard Support
     ---------------------------------------------------------------------- */
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenuOpen(isOpen) {
    if (!siteHeader || !navToggle || !mobileMenu) return;
    siteHeader.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.hidden = !isOpen;
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      setMenuOpen(mobileMenu.hidden);
    });

    mobileMenu.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!mobileMenu.hidden && siteHeader && !siteHeader.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const closeMenuOnDesktop = function (event) {
      if (event.matches) setMenuOpen(false);
    };

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', closeMenuOnDesktop);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener('change', closeMenuOnDesktop);
    }
  }

  /* ----------------------------------------------------------------------
     Active Section Highlighting
     ---------------------------------------------------------------------- */
  const sectionIds = ['top', 'about', 'product-range', 'why-raj-agencies', 'our-process', 'contact'];
  const navLinkMap = new Map();
  sectionIds.forEach(function (id) {
    navLinkMap.set(id, document.querySelectorAll('[data-nav="' + id + '"]'));
  });

  function setActiveNav(activeId) {
    navLinkMap.forEach(function (links, id) {
      links.forEach(function (link) {
        if (id === activeId) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  }

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sectionIds.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });
  }

  /* ----------------------------------------------------------------------
     Lightweight Scroll Reveal
     ---------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ----------------------------------------------------------------------
     PHASE 2: Multi-Composition Order Enquiry, Validation, WhatsApp & CSV
     ---------------------------------------------------------------------- */
  const orderForm = document.getElementById('order-enquiry-form');
  const orderRowsContainer = document.getElementById('order-rows');
  const addRowBtn = document.getElementById('add-row-btn');
  const downloadCsvBtn = document.getElementById('download-csv-btn');
  const copyEnquiryBtn = document.getElementById('copy-enquiry-btn');
  const businessNameInput = document.getElementById('business-name');
  const orderBanner = document.getElementById('order-banner');
  const orderLiveRegion = document.getElementById('order-live-region');

  const ALLOWED_UNITS = ['Strips', 'Pieces', 'Boxes'];
  const POSITIVE_INT_REGEX = /^[1-9]\d*$/;
  let rowIdSeq = 0;

  function announceOrderStatus(text) {
    if (!orderLiveRegion) return;
    orderLiveRegion.textContent = '';
    window.requestAnimationFrame(function () {
      orderLiveRegion.textContent = text;
    });
  }

  function showOrderBanner(type, text) {
    if (!orderBanner) return;
    orderBanner.className = 'form-banner is-visible ' + (type === 'error' ? 'is-error' : 'is-info');
    const iconSvg =
      type === 'error'
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
    orderBanner.innerHTML = iconSvg + '<span></span>';
    orderBanner.querySelector('span').textContent = text;
  }

  function clearOrderBanner() {
    if (!orderBanner) return;
    orderBanner.className = 'form-banner';
    orderBanner.innerHTML = '';
  }

  function setFieldError(inputEl, message) {
    if (!inputEl) return;
    const errId = inputEl.getAttribute('aria-describedby');
    const errEl = errId ? document.getElementById(errId) : null;
    if (message) {
      inputEl.setAttribute('aria-invalid', 'true');
      if (errEl) {
        errEl.textContent = message;
        errEl.classList.add('is-visible');
      }
    } else {
      inputEl.removeAttribute('aria-invalid');
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.remove('is-visible');
      }
    }
  }

  function clearRowErrors(rowEl) {
    if (!rowEl) return;
    setFieldError(rowEl.querySelector('[data-field="composition"]'), '');
    setFieldError(rowEl.querySelector('[data-field="quantity"]'), '');
    setFieldError(rowEl.querySelector('[data-field="unit"]'), '');
  }

  function createOrderRow() {
    rowIdSeq += 1;
    const uid = 'row-' + rowIdSeq;
    const row = document.createElement('div');
    row.className = 'order-row';
    row.dataset.rowId = uid;

    row.innerHTML = `
      <div class="order-row-top">
        <span class="order-row-badge" data-row-badge>Composition #${rowIdSeq}</span>
      </div>

      <div class="order-cell">
        <label class="order-cell-label" for="${uid}-comp">Composition</label>
        <input type="text" id="${uid}-comp" class="form-control"
          data-field="composition" placeholder="Enter composition"
          autocomplete="off" aria-describedby="${uid}-comp-err">
        <span class="field-error" id="${uid}-comp-err" role="alert"></span>
      </div>

      <div class="order-cell">
        <label class="order-cell-label" for="${uid}-qty">Quantity</label>
        <input type="number" id="${uid}-qty" class="form-control"
          data-field="quantity" min="1" step="1"
          inputmode="numeric" placeholder="e.g. 10"
          aria-describedby="${uid}-qty-err">
        <span class="field-error" id="${uid}-qty-err" role="alert"></span>
      </div>

      <div class="order-cell">
        <label class="order-cell-label" for="${uid}-unit">Unit</label>
        <select id="${uid}-unit" class="form-control"
          data-field="unit" aria-describedby="${uid}-unit-err">
          <option value="">Select unit</option>
          <option value="Strips">Strips</option>
          <option value="Pieces">Pieces</option>
          <option value="Boxes">Boxes</option>
        </select>
        <span class="field-error" id="${uid}-unit-err" role="alert"></span>
      </div>

      <div class="order-cell order-remarks-cell">
        <label class="order-cell-label" for="${uid}-remarks">Remarks</label>
        <textarea id="${uid}-remarks" class="form-control"
          data-field="remarks" rows="2" maxlength="200"
          placeholder="Optional notes"></textarea>
      </div>
    `;

    return row;
  }

  function syncOrderRowMeta() {
    if (!orderRowsContainer) return;
    const rows = orderRowsContainer.querySelectorAll('.order-row');
    const disableRemove = rows.length <= 1;

    rows.forEach(function (row, idx) {
      const num = idx + 1;
      const badge = row.querySelector('[data-row-badge]');
      if (badge) {
        badge.textContent = 'Composition #' + num;
      }
      const removeBtns = row.querySelectorAll('[data-remove-row]');
      removeBtns.forEach(function (btn) {
        btn.disabled = disableRemove;
        btn.setAttribute('aria-disabled', String(disableRemove));
        btn.setAttribute(
          'aria-label',
          disableRemove
            ? 'Cannot remove the only composition row'
            : 'Remove composition row ' + num
        );
      });
    });
  }

  function validateOrderForm() {
    if (!orderRowsContainer) return { valid: false, items: [], businessName: '' };
    const rows = Array.prototype.slice.call(orderRowsContainer.querySelectorAll('.order-row'));
    const validItems = [];
    let firstInvalidEl = null;
    let hasRowErrors = false;

    rows.forEach(function (row) {
      const compEl = row.querySelector('[data-field="composition"]');
      const qtyEl = row.querySelector('[data-field="quantity"]');
      const unitEl = row.querySelector('[data-field="unit"]');

      const compVal = compEl ? compEl.value.trim() : '';
      const qtyRaw = qtyEl ? qtyEl.value.trim() : '';
      const qtyBadInput = Boolean(qtyEl && qtyEl.validity && qtyEl.validity.badInput);
      const unitVal = unitEl ? unitEl.value : '';
      const remarksEl = row.querySelector('[data-field="remarks"]');
      const remarksVal = remarksEl ? remarksEl.value.trim() : '';

      const isCompletelyEmpty = !compVal && !qtyRaw && !qtyBadInput && !unitVal && !remarksVal;
      if (isCompletelyEmpty) {
        clearRowErrors(row);
        return;
      }

      let rowValid = true;

      if (!compVal) {
        setFieldError(compEl, 'Please enter a composition.');
        if (!firstInvalidEl) firstInvalidEl = compEl;
        rowValid = false;
      } else {
        setFieldError(compEl, '');
      }

      const validQuantity = !qtyBadInput && POSITIVE_INT_REGEX.test(qtyRaw) && Number.isSafeInteger(Number(qtyRaw));
      if (!validQuantity) {
        setFieldError(qtyEl, 'Please enter a valid quantity (whole number, 1 or more).');
        if (!firstInvalidEl) firstInvalidEl = qtyEl;
        rowValid = false;
      } else {
        setFieldError(qtyEl, '');
      }

      if (ALLOWED_UNITS.indexOf(unitVal) === -1) {
        setFieldError(unitEl, 'Please select a unit.');
        if (!firstInvalidEl) firstInvalidEl = unitEl;
        rowValid = false;
      } else {
        setFieldError(unitEl, '');
      }

      if (rowValid) {
        validItems.push({
          composition: compVal,
          quantity: qtyRaw,
          unit: unitVal,
          remarks: remarksVal
        });
      } else {
        hasRowErrors = true;
      }
    });

    if (hasRowErrors) {
      showOrderBanner('error', 'Please complete all highlighted fields or leave unused rows entirely blank.');
      if (firstInvalidEl) firstInvalidEl.focus();
      return { valid: false, items: [], businessName: '' };
    }

    if (validItems.length === 0) {
      const firstRow = rows[0];
      if (firstRow) {
        const cEl = firstRow.querySelector('[data-field="composition"]');
        const qEl = firstRow.querySelector('[data-field="quantity"]');
        const uEl = firstRow.querySelector('[data-field="unit"]');
        setFieldError(cEl, 'Please enter a composition.');
        setFieldError(qEl, 'Please enter a valid quantity (whole number, 1 or more).');
        setFieldError(uEl, 'Please select a unit.');
        if (cEl) cEl.focus();
      }
      showOrderBanner('error', 'Please enter at least one complete composition requirement before proceeding.');
      return { valid: false, items: [], businessName: '' };
    }

    clearOrderBanner();
    return {
      valid: true,
      businessName: businessNameInput ? businessNameInput.value.trim() : '',
      items: validItems
    };
  }

  function buildWhatsAppMessage(businessName, items) {
    const lines = [
      'Hello Raj Agencies,',
      '',
      'I would like to enquire about the following requirements:'
    ];

    if (businessName) {
      lines.push('', 'Pharmacy / Business Name: ' + businessName);
    }

    lines.push('');

    items.forEach(function (item, idx) {
      lines.push(
        (idx + 1) + '. Composition: ' + item.composition,
        '   Quantity: ' + item.quantity,
        '   Unit: ' + item.unit
      );
      if (item.remarks) {
        lines.push('   Remarks: ' + item.remarks);
      }
      lines.push('');
    });

    lines.push(
      'Please confirm current availability and pricing.',
      '',
      'This is an enquiry and not a confirmed order.',
      '',
      'Thank you.'
    );

    return lines.join('\n');
  }

  function downloadOrderFormatCsv() {
    const link = document.createElement('a');
    link.href = 'downloads/Raj-Agencies-Order-Format.xlsx';
    link.download = 'Raj-Agencies-Order-Format.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showOrderBanner(
      'info',
      'Order format downloaded (Raj-Agencies-Order-Format.xlsx). Fill it in Excel or Google Sheets and attach it manually in WhatsApp.'
    );
  }

  if (orderRowsContainer && orderForm) {
        /* Start with one blank medicine row; visitors can add more */
    for (let rowIndex = 0; rowIndex < 1; rowIndex += 1) {
      orderRowsContainer.appendChild(createOrderRow());
    }
    syncOrderRowMeta();

    /* Add Another Composition */
    if (addRowBtn) {
      addRowBtn.addEventListener('click', function () {
        const newRow = createOrderRow();
        orderRowsContainer.appendChild(newRow);
        syncOrderRowMeta();
        const count = orderRowsContainer.querySelectorAll('.order-row').length;
        announceOrderStatus('Added composition row ' + count + '.');
        const compInput = newRow.querySelector('[data-field="composition"]');
        if (compInput) compInput.focus();
      });
    }

    /* Delegated Remove Row */
    orderRowsContainer.addEventListener('click', function (event) {
      const removeBtn = event.target.closest('[data-remove-row]');
      if (!removeBtn || removeBtn.disabled) return;
      const rows = orderRowsContainer.querySelectorAll('.order-row');
      if (rows.length <= 1) return;

      const row = removeBtn.closest('.order-row');
      if (!row) return;
      const prevRow = row.previousElementSibling;
      const nextRow = row.nextElementSibling;
      row.remove();
      syncOrderRowMeta();

      const remaining = orderRowsContainer.querySelectorAll('.order-row').length;
      announceOrderStatus('Removed composition row. ' + remaining + ' row' + (remaining === 1 ? '' : 's') + ' remaining.');

      const focusTarget = (prevRow || nextRow);
      if (focusTarget) {
        const compInput = focusTarget.querySelector('[data-field="composition"]');
        if (compInput) compInput.focus();
      }
    });

    /* Delegated Live Error Clearing on Edit */
    orderRowsContainer.addEventListener('input', function (event) {
      const target = event.target;
      if (!target.matches('[data-field]')) return;
      if (target.getAttribute('aria-invalid') === 'true') {
        setFieldError(target, '');
      }
      const row = target.closest('.order-row');
      if (row) {
        const c = row.querySelector('[data-field="composition"]');
        const q = row.querySelector('[data-field="quantity"]');
        const u = row.querySelector('[data-field="unit"]');
        if (!c.value.trim() && !q.value.trim() && !(q.validity && q.validity.badInput) && !u.value) {
          clearRowErrors(row);
        }
      }
    });

    orderRowsContainer.addEventListener('change', function (event) {
      const target = event.target;
      if (target.matches('[data-field="unit"]') && target.getAttribute('aria-invalid') === 'true' && target.value) {
        setFieldError(target, '');
      }
    });

    /* Submit -> Enquire on WhatsApp */
    orderForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const result = validateOrderForm();
      if (!result.valid) return;

      const message = buildWhatsAppMessage(result.businessName, result.items);
      const waUrl = CONFIG.whatsappUrl + '?text=' + encodeURIComponent(message);

      // Keep the URL short enough for dependable hand-off across browsers.
      // Longer lists should use the blank CSV template and be attached manually.
      if (waUrl.length > 1800) {
        showOrderBanner(
          'info',
          'This enquiry is too long to open reliably in WhatsApp. Download the blank CSV order format, fill it in, then open WhatsApp and attach the file manually. You can also use Copy Enquiry Text for the full message.'
        );
        return;
      }

      // Do not request the noopener feature string here: some browsers return
      // null even when that tab opens, which previously triggered a same-tab redirect.
      const whatsappWindow = window.open(waUrl, '_blank');
      if (whatsappWindow) {
        whatsappWindow.opener = null;
      } else {
        window.location.assign(waUrl);
      }

      showOrderBanner(
        'info',
        'WhatsApp has been opened with your prefilled enquiry. Please review your message and press Send in WhatsApp.'
      );
    });

    /* Copy Enquiry Text */
    if (copyEnquiryBtn) {
      copyEnquiryBtn.addEventListener('click', function () {
        const result = validateOrderForm();
        if (!result.valid) return;

        const message = buildWhatsAppMessage(result.businessName, result.items);

        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard
            .writeText(message)
            .then(function () {
              showOrderBanner(
                'info',
                'Enquiry text copied to your clipboard. You can paste it directly into WhatsApp.'
              );
            })
            .catch(function () {
              showOrderBanner(
                'error',
                'Unable to copy automatically due to browser clipboard permissions. You can use Enquire on WhatsApp directly.'
              );
            });
        } else {
          try {
            const ta = document.createElement('textarea');
            ta.value = message;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(ta);
            if (ok) {
              showOrderBanner(
                'info',
                'Enquiry text copied to your clipboard. You can paste it directly into WhatsApp.'
              );
            } else {
              showOrderBanner(
                'error',
                'Unable to copy enquiry text in this browser. Please use Enquire on WhatsApp directly.'
              );
            }
          } catch (_) {
            showOrderBanner(
              'error',
              'Unable to copy enquiry text in this browser. Please use Enquire on WhatsApp directly.'
            );
          }
        }
      });
    }

    /* Download Order Format (CSV) */
    if (downloadCsvBtn) {
      downloadCsvBtn.addEventListener('click', downloadOrderFormatCsv);
    }
  }


  /* ----------------------------------------------------------------------
     PHASE 3: Accessible FAQ Accordion & Footer CSV Download Wiring
     ---------------------------------------------------------------------- */
  const footerDownloadCsvBtn = document.getElementById('footer-download-csv-btn');
  if (footerDownloadCsvBtn && typeof downloadOrderFormatCsv === 'function') {
    footerDownloadCsvBtn.addEventListener('click', downloadOrderFormatCsv);
  }

  const faqList = document.getElementById('faq-list');
  if (faqList) {
    const faqTriggers = Array.prototype.slice.call(faqList.querySelectorAll('.faq-trigger'));

    faqList.addEventListener('click', function (event) {
      const trigger = event.target.closest('.faq-trigger');
      if (!trigger) return;
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      const item = trigger.closest('.faq-item');
      if (!panel) return;

      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const nextState = !isExpanded;
      trigger.setAttribute('aria-expanded', String(nextState));
      panel.hidden = !nextState;
      if (item) {
        item.classList.toggle('is-open', nextState);
      }
    });

    faqList.addEventListener('keydown', function (event) {
      const trigger = event.target.closest('.faq-trigger');
      if (!trigger) return;
      const idx = faqTriggers.indexOf(trigger);
      if (idx === -1) return;

      let nextIdx = -1;
      if (event.key === 'ArrowDown') {
        nextIdx = (idx + 1) % faqTriggers.length;
      } else if (event.key === 'ArrowUp') {
        nextIdx = (idx - 1 + faqTriggers.length) % faqTriggers.length;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = faqTriggers.length - 1;
      }

      if (nextIdx !== -1) {
        event.preventDefault();
        faqTriggers[nextIdx].focus();
      }
    });
  }

})();

// RAJ BLANK MENU AND FAQ NAVIGATION: BEGIN
(function () {
  'use strict';

  var header = document.getElementById('site-header');
  var faqSection = document.getElementById('faqs');
  var menuButton = document.getElementById('nav-toggle');
  var mobileMenu = document.getElementById('mobile-menu');

  if (!header || !faqSection) return;

  var framePending = false;

  function updateFaqNavigationBoundary() {
    framePending = false;

    var headerHeight = header.getBoundingClientRect().height;
    var faqTop = faqSection.getBoundingClientRect().top;

    // Hide once the FAQ section reaches the bottom of the navigation.
    var hideNavigation = faqTop <= headerHeight;

    header.classList.toggle('is-after-faq', hideNavigation);

    // Close the mobile menu if the navigation reaches the FAQ boundary.
    if (hideNavigation && mobileMenu && !mobileMenu.hidden) {
      mobileMenu.hidden = true;
      header.classList.remove('is-open');

      if (menuButton) {
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation menu');
      }
    }
  }

  function scheduleFaqNavigationUpdate() {
    if (framePending) return;

    framePending = true;
    window.requestAnimationFrame(updateFaqNavigationBoundary);
  }

  window.addEventListener('scroll', scheduleFaqNavigationUpdate, {
    passive: true
  });

  window.addEventListener('resize', scheduleFaqNavigationUpdate, {
    passive: true
  });

  // Run once on page load and after layout changes.
  updateFaqNavigationBoundary();

  if ('ResizeObserver' in window) {
    var faqObserver = new ResizeObserver(scheduleFaqNavigationUpdate);
    faqObserver.observe(faqSection);
  }
})();
// RAJ BLANK MENU AND FAQ NAVIGATION: END

// RAJ MOTION LAYER: BEGIN
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var steps = Array.prototype.slice.call(document.querySelectorAll('.process-step'));
  var processSection = document.getElementById('our-process');
  var pending = false;

  // Scroll progress bar + flow line progress (one rAF-throttled listener)
  var bar = document.querySelector('.scroll-progress');
  var flowEl = document.getElementById('flow-line');
  var maxScroll = 0, lastLit = -2;
  function measure() { maxScroll = root.scrollHeight - window.innerHeight; }
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('load', measure);
  measure();
  function update() {
    pending = false;
    if (bar) bar.style.transform = 'scaleX(' + (maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0).toFixed(4) + ')';
    if (processSection) {
      var r = processSection.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.8 - r.top) / (r.height * 0.8)));
      if (flowEl) flowEl.style.strokeDashoffset = (1 - (reduce ? 1 : p)).toFixed(3);
      var lit = p > 0.02 ? Math.round(p * (steps.length - 1)) : -1;
      if (lit !== lastLit) { lastLit = lit; steps.forEach(function (s, i) { s.classList.toggle('is-lit', i <= lit); }); }
    }
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  update();

  // Hovering/focusing a stage lights it up on its own
  steps.forEach(function (s) {
    s.setAttribute('tabindex', '0');
    ['mouseenter', 'focus'].forEach(function (ev) { s.addEventListener(ev, function () { s.classList.add('is-lit'); }); });
  });

  // Masked word-by-word headline reveal (text and semantics unchanged)
  var titles = document.querySelectorAll('.section-title');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-split-in'); io.unobserve(e.target); } });
    }, { threshold: 0.3 });
    titles.forEach(function (t) {
      if (t.children.length) return; // leave headings with inline markup untouched
      var words = t.textContent.trim().split(/\s+/);
      t.setAttribute('aria-label', words.join(' '));
      t.innerHTML = words.map(function (w, i) {
        return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span> ';
      }).join('');
      io.observe(t);
    });
  }

  // Magnetic buttons (fine pointers only)
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.btn-primary, .btn-secondary').forEach(function (b) {
      b.classList.add('is-magnetic');
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }
})();
// RAJ MOTION LAYER: END

// RAJ SECTION CONCEPTS: BEGIN
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function add(parent, html, cls, tag) {
    if (!parent) return null;
    var el = document.createElement(tag || 'div');
    el.className = cls; el.setAttribute('aria-hidden', 'true'); el.innerHTML = html || '';
    parent.appendChild(el); return el;
  }
  // Hero: heartbeat line (healthcare)
  add(document.querySelector('.hero-card'), '<svg viewBox="0 0 400 36" preserveAspectRatio="none"><path pathLength="1" d="M0 18H120l10-12 12 26 12-32 10 18H260l8-6 8 6H400"/></svg>', 'ecg');
  // Why: eight-year timeline
  var yd = ''; for (var i = 1; i <= 8; i++) yd += '<i style="--i:' + i + '"></i>';
  add(document.querySelector('.why-feature'), yd, 'year-dots');
  // How to order: arrows linking the three steps
  var hs = document.querySelectorAll('.how-step');
  for (var j = 0; j < hs.length - 1; j++) add(hs[j], '', 'link-arrow', 'i');
  // Contact + footer
  add(document.querySelector('.enquiry-card'), '', 'ring-fx', 'i');
  // FAQ: radiating signal rings behind the heading
  add(document.querySelector('#faqs .section-header'), '<b style="--k:0"></b><b style="--k:1"></b><b style="--k:2"></b>', 'ripple');
  // Light spine between sections
  document.querySelectorAll('main>section').forEach(function (s, k, all) { if (k < all.length - 1) add(s, '', 'gap-spine', 'i'); });
  // Draw-on-view triggers
  var targets = document.querySelectorAll('.how-steps, .why-feature');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-drawn'); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    targets.forEach(function (t) { io.observe(t); });
  } else { targets.forEach(function (t) { t.classList.add('is-drawn'); }); }
  // Product range: categories light up one after another
  var chips = document.querySelectorAll('.category-chip');
  if (!reduce && chips.length) {
    var n = 0, timer = null;
    var tick = function () { chips.forEach(function (c, x) { c.classList.toggle('scan', x === n); }); n = (n + 1) % chips.length; };
    var range = document.getElementById('product-range');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        if (es[0].isIntersecting && !timer) { tick(); timer = setInterval(tick, 1400); }
        else if (!es[0].isIntersecting && timer) { clearInterval(timer); timer = null; }
      }).observe(range);
    }
  }
})();
// RAJ SECTION CONCEPTS: END

// RAJ FLOW GRAPHS: BEGIN
(function () {
  'use strict';
  function add(parent, html, cls, ref) {
    if (!parent) return null;
    var el = document.createElement('div'); el.className = cls; el.setAttribute('aria-hidden', 'true'); el.innerHTML = html;
    parent.insertBefore(el, ref || null); return el;
  }
  function dots(n) { var s = ''; for (var i = 0; i < n; i++) s += '<i></i>'; return s; }
  // Hero: the route this business sits on
  var ecg = document.querySelector('.hero-card .ecg');
  if (ecg) ecg.insertAdjacentHTML('beforeend', '<div class="route"><span style="--k:0">Manufacturers</span><span style="--k:1">Raj Agencies</span><span style="--k:2">Healthcare buyers</span></div>');
  // Product range: one dot per category, in step with the highlighted chip
  var chips = document.querySelectorAll('.category-chip');
  var cl = document.querySelector('.category-list');
  if (cl && chips.length) {
    var rd = add(cl.parentNode, dots(chips.length), 'dots-row', cl.nextSibling);
    var syncRange = function () { var k = 0; chips.forEach(function (c, i) { if (c.classList.contains('scan')) k = i; }); Array.prototype.forEach.call(rd.children, function (d, i) { d.classList.toggle('on', i === k); }); };
    var mo = new MutationObserver(syncRange);
    chips.forEach(function (c) { mo.observe(c, { attributes: true, attributeFilter: ['class'] }); });
  }
  // Order form: live readiness flow (reads the form, never changes it)
  var head = document.querySelector('.enquiry-header'), form = document.getElementById('order-enquiry-form');
  if (head && form) {
    var rf = add(head.parentNode, '<div class="n"><b>1</b><span>Business</span></div><div class="l"></div><div class="n"><b>2</b><span>Medicines</span></div><div class="l"></div><div class="n"><b>3</b><span>WhatsApp</span></div>', 'ready-flow', head.nextSibling);
    var ns = rf.querySelectorAll('.n'), ls = rf.querySelectorAll('.l');
    var upd = function () {
      var bn = document.getElementById('business-name'), rows = document.querySelectorAll('#order-rows > *'), filled = 0;
      rows.forEach(function (r) { var i = r.querySelector('input'); if (i && i.value.trim()) filled++; });
      var a = !!(bn && bn.value.trim()), b = a && filled > 0;
      [a, b, b].forEach(function (on, i) { ns[i].classList.toggle('on', on); });
      ls[0].classList.toggle('on', b); ls[1].classList.toggle('on', b);
      ns[0].classList.toggle('on', true);
    };
    form.addEventListener('input', upd);
    var rowsEl = document.getElementById('order-rows');
    if (rowsEl) new MutationObserver(upd).observe(rowsEl, { childList: true });
    upd();
  }
  // FAQ: one dot per question showing which is open
  var fl = document.getElementById('faq-list'), trig = document.querySelectorAll('.faq-trigger');
  if (fl && trig.length) {
    var fd = add(fl.parentNode, dots(trig.length), 'dots-row', fl);
    var sf = function () { trig.forEach(function (t, i) { fd.children[i].classList.toggle('on', t.getAttribute('aria-expanded') === 'true'); }); };
    fl.addEventListener('click', function () { setTimeout(sf, 0); });
  }
})();
// RAJ FLOW GRAPHS: END

// RAJ LOGO SPLASH: BEGIN
(function () {
  'use strict';
  var splash = document.getElementById('splash');
  if (!splash) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finished = false, timer = null;
  function finish(fast) {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    document.removeEventListener('keydown', onKey);
    function remove() {
      splash.remove();
      document.documentElement.classList.add('loaded');
      var v = document.getElementById('bg-video');
      if (v) { try { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    }
    if (fast) {
      splash.style.animation = 'none';
      splash.style.transition = 'opacity .35s ease';
      splash.style.opacity = '0';
      setTimeout(remove, 380);
    } else { remove(); }
  }
  function onKey(e) { if (e.key === 'Escape') finish(true); }
  splash.addEventListener('click', function () { finish(true); });
  document.addEventListener('keydown', onKey);
  timer = setTimeout(function () { finish(false); }, reduce ? 1800 : 4800);
})();
// RAJ LOGO SPLASH: END

// RAJ MOBILE + MODERN FX: BEGIN
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Soft drifting light behind the section panels (lighter on phones)
  var amb = document.createElement('div');
  amb.className = 'ambient'; amb.setAttribute('aria-hidden', 'true');
  amb.innerHTML = '<i></i><i></i><i></i>';
  var stage = document.querySelector('.bg-stage');
  if (stage && stage.parentNode) stage.parentNode.insertBefore(amb, stage.nextSibling); else document.body.appendChild(amb);
  var htmlEl = document.documentElement;
  if (!document.getElementById('splash')) htmlEl.classList.add('loaded');
  setTimeout(function () { htmlEl.classList.add('loaded'); }, 7000);
  // Pause continuous animations in panels that are off screen (keeps scrolling smooth)
  if ('IntersectionObserver' in window) {
    var vis = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('offscreen', !e.isIntersecting); });
    }, { rootMargin: '120px 0px' });
    document.querySelectorAll('body > main#main-content > section').forEach(function (s) { vis.observe(s); });
  }
  // One-after-one sequencing inside every panel
  document.querySelectorAll('body > main#main-content > section').forEach(function (s) {
    var n = 0;
    s.querySelectorAll('.reveal').forEach(function (el) { if (!el.style.getPropertyValue('--delay')) el.style.setProperty('--delay', n); n = Math.min(n + 1, 6); });
  });
  document.querySelectorAll('.category-chip').forEach(function (c, i) { c.style.setProperty('--ci', i); });
  if (!reduce && 'IntersectionObserver' in window) {
    var settle = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        settle.unobserve(e.target);
        var el = e.target, d = parseFloat(el.style.getPropertyValue('--delay')) || 0;
        setTimeout(function () { el.style.transitionDelay = '0s'; }, 1500 + d * 110);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { settle.observe(el); });
  }
  // Section panels glide in once as they come into view
  var panels = document.querySelectorAll('body > main#main-content > section');
  if (reduce || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('fx');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });
  panels.forEach(function (p) { io.observe(p); });
  // Safety net: never leave a panel hidden if the observer misses it
  setTimeout(function () { panels.forEach(function (p) { p.classList.add('is-in'); }); }, 6000);
})();
// RAJ MOBILE + MODERN FX: END
