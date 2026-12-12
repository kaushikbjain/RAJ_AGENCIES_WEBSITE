(function () {
  'use strict';

  const CATALOGUE_URL = 'data/catalogue.json';
  const MAX_SUGGESTIONS = 8;

  let products = [];
  let isLoaded = false;
  let loadFailed = false;
  let loadPromise = null;

  function normalizeText(value) {
    if (value === null || value === undefined) return '';
    return String(value).toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function cleanDisplay(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/\s+/g, ' ').trim();
  }

  function formatMrp(mrp) {
    if (typeof mrp === 'number' && Number.isFinite(mrp)) {
      return 'Rs. ' + (Number.isInteger(mrp) ? String(mrp) : mrp.toFixed(2).replace(/\.00$/, ''));
    }
    return '';
  }

  function prepareProduct(raw, index) {
    if (!raw || typeof raw !== 'object') return null;
    const brandName = cleanDisplay(raw.brandName);
    if (!brandName) return null;

    const company = cleanDisplay(raw.company);
    const composition = cleanDisplay(raw.composition);
    const boxPack = cleanDisplay(raw.boxPack);
    const mrp = typeof raw.mrp === 'number' && Number.isFinite(raw.mrp) ? raw.mrp : null;
    const id = cleanDisplay(raw.id) || ('item-' + (index + 1));

    const brandNorm = normalizeText(brandName);
    const compNorm = normalizeText(composition);
    const companyNorm = normalizeText(company);
    const combinedNorm = (brandNorm + ' ' + compNorm + ' ' + companyNorm).trim();

    return {
      id: id,
      company: company,
      brandName: brandName,
      composition: composition,
      boxPack: boxPack,
      mrp: mrp,
      sourceFile: cleanDisplay(raw.sourceFile),
      sourceSheet: cleanDisplay(raw.sourceSheet),
      _brandNorm: brandNorm,
      _compNorm: compNorm,
      _companyNorm: companyNorm,
      _combinedNorm: combinedNorm,
      _brandWords: brandNorm ? brandNorm.split(/[\s/+(),.-]+/).filter(Boolean) : [],
      _compWords: compNorm ? compNorm.split(/[\s/+(),.-]+/).filter(Boolean) : []
    };
  }

  function toPublicRecord(item) {
    if (!item) return null;
    return {
      id: item.id,
      company: item.company,
      brandName: item.brandName,
      composition: item.composition,
      boxPack: item.boxPack,
      mrp: item.mrp,
      sourceFile: item.sourceFile,
      sourceSheet: item.sourceSheet
    };
  }

  function loadCatalogue() {
    if (loadPromise) return loadPromise;

    loadPromise = fetch(CATALOGUE_URL, { cache: 'no-cache' })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('HTTP ' + response.status);
        }
        return response.json();
      })
      .then(function (payload) {
        const list = Array.isArray(payload)
          ? payload
          : (payload && Array.isArray(payload.products) ? payload.products : null);

        if (!list) {
          throw new Error('Unexpected catalogue JSON structure');
        }

        const prepared = [];
        for (let i = 0; i < list.length; i += 1) {
          const item = prepareProduct(list[i], i);
          if (item) prepared.push(item);
        }

        products = prepared;
        isLoaded = true;
        loadFailed = false;
        return products;
      })
      .catch(function (err) {
        products = [];
        isLoaded = false;
        loadFailed = true;
        if (window.console && typeof window.console.warn === 'function') {
          window.console.warn('Raj Agencies catalogue could not be loaded; manual entry remains active.', err && err.message ? err.message : err);
        }
        return products;
      });

    return loadPromise;
  }

  function scoreProduct(item, queryNorm, tokens) {
    if (!queryNorm) return 0;

    // 1. Exact matches (highest priority)
    if (item._brandNorm === queryNorm) return 1000;
    if (item._compNorm === queryNorm) return 950;

    // 2. Prefix matches
    if (item._brandNorm.indexOf(queryNorm) === 0) return 850;
    if (item._compNorm.indexOf(queryNorm) === 0) return 780;

    // 3. Word-start matches
    let brandWordStart = false;
    for (let i = 0; i < item._brandWords.length; i += 1) {
      if (item._brandWords[i].indexOf(queryNorm) === 0) {
        brandWordStart = true;
        break;
      }
    }
    if (brandWordStart) return 700;

    let compWordStart = false;
    for (let i = 0; i < item._compWords.length; i += 1) {
      if (item._compWords[i].indexOf(queryNorm) === 0) {
        compWordStart = true;
        break;
      }
    }
    if (compWordStart) return 640;

    // 4. Direct substring & company matches
    if (item._brandNorm.indexOf(queryNorm) !== -1) return 560;
    if (item._companyNorm === queryNorm) return 550;
    if (item._companyNorm && item._companyNorm.indexOf(queryNorm) === 0) return 520;
    if (item._compNorm.indexOf(queryNorm) !== -1) return 500;
    if (item._companyNorm && item._companyNorm.indexOf(queryNorm) !== -1) return 460;

    // 5. Multi-token match across brand + composition
    if (tokens.length > 1) {
      let allMatched = true;
      let wordStarts = 0;
      for (let t = 0; t < tokens.length; t += 1) {
        const tok = tokens[t];
        if (item._combinedNorm.indexOf(tok) === -1) {
          allMatched = false;
          break;
        }
        if (
          item._brandNorm.indexOf(tok) === 0 ||
          item._compNorm.indexOf(tok) === 0 ||
          item._combinedNorm.indexOf(' ' + tok) !== -1
        ) {
          wordStarts += 1;
        }
      }
      if (allMatched) {
        return 400 + Math.min(80, wordStarts * 20);
      }
    }

    return 0;
  }

  function searchCatalogue(query) {
    const queryNorm = normalizeText(query);
    if (!queryNorm || !products.length) return [];

    const tokens = queryNorm.split(' ').filter(Boolean);
    const scored = [];

    for (let i = 0; i < products.length; i += 1) {
      const item = products[i];
      const score = scoreProduct(item, queryNorm, tokens);
      if (score > 0) {
        scored.push({ item: item, score: score });
      }
    }

    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      const brandCmp = a.item._brandNorm.localeCompare(b.item._brandNorm);
      if (brandCmp !== 0) return brandCmp;
      return a.item._companyNorm.localeCompare(b.item._companyNorm);
    });

    const limit = Math.min(MAX_SUGGESTIONS, scored.length);
    const results = [];
    for (let i = 0; i < limit; i += 1) {
      results.push(scored[i].item);
    }
    return results;
  }

  function announce(text) {
    const liveRegion = document.getElementById('order-live-region');
    if (!liveRegion) return;
    liveRegion.textContent = '';
    window.requestAnimationFrame(function () {
      liveRegion.textContent = text;
    });
  }

  function renderSelectedMeta(rowEl, product) {
    const metaEl = rowEl.querySelector('[data-catalogue-selected]');
    if (!metaEl) return;

    metaEl.textContent = '';

    if (!product) {
      metaEl.hidden = true;
      return;
    }

    const detailsEl = document.createElement('div');
    detailsEl.className = 'catalogue-selected-details';

    function appendTag(label, value) {
      if (!value) return;
      const tag = document.createElement('span');
      tag.className = 'catalogue-selected-tag';
      const strong = document.createElement('strong');
      strong.textContent = label + ':';
      tag.appendChild(strong);
      tag.appendChild(document.createTextNode(' ' + value));
      detailsEl.appendChild(tag);
    }

    appendTag('Company', product.company);
    appendTag('Pack', product.boxPack);
    appendTag('Catalogue MRP', formatMrp(product.mrp) || 'On enquiry');

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'catalogue-clear-btn';
    clearBtn.textContent = 'Clear';
    clearBtn.setAttribute('aria-label', 'Clear selected catalogue product for this row');
    clearBtn.addEventListener('click', function () {
      clearRowSelection(rowEl);
      const inputEl = rowEl.querySelector('[data-field="composition"]');
      if (inputEl) inputEl.focus();
      announce('Catalogue product selection cleared. You can type manually or search again.');
    });

    metaEl.appendChild(detailsEl);
    metaEl.appendChild(clearBtn);
    metaEl.hidden = false;
  }

  function clearRowSelection(rowEl) {
    if (!rowEl) return;
    rowEl._selectedCatalogueProduct = null;
    delete rowEl.dataset.catalogueDisplayText;
    renderSelectedMeta(rowEl, null);
  }

  function getRowSelection(rowEl) {
    if (!rowEl || !rowEl._selectedCatalogueProduct) return null;
    return toPublicRecord(rowEl._selectedCatalogueProduct);
  }

  function attachRow(rowEl) {
    if (!rowEl || rowEl.dataset.catalogueAttached === '1') return;

    const inputEl = rowEl.querySelector('[data-field="composition"]');
    const dropdownEl = rowEl.querySelector('[data-catalogue-dropdown]');
    if (!inputEl || !dropdownEl) return;

    rowEl.dataset.catalogueAttached = '1';

    let currentMatches = [];
    let activeIndex = -1;
    let closeTimer = null;

    function closeDropdown() {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      dropdownEl.hidden = true;
      dropdownEl.textContent = '';
      currentMatches = [];
      activeIndex = -1;
      inputEl.setAttribute('aria-expanded', 'false');
      inputEl.removeAttribute('aria-activedescendant');
      rowEl.classList.remove('is-catalogue-open');
    }

    function setActiveIndex(nextIndex) {
      const options = dropdownEl.querySelectorAll('.catalogue-option');
      if (!options.length) {
        activeIndex = -1;
        inputEl.removeAttribute('aria-activedescendant');
        return;
      }

      if (nextIndex < 0) nextIndex = options.length - 1;
      if (nextIndex >= options.length) nextIndex = 0;
      activeIndex = nextIndex;

      for (let i = 0; i < options.length; i += 1) {
        const isCurrent = i === activeIndex;
        options[i].classList.toggle('is-active', isCurrent);
        options[i].setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        if (isCurrent) {
          inputEl.setAttribute('aria-activedescendant', options[i].id);
          if (typeof options[i].scrollIntoView === 'function') {
            options[i].scrollIntoView({ block: 'nearest' });
          }
        }
      }
    }

    function selectProduct(item) {
      if (!item) return;
      const publicRecord = toPublicRecord(item);
      const displayValue = item.composition
        ? (item.brandName + ' — ' + item.composition)
        : item.brandName;

      rowEl._selectedCatalogueProduct = publicRecord;
      rowEl.dataset.catalogueDisplayText = displayValue;
      inputEl.value = displayValue;

      renderSelectedMeta(rowEl, publicRecord);
      closeDropdown();

      // Trigger input event so form readiness & validation listeners stay in sync
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      announce(
        'Selected ' + item.brandName +
        (item.company ? ' from ' + item.company : '') +
        '.'
      );
    }

    function renderDropdown(matches) {
      dropdownEl.textContent = '';
      currentMatches = matches;
      activeIndex = -1;
      inputEl.removeAttribute('aria-activedescendant');

      if (!matches.length) {
        closeDropdown();
        return;
      }

      const listId = dropdownEl.id || ('cat-list-' + (rowEl.dataset.rowId || 'row'));

      for (let i = 0; i < matches.length; i += 1) {
        const item = matches[i];
        const optBtn = document.createElement('button');
        optBtn.type = 'button';
        optBtn.className = 'catalogue-option';
        optBtn.id = listId + '-opt-' + i;
        optBtn.setAttribute('role', 'option');
        optBtn.setAttribute('aria-selected', 'false');

        const header = document.createElement('div');
        header.className = 'catalogue-opt-header';

        const brandEl = document.createElement('span');
        brandEl.className = 'catalogue-opt-brand';
        brandEl.textContent = item.brandName;

        const companyEl = document.createElement('span');
        companyEl.className = 'catalogue-opt-company';
        companyEl.textContent = item.company || 'Catalogue';

        header.appendChild(brandEl);
        header.appendChild(companyEl);

        const compEl = document.createElement('div');
        compEl.className = 'catalogue-opt-comp';
        compEl.textContent = item.composition || 'Composition not listed';

        const footer = document.createElement('div');
        footer.className = 'catalogue-opt-footer';

        const packEl = document.createElement('span');
        packEl.className = 'catalogue-opt-pack';
        packEl.textContent = 'Pack: ' + (item.boxPack || 'N/A');

        const mrpEl = document.createElement('span');
        mrpEl.className = 'catalogue-opt-mrp';
        const mrpFormatted = formatMrp(item.mrp);
        mrpEl.textContent = mrpFormatted ? ('Catalogue MRP: ' + mrpFormatted) : 'Catalogue MRP: On enquiry';

        footer.appendChild(packEl);
        footer.appendChild(mrpEl);

        optBtn.appendChild(header);
        optBtn.appendChild(compEl);
        optBtn.appendChild(footer);

        // Prevent input blur before selection completes on desktop and mobile
        optBtn.addEventListener('mousedown', function (event) {
          event.preventDefault();
        });

        optBtn.addEventListener('click', function () {
          selectProduct(item);
        });

        optBtn.addEventListener('mouseenter', function () {
          setActiveIndex(i);
        });

        dropdownEl.appendChild(optBtn);
      }

      const hint = document.createElement('div');
      hint.className = 'catalogue-dropdown-hint';
      hint.textContent = 'Catalogue MRP is for reference only. Keep typing for manual entry.';
      dropdownEl.appendChild(hint);

      dropdownEl.hidden = false;
      inputEl.setAttribute('aria-expanded', 'true');
      rowEl.classList.add('is-catalogue-open');
    }

    function updateSuggestions() {
      const query = inputEl.value;
      const trimmed = query.trim();

      if (!trimmed) {
        closeDropdown();
        return;
      }

      // Do not reopen suggestions immediately if the current text matches the selected item
      if (rowEl._selectedCatalogueProduct && trimmed === (rowEl.dataset.catalogueDisplayText || '')) {
        closeDropdown();
        return;
      }

      if (loadFailed) {
        closeDropdown();
        return;
      }

      if (!isLoaded) {
        loadCatalogue().then(function () {
          if (document.activeElement === inputEl) {
            renderDropdown(searchCatalogue(inputEl.value));
          }
        });
        return;
      }

      renderDropdown(searchCatalogue(trimmed));
    }

    inputEl.addEventListener('input', function () {
      if (rowEl._selectedCatalogueProduct && inputEl.value.trim() !== (rowEl.dataset.catalogueDisplayText || '')) {
        clearRowSelection(rowEl);
      }
      updateSuggestions();
    });

    inputEl.addEventListener('focus', function () {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      if (!isLoaded && !loadFailed) {
        loadCatalogue();
      }
      updateSuggestions();
    });

    inputEl.addEventListener('keydown', function (event) {
      if (dropdownEl.hidden || !currentMatches.length) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex(activeIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex(activeIndex <= 0 ? currentMatches.length - 1 : activeIndex - 1);
      } else if (event.key === 'Enter' && activeIndex >= 0 && activeIndex < currentMatches.length) {
        event.preventDefault();
        selectProduct(currentMatches[activeIndex]);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        closeDropdown();
      }
    });

    inputEl.addEventListener('blur', function () {
      closeTimer = setTimeout(function () {
        closeDropdown();
      }, 150);
    });
  }

  function attachExistingRows() {
    const rows = document.querySelectorAll('#order-rows .order-row');
    for (let i = 0; i < rows.length; i += 1) {
      attachRow(rows[i]);
    }
  }

  // Close open dropdowns when clicking outside any row
  document.addEventListener('click', function (event) {
    const openRows = document.querySelectorAll('.order-row.is-catalogue-open');
    for (let i = 0; i < openRows.length; i += 1) {
      if (!openRows[i].contains(event.target)) {
        const dd = openRows[i].querySelector('[data-catalogue-dropdown]');
        const inp = openRows[i].querySelector('[data-field="composition"]');
        if (dd) {
          dd.hidden = true;
          dd.textContent = '';
        }
        if (inp) {
          inp.setAttribute('aria-expanded', 'false');
          inp.removeAttribute('aria-activedescendant');
        }
        openRows[i].classList.remove('is-catalogue-open');
      }
    }
  });

  // Expose minimal namespace for script.js integration
  window.RajCatalogue = {
    attachRow: attachRow,
    getRowSelection: getRowSelection,
    clearRowSelection: clearRowSelection,
    search: searchCatalogue,
    load: loadCatalogue,
    getStatus: function () {
      return {
        loaded: isLoaded,
        failed: loadFailed,
        count: products.length
      };
    }
  };

  // Preload catalogue and attach any already-rendered rows once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      loadCatalogue();
      attachExistingRows();
    });
  } else {
    loadCatalogue();
    attachExistingRows();
  }
})();
