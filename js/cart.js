(function (window, document) {
    'use strict';

    /*
     * Raj Agencies Cart
     *
     * Public integration method for the medicine order form:
     *
     * window.RajCart.addItem({
     *     composition: 'Medicine composition',
     *     quantity: '10',
     *     unit: 'Strips',
     *     remarks: '',
     *     product: {
     *         id: 'catalogue-product-id',
     *         brandName: 'Medicine brand',
     *         composition: 'Medicine composition',
     *         company: 'Company name',
     *         boxPack: 'Pack information',
     *         mrp: 100
     *     }
     * });
     *
     * Required fields: composition, quantity and unit.
     */

    const CONFIG = {
        storageKey: 'rajAgenciesCartV1',
        businessNameKey: 'rajAgenciesCartBusinessNameV1',
        whatsappNumber: '917411196731',
        allowedUnits: ['Strips', 'Pieces', 'Boxes']
    };

    let memoryItems = [];
    let memoryBusinessName = '';

    function getBusinessName() {
        try {
            const stored = window.localStorage.getItem(CONFIG.businessNameKey);
            if (stored !== null) {
                memoryBusinessName = cleanText(stored, 120);
                return memoryBusinessName;
            }
        } catch (error) {}
        return memoryBusinessName;
    }

    function setBusinessName(value) {
        const cleaned = cleanText(value, 120);
        memoryBusinessName = cleaned;
        try {
            if (cleaned) window.localStorage.setItem(CONFIG.businessNameKey, cleaned);
            else window.localStorage.removeItem(CONFIG.businessNameKey);
        } catch (error) {}
        syncBusinessNameDisplay(cleaned);
        return cleaned;
    }

    function syncBusinessNameDisplay(name) {
        const badge = document.getElementById('cart-business-badge');
        if (badge) {
            if (name) {
                badge.textContent = 'Pharmacy / Business: ' + name;
                badge.hidden = false;
            } else {
                badge.textContent = '';
                badge.hidden = true;
            }
        }
        const input = document.getElementById('cart-business-name');
        if (input && document.activeElement !== input && input.value !== name) {
            input.value = name;
        }
    }

    function cleanText(value, maxLength) {
        return String(value == null ? '' : value)
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, maxLength || 500);
    }

    function createId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return window.crypto.randomUUID();
        }

        return 'raj-' +
            Date.now().toString(36) + '-' +
            Math.random().toString(36).slice(2, 11);
    }

    function normalizeProduct(product) {
        if (!product || typeof product !== 'object') {
            return null;
        }

        const mrpValue = product.mrp;
        let mrp = null;

        if (typeof mrpValue === 'number' && Number.isFinite(mrpValue)) {
            mrp = mrpValue;
        } else if (
            typeof mrpValue === 'string' &&
            mrpValue.trim() !== '' &&
            Number.isFinite(Number(mrpValue))
        ) {
            mrp = Number(mrpValue);
        }

        return {
            id: cleanText(product.id, 120),
            brandName: cleanText(product.brandName, 200),
            composition: cleanText(product.composition, 300),
            company: cleanText(product.company, 160),
            boxPack: cleanText(product.boxPack, 120),
            mrp: mrp
        };
    }

    function normalizeItem(item) {
        if (!item || typeof item !== 'object') {
            return null;
        }

        const composition = cleanText(item.composition, 300);
        const quantityText = cleanText(item.quantity, 20);
        const unit = cleanText(item.unit, 30);
        const quantity = Number(quantityText);

        if (!composition) return null;

        if (
            !/^[1-9]\d*$/.test(quantityText) ||
            !Number.isSafeInteger(quantity) ||
            quantity < 1
        ) {
            return null;
        }

        if (CONFIG.allowedUnits.indexOf(unit) === -1) {
            return null;
        }

        return {
            id: cleanText(item.id, 120) || createId(),
            composition: composition,
            quantity: String(quantity),
            unit: unit,
            remarks: cleanText(item.remarks, 200),
            product: normalizeProduct(item.product)
        };
    }

    function readItems() {
        try {
            const raw = window.localStorage.getItem(CONFIG.storageKey);

            if (raw === null) {
                return memoryItems.slice();
            }

            const parsed = JSON.parse(raw);

            if (!Array.isArray(parsed)) {
                return [];
            }

            return parsed
                .map(normalizeItem)
                .filter(Boolean);
        } catch (error) {
            return memoryItems.slice();
        }
    }

    function notifyCartChanged(items) {
        const count = items.length;

        document.querySelectorAll('[data-raj-cart-count]').forEach(function (element) {
            element.textContent = String(count);

            const wrapper = element.closest('[data-raj-cart-indicator]');
            if (wrapper) {
                wrapper.hidden = count === 0;
            }
        });

        window.dispatchEvent(new CustomEvent('raj:cart-updated', {
            detail: {
                count: count,
                items: items.slice()
            }
        }));

        renderCartPage();
    }

    function writeItems(items) {
        memoryItems = items.slice();

        let persisted = true;

        try {
            window.localStorage.setItem(CONFIG.storageKey, JSON.stringify(items));
        } catch (error) {
            persisted = false;
        }

        notifyCartChanged(items);

        return persisted;
    }

    function addItem(item) {
        const normalized = normalizeItem(item);

        if (!normalized) {
            return {
                ok: false,
                error: 'Please complete Composition, Quantity and Unit before adding this medicine.'
            };
        }

        const items = readItems();
        normalized.id = createId();
        items.push(normalized);

        const persisted = writeItems(items);

        return {
            ok: true,
            item: normalized,
            count: items.length,
            persisted: persisted
        };
    }

    function removeItem(itemId) {
        const id = cleanText(itemId, 120);
        const items = readItems();
        const updated = items.filter(function (item) {
            return item.id !== id;
        });

        if (updated.length === items.length) {
            return false;
        }

        writeItems(updated);
        return true;
    }

    function clearCart() {
        writeItems([]);
    }

    function getItems() {
        return readItems();
    }

    function getCount() {
        return readItems().length;
    }

    function formatMrp(value) {
        if (typeof value !== 'number' || !Number.isFinite(value)) {
            return '';
        }

        const formatted = Number.isInteger(value)
            ? String(value)
            : value.toFixed(2).replace(/\.00$/, '');

        return 'Rs. ' + formatted;
    }

    function createElement(tagName, className, text) {
        const element = document.createElement(tagName);

        if (className) {
            element.className = className;
        }

        if (text !== undefined && text !== null) {
            element.textContent = String(text);
        }

        return element;
    }

    function addMetaTag(container, label, value) {
        if (!value) return;

        const tag = createElement('span', 'cart-meta-tag');
        tag.textContent = label + ': ' + value;
        container.appendChild(tag);
    }

    function renderCartPage() {
        const itemsContainer = document.getElementById('cart-items');

        if (!itemsContainer) {
            return;
        }

        const items = readItems();
        const emptyState = document.getElementById('cart-empty-state');
        const cartContent = document.getElementById('cart-content');
        const itemCount = document.getElementById('cart-item-count');
        const clearButton = document.getElementById('cart-clear-button');
        const whatsappButton = document.getElementById('cart-whatsapp-button');

        const hasItems = items.length > 0;

        if (emptyState) emptyState.hidden = hasItems;
        if (cartContent) cartContent.hidden = !hasItems;

        if (itemCount) {
            itemCount.textContent =
                items.length + (items.length === 1 ? ' medicine added' : ' medicines added');
        }

        if (clearButton) clearButton.hidden = !hasItems;
        syncBusinessNameDisplay(getBusinessName());
        if (whatsappButton) whatsappButton.disabled = !hasItems;

        itemsContainer.replaceChildren();

        items.forEach(function (item, index) {
            const product = item.product || {};
            const card = createElement('article', 'cart-item');
            const main = createElement('div', 'cart-item-main');

            const displayName = product.brandName || item.composition;
            main.appendChild(createElement('h2', 'cart-item-name', (index + 1) + '. ' + displayName));

            if (product.brandName && product.composition) {
                main.appendChild(
                    createElement('p', 'cart-item-composition', product.composition)
                );
            }

            const meta = createElement('div', 'cart-item-meta');

            if (product.company) {
                addMetaTag(meta, 'Company', product.company);
            }

            if (product.boxPack) {
                addMetaTag(meta, 'Pack', product.boxPack);
            }

            const mrpText = formatMrp(product.mrp);
            if (mrpText) {
                addMetaTag(meta, 'Catalogue MRP', mrpText);
            }

            if (meta.childElementCount) {
                main.appendChild(meta);
            }

            main.appendChild(
                createElement(
                    'p',
                    'cart-item-quantity',
                    'Quantity: ' + item.quantity + ' ' + item.unit
                )
            );

            if (item.remarks) {
                main.appendChild(
                    createElement('p', 'cart-item-remarks', 'Remarks: ' + item.remarks)
                );
            }

            const removeButton = createElement('button', 'cart-remove-button', 'Remove');
            removeButton.type = 'button';
            removeButton.dataset.removeItem = item.id;
            removeButton.dataset.itemName = displayName;
            removeButton.setAttribute(
                'aria-label',
                'Remove ' + displayName + ' from cart'
            );

            card.appendChild(main);
            card.appendChild(removeButton);
            itemsContainer.appendChild(card);
        });

        updateCartFooterYear();
    }

    function buildWhatsAppMessage(businessName, items) {
        const lines = [
            'Hello Raj Agencies,',
            '',
            'I would like to enquire about the following generic medicine requirements:'
        ];

        if (businessName) {
            lines.push('', 'Business Name: ' + businessName);
        }

        lines.push('');

        items.forEach(function (item, index) {
            const product = item.product || {};
            const cleanComposition = cleanText(item.composition, 300);
            const cleanRemarks = cleanText(item.remarks, 200);

            let line;
            const parts = [];

            if (product.brandName) {
                parts.push(
                    product.brandName +
                    (product.composition ? ' (' + product.composition + ')' : '')
                );

                if (product.company) {
                    parts.push('Company: ' + product.company);
                }

                if (product.boxPack) {
                    parts.push('Pack: ' + product.boxPack);
                }

                const mrpText = formatMrp(product.mrp);
                if (mrpText) {
                    parts.push('Catalogue MRP: ' + mrpText);
                }
            } else {
                parts.push(cleanComposition);
            }

            parts.push('Quantity: ' + item.quantity);
            parts.push('Unit: ' + item.unit);

            if (cleanRemarks) {
                parts.push('Remarks: ' + cleanRemarks);
            }

            line = (index + 1) + '. ' + parts.join(' — ');
            lines.push(line);
        });

        lines.push(
            '',
            'Kindly confirm availability and applicable pricing.',
            '',
            'Thank you.'
        );

        return lines.join('\n');
    }

    function buildCartWorkbookBlob(businessName, items) {
        const crcTable = new Uint32Array(256);
        for (let i = 0; i < 256; i += 1) {
            let c = i;
            for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
            crcTable[i] = c >>> 0;
        }
        function calcCrc(bytes) {
            let c = 0xffffffff;
            for (let i = 0; i < bytes.length; i += 1) c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
            return (c ^ 0xffffffff) >>> 0;
        }
        function esc(str) {
            return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
        }
        function cellStr(ref, val) {
            return '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + esc(val) + '</t></is></c>';
        }
        const rowsXml = [
            '<row r="1">' + cellStr('A1', 'RAJ AGENCIES | Order Enquiry') + '</row>',
            '<row r="2">' + cellStr('A2', businessName ? ('Business Name: ' + businessName) : 'Generic Medicine Requirements') + '</row>',
            '<row r="4">' + cellStr('A4', 'Composition') + cellStr('B4', 'Quantity') + cellStr('C4', 'Unit') + cellStr('D4', 'Remarks') + '</row>'
        ];
        items.forEach(function (item, idx) {
            const r = idx + 5;
            const prod = item.product || {};
            let comp = cleanText(item.composition, 300);
            let rem = cleanText(item.remarks, 200);
            if (prod.brandName) {
                comp = prod.composition ? (prod.brandName + ' \u2014 ' + prod.composition) : prod.brandName;
                const meta = [];
                if (prod.company) meta.push('Company: ' + prod.company);
                if (prod.boxPack) meta.push('Pack: ' + prod.boxPack);
                const mrpTxt = formatMrp(prod.mrp);
                if (mrpTxt) meta.push('Catalogue MRP: ' + mrpTxt);
                if (rem) meta.push(rem);
                rem = meta.join(' | ');
            }
            rowsXml.push('<row r="' + r + '">' + cellStr('A' + r, comp) + '<c r="B' + r + '"><v>' + Number(item.quantity) + '</v></c>' + cellStr('C' + r, item.unit) + cellStr('D' + r, rem) + '</row>');
        });
        const enc = new TextEncoder();
        const files = [
            { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>' },
            { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
            { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Order Enquiry" sheetId="1" r:id="rId1"/></sheets></workbook>' },
            { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>' },
            { name: 'xl/worksheets/sheet1.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="52" customWidth="1"/><col min="2" max="2" width="14" customWidth="1"/><col min="3" max="3" width="14" customWidth="1"/><col min="4" max="4" width="44" customWidth="1"/></cols><sheetData>' + rowsXml.join('') + '</sheetData></worksheet>' }
        ].map(function (f) { const nb = enc.encode(f.name); const db = enc.encode(f.data); return { nb: nb, db: db, crc: calcCrc(db) }; });
        let localSz = 0, cdSz = 0;
        files.forEach(function (f) { localSz += 30 + f.nb.length + f.db.length; cdSz += 46 + f.nb.length; });
        const out = new Uint8Array(localSz + cdSz + 22);
        const view = new DataView(out.buffer);
        let off = 0;
        const offs = [];
        files.forEach(function (f) {
            offs.push(off);
            view.setUint32(off, 0x04034b50, true); view.setUint16(off + 4, 20, true);
            view.setUint32(off + 14, f.crc, true); view.setUint32(off + 18, f.db.length, true);
            view.setUint32(off + 22, f.db.length, true); view.setUint16(off + 26, f.nb.length, true);
            out.set(f.nb, off + 30); out.set(f.db, off + 30 + f.nb.length);
            off += 30 + f.nb.length + f.db.length;
        });
        const cdStart = off;
        files.forEach(function (f, i) {
            view.setUint32(off, 0x02014b50, true); view.setUint16(off + 4, 20, true); view.setUint16(off + 6, 20, true);
            view.setUint32(off + 16, f.crc, true); view.setUint32(off + 20, f.db.length, true);
            view.setUint32(off + 24, f.db.length, true); view.setUint16(off + 28, f.nb.length, true);
            view.setUint32(off + 42, offs[i], true); out.set(f.nb, off + 46);
            off += 46 + f.nb.length;
        });
        view.setUint32(off, 0x06054b50, true); view.setUint16(off + 8, files.length, true);
        view.setUint16(off + 10, files.length, true); view.setUint32(off + 12, off - cdStart, true);
        view.setUint32(off + 16, cdStart, true);
        return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }

    function openWhatsApp(message, delaySameTabFallback) {
        const url = 'https://wa.me/' +
            CONFIG.whatsappNumber +
            '?text=' +
            encodeURIComponent(message);

        const whatsappWindow = window.open(url, '_blank');

        if (whatsappWindow) {
            whatsappWindow.opener = null;
        } else if (delaySameTabFallback) {
            window.setTimeout(function () { window.location.assign(url); }, 350);
        } else {
            window.location.assign(url);
        }
    }

    function showNotice(message, type) {
        const notice = document.getElementById('cart-notice');

        if (!notice) return;

        notice.textContent = message;
        notice.className = 'cart-notice' + (type ? ' is-' + type : '');
    }

    function updateCartFooterYear() {
        const yearElement = document.getElementById('cart-footer-year');

        if (yearElement) {
            yearElement.textContent = String(new Date().getFullYear());
        }
    }

    function initCartPage() {
        const itemsContainer = document.getElementById('cart-items');

        if (!itemsContainer) {
            return;
        }

        const catalogueRow = document.getElementById('cart-catalogue-row');
        const catalogueAddButton = document.getElementById('cart-page-add-button');
        const catalogueFeedback = document.getElementById('cart-page-add-feedback');

        if (catalogueRow && window.RajCatalogue && typeof window.RajCatalogue.attachRow === 'function') {
            window.RajCatalogue.attachRow(catalogueRow);
        }

        if (catalogueAddButton) {
            catalogueAddButton.disabled = false;
            catalogueAddButton.addEventListener('click', function () {
                if (!catalogueRow) return;

                const compositionEl = catalogueRow.querySelector('[data-field="composition"]');
                const quantityEl = catalogueRow.querySelector('[data-field="quantity"]');
                const unitEl = catalogueRow.querySelector('[data-field="unit"]');
                const remarksEl = catalogueRow.querySelector('[data-field="remarks"]');

                const composition = compositionEl ? compositionEl.value.trim() : '';
                const quantity = quantityEl ? quantityEl.value.trim() : '';
                const unit = unitEl ? unitEl.value : '';
                const validQuantity = /^[1-9]\d*$/.test(quantity) && Number.isSafeInteger(Number(quantity));
                const validUnit = CONFIG.allowedUnits.indexOf(unit) !== -1;

                if (!composition || !validQuantity || !validUnit) {
                    showNotice('Enter a medicine, a valid quantity and a unit before adding it.', 'error');

                    if (!composition && compositionEl) compositionEl.focus();
                    else if (!validQuantity && quantityEl) quantityEl.focus();
                    else if (!validUnit && unitEl) unitEl.focus();

                    return;
                }

                const selectedProduct = window.RajCatalogue &&
                    typeof window.RajCatalogue.getRowSelection === 'function'
                    ? window.RajCatalogue.getRowSelection(catalogueRow)
                    : catalogueRow._selectedCatalogueProduct || null;

                const result = addItem({
                    composition: composition,
                    quantity: quantity,
                    unit: unit,
                    remarks: remarksEl ? remarksEl.value : '',
                    product: selectedProduct
                });

                if (!result || !result.ok) {
                    showNotice(result && result.error ? result.error : 'This medicine could not be added. Please check the details.', 'error');
                    return;
                }

                if (compositionEl) compositionEl.value = '';
                if (quantityEl) quantityEl.value = '';
                if (unitEl) unitEl.value = '';
                if (remarksEl) remarksEl.value = '';

                if (window.RajCatalogue && typeof window.RajCatalogue.clearRowSelection === 'function') {
                    window.RajCatalogue.clearRowSelection(catalogueRow);
                }

                if (catalogueFeedback) {
                    catalogueFeedback.textContent = result.persisted
                        ? 'Medicine added to cart.'
                        : 'Added for this visit only; browser storage is unavailable.';
                }

                showNotice(
                    result.persisted
                        ? 'Medicine added to your cart.'
                        : 'Medicine added for this visit, but it may not remain after a refresh.',
                    result.persisted ? 'success' : 'error'
                );
            });
        }
        const businessNameInput = document.getElementById('cart-business-name');
        const clearButton = document.getElementById('cart-clear-button');
        const whatsappButton = document.getElementById('cart-whatsapp-button');

        if (businessNameInput) {
            const initialBusinessName = getBusinessName();
            businessNameInput.value = initialBusinessName;
            syncBusinessNameDisplay(initialBusinessName);
            businessNameInput.addEventListener('input', function () {
                setBusinessName(businessNameInput.value);
            });
        }

        itemsContainer.addEventListener('click', function (event) {
            const button = event.target.closest('[data-remove-item]');

            if (!button || !itemsContainer.contains(button)) {
                return;
            }

            const itemName = button.dataset.itemName || 'Medicine';
            const removed = removeItem(button.dataset.removeItem);

            if (removed) {
                showNotice(itemName + ' removed from your cart.', 'success');
            }
        });

        if (clearButton) {
            clearButton.addEventListener('click', function () {
                const items = getItems();

                if (!items.length) return;

                const confirmed = window.confirm(
                    'Are you sure you want to remove all medicines from your cart?'
                );

                if (confirmed) {
                    clearCart();
                    showNotice('Your cart has been cleared.', 'success');
                }
            });
        }

        if (whatsappButton) {
            whatsappButton.addEventListener('click', function () {
                const items = getItems();

                if (!items.length) {
                    showNotice('Your cart is empty. Add a medicine before submitting an enquiry.', 'error');
                    return;
                }

                const businessName = businessNameInput
                    ? cleanText(businessNameInput.value, 120)
                    : '';

                if (items.length > 10) {
                    const blob = buildCartWorkbookBlob(businessName, items);
                    const dlUrl = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = dlUrl;
                    a.download = 'Raj-Agencies-Order-Enquiry.xlsx';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.setTimeout(function () { URL.revokeObjectURL(dlUrl); }, 10000);
                    const greeting = [
                        'Hello Raj Agencies,',
                        businessName ? ('\nBusiness Name: ' + businessName) : '',
                        '\nPlease find attached the Excel sheet containing our ' + items.length + ' generic medicine requirements.',
                        '\nKindly review and confirm availability and applicable pricing.\n\nThank you.'
                    ].filter(Boolean).join('');
                    showNotice('Downloaded Raj-Agencies-Order-Enquiry.xlsx for ' + items.length + ' items. Attach it in WhatsApp.', 'success');
                    openWhatsApp(greeting, true);
                    return;
                }

                const message = buildWhatsAppMessage(businessName, items);
                openWhatsApp(message);
            });
        }

        renderCartPage();
    }


    document.addEventListener('click', function (event) {
        const link = event.target.closest('a[href^="index.html"]');
        if (!link) return;
        try { window.sessionStorage.setItem('rajSkipIntroOnce', '1'); } catch (error) {}

        try {
            const referrer = new URL(document.referrer);
            if (!link.hash && referrer.origin === window.location.origin && /^\/(index\.html?)?$/.test(referrer.pathname)) {
                event.preventDefault();
                window.history.back();
            }
        } catch (error) {
            // Direct visits to cart.html use the normal homepage link.
        }
    });
    // Keep the cart synchronised when another tab changes localStorage.
    window.addEventListener('storage', function (event) {
        if (event.key === CONFIG.storageKey) {
            memoryItems = readItems();
            notifyCartChanged(memoryItems);
        } else if (event.key === CONFIG.businessNameKey) {
            syncBusinessNameDisplay(getBusinessName());
        }
    });

    // Public API used later by the main medicine enquiry form.
    window.RajCart = Object.freeze({
        addItem: addItem,
        removeItem: removeItem,
        clear: clearCart,
        getItems: getItems,
        getCount: getCount,
        render: renderCartPage,
        getBusinessName: getBusinessName,
        setBusinessName: setBusinessName
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCartPage);
    } else {
        initCartPage();
    }

})(window, document);

