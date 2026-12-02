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

    function openWhatsApp(message) {
        const url = 'https://wa.me/' +
            CONFIG.whatsappNumber +
            '?text=' +
            encodeURIComponent(message);

        const whatsappWindow = window.open(url, '_blank');

        if (whatsappWindow) {
            whatsappWindow.opener = null;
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

    function initCartAddMedicineForm() {
        const form = document.getElementById('cart-add-medicine-form');
        const row = document.getElementById('cart-add-row');
        const addButton = document.getElementById('cart-add-button');
        const feedback = document.getElementById('cart-add-feedback');

        if (!form || !row || !addButton) return;

        if (window.RajCatalogue && typeof window.RajCatalogue.attachRow === 'function') {
            window.RajCatalogue.attachRow(row);
        }

        const composition = row.querySelector('[data-field="composition"]');
        const quantity = row.querySelector('[data-field="quantity"]');
        const unit = row.querySelector('[data-field="unit"]');
        const remarks = row.querySelector('[data-field="remarks"]');

        function updateButton() {
            const valid = Boolean(
                composition && composition.value.trim() &&
                quantity && /^[1-9]\d*$/.test(quantity.value.trim()) &&
                Number.isSafeInteger(Number(quantity.value)) &&
                unit && CONFIG.allowedUnits.indexOf(unit.value) !== -1
            );
            addButton.disabled = !valid;
            return valid;
        }

        form.addEventListener('input', updateButton);
        form.addEventListener('change', updateButton);

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            if (!updateButton()) {
                if (feedback) feedback.textContent = 'Complete the medicine, quantity and unit fields first.';
                return;
            }

            const product = window.RajCatalogue &&
                typeof window.RajCatalogue.getRowSelection === 'function'
                ? window.RajCatalogue.getRowSelection(row)
                : null;

            const result = addItem({
                composition: composition.value.trim(),
                quantity: quantity.value.trim(),
                unit: unit.value,
                remarks: remarks ? remarks.value.trim() : '',
                product: product
            });

            if (!result.ok) {
                if (feedback) feedback.textContent = result.error;
                return;
            }

            form.reset();
            if (window.RajCatalogue && typeof window.RajCatalogue.clearRowSelection === 'function') {
                window.RajCatalogue.clearRowSelection(row);
            }
            updateButton();
            if (feedback) feedback.textContent = 'Medicine added. Your cart is saved automatically.';
            showNotice('Medicine added to your cart.', 'success');
        });

        updateButton();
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
                const validQuantity = /^[1-9]\d*$/.test(quantity);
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
            try {
                businessNameInput.value =
                    window.localStorage.getItem(CONFIG.businessNameKey) || '';
            } catch (error) {
                businessNameInput.value = '';
            }

            businessNameInput.addEventListener('input', function () {
                try {
                    window.localStorage.setItem(
                        CONFIG.businessNameKey,
                        cleanText(businessNameInput.value, 120)
                    );
                } catch (error) {
                    // Cart functionality remains available if storage is blocked.
                }
            });
        }

        itemsContainer.addEventListener('click', function (event) {
            const button = event.target.closest('[data-remove-item]');

            if (!button || !itemsContainer.contains(button)) {
                return;
            }

            const itemName = button.getAttribute('aria-label') || 'Medicine';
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
            if (referrer.origin === window.location.origin && /\/index\.html?$/.test(referrer.pathname)) {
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
        }
    });

    // Public API used later by the main medicine enquiry form.
    window.RajCart = Object.freeze({
        addItem: addItem,
        removeItem: removeItem,
        clear: clearCart,
        getItems: getItems,
        getCount: getCount,
        render: renderCartPage
    });

    initCartPage();

})(window, document);

