(function () {
  'use strict';

  const CATALOGUE_URL = 'data/catalogue.json';
  const MAX_SUGGESTIONS = 40;

  let products = [];
  let isLoaded = false;
  let loadFailed = false;
  let loadPromise = null;

  const PHARMA_SYNONYMS = [
    [/\bpcm\b/g, 'paracetamol'],
    [/\baceclofenec\b/g, 'aceclofenac'],
    [/\bdiclofenec\b/g, 'diclofenac'],
    [/\bamoxycillin\b/g, 'amoxicillin'],
    [/\bcefixim\b/g, 'cefixime'],
    [/\bpantaprazole\b/g, 'pantoprazole']
  ];

  function normalizeText(value) {
    if (value === null || value === undefined) return '';
    return String(value).toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function normalizeSearchText(value) {
    let s = normalizeText(value);
    if (!s) return '';
    // Split dosage units from digits so "500mg" and "500 mg" match identically
    s = s.replace(/(\d)(mg|mcg|ml|gm|g|iu|ug)\b/g, '$1 $2');
    // Replace punctuation separators with spaces so 2nd/3rd words inside "100/325" or "a+b" tokenize cleanly
    s = s.replace(/[\/+(),\-_:;'"]+/g, ' ');
    for (let i = 0; i < PHARMA_SYNONYMS.length; i += 1) {
      s = s.replace(PHARMA_SYNONYMS[i][0], PHARMA_SYNONYMS[i][1]);
    }
    return s.replace(/\s+/g, ' ').trim();
  }

  function tokenizeSearch(value) {
    const norm = normalizeSearchText(value);
    return norm ? norm.split(' ').filter(Boolean) : [];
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
    const brandSearch = normalizeSearchText(brandName);
    const compSearch = normalizeSearchText(composition);
    const companySearch = normalizeSearchText(company);
    const combinedSearch = (brandSearch + ' ' + compSearch + ' ' + companySearch).trim();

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
      _brandSearch: brandSearch,
      _compSearch: compSearch,
      _companySearch: companySearch,
      _combinedSearch: combinedSearch,
      _brandWords: brandSearch ? brandSearch.split(' ').filter(Boolean) : [],
      _compWords: compSearch ? compSearch.split(' ').filter(Boolean) : [],
      _companyWords: companySearch ? companySearch.split(' ').filter(Boolean) : []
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

  function scoreTokenInWords(words, tok, exactWeight, startWeight, subWeight) {
    let best = 0;
    for (let i = 0; i < words.length; i += 1) {
      const w = words[i];
      if (w === tok) {
        return exactWeight + (i === 0 ? 15 : 0);
      }
      if (w.indexOf(tok) === 0) {
        const s = startWeight + (i === 0 ? 10 : 0);
        if (s > best) best = s;
      } else if (tok.length >= 2 && w.indexOf(tok) !== -1) {
        if (subWeight > best) best = subWeight;
      }
    }
    return best;
  }

  function scoreProduct(item, querySearch, tokens) {
    if (!querySearch || !tokens.length) return 0;

    // Require every query token to appear in brand, composition, or company
    let tokenScoreSum = 0;
    let brandHits = 0;
    let compHits = 0;

    for (let t = 0; t < tokens.length; t += 1) {
      const tok = tokens[t];
      const bScore = scoreTokenInWords(item._brandWords, tok, 140, 115, 75);
      const cScore = scoreTokenInWords(item._compWords, tok, 125, 100, 65);
      const coScore = scoreTokenInWords(item._companyWords, tok, 95, 80, 50);

      let bestTok = Math.max(bScore, cScore, coScore);

      // Fallback substring across normalized combined text (handles split/merged fragments)
      if (bestTok === 0) {
        if (item._brandSearch.indexOf(tok) !== -1) {
          bestTok = 60;
        } else if (item._compSearch.indexOf(tok) !== -1) {
          bestTok = 55;
        } else if (item._companySearch.indexOf(tok) !== -1) {
          bestTok = 45;
        } else {
          return 0;
        }
      }

      if (bScore > 0) brandHits += 1;
      if (cScore > 0) compHits += 1;
      tokenScoreSum += bestTok;
    }

    let score = Math.round(tokenScoreSum / tokens.length);

    // Boost exact / prefix / phrase matches across brand and composition
    if (item._brandSearch === querySearch) score += 900;
    else if (item._compSearch === querySearch) score += 820;
    else if (item._brandSearch.indexOf(querySearch) === 0) score += 650;
    else if (item._compSearch.indexOf(querySearch) === 0) score += 560;
    else if (item._brandSearch.indexOf(querySearch) !== -1) score += 320;
    else if (item._compSearch.indexOf(querySearch) !== -1) score += 260;

    // Small bonus when query matches both brand and composition
    if (brandHits > 0 && compHits > 0) score += 40;

    return score;
  }

  function searchCatalogueWithMeta(query) {
    const querySearch = normalizeSearchText(query);
    if (!querySearch || !products.length) return { results: [], total: 0 };

    const tokens = querySearch.split(' ').filter(Boolean);
    const scored = [];

    for (let i = 0; i < products.length; i += 1) {
      const item = products[i];
      const score = scoreProduct(item, querySearch, tokens);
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
    return { results: results, total: scored.length };
  }

  function searchCatalogue(query) {
    return searchCatalogueWithMeta(query).results;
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

    function renderDropdown(matches, totalCount) {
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
      const total = typeof totalCount === 'number' ? totalCount : matches.length;
      hint.textContent = total > matches.length
        ? ('Showing ' + matches.length + ' of ' + total + ' matches \u2014 type another word to narrow down. Catalogue MRP is for reference only.')
        : (total + (total === 1 ? ' match' : ' matches') + ' \u2014 Catalogue MRP is for reference only. Keep typing for manual entry.');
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
            const found = searchCatalogueWithMeta(inputEl.value);
            renderDropdown(found.results, found.total);
          }
        });
        return;
      }

      const found = searchCatalogueWithMeta(trimmed);
      renderDropdown(found.results, found.total);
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

    let interactingWithDropdown = false;

    dropdownEl.addEventListener('mousedown', function (event) {
      event.preventDefault();
    });
    dropdownEl.addEventListener('touchstart', function () {
      interactingWithDropdown = true;
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    }, { passive: true });
    dropdownEl.addEventListener('touchend', function () {
      setTimeout(function () { interactingWithDropdown = false; }, 250);
    }, { passive: true });

    inputEl.addEventListener('blur', function () {
      closeTimer = setTimeout(function () {
        if (interactingWithDropdown || dropdownEl.contains(document.activeElement)) return;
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
