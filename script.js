/* ==========================================================================
   Планетарій «ОРІОН» — інтерактивність сайту
   Лабораторна робота №4: JavaScript для меню, галереї та форми бронювання
   ========================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initYear();
    initReveal();
    initGallery();
    initBookingForm();
});

/* 1. Липка шапка, мобільне меню та його закриття */
function initHeader() {
    const header = document.getElementById('siteHeader');
    if (!header) return;

    const toggle = header.querySelector('.nav-toggle');
    const nav = header.querySelector('.main-nav');

    const setMenuOpen = (isOpen) => {
        header.classList.toggle('nav-open', isOpen);
        toggle?.setAttribute('aria-expanded', String(isOpen));
        toggle?.setAttribute('aria-label', isOpen ? 'Закрити меню' : 'Відкрити меню');
    };

    toggle?.addEventListener('click', () => {
        setMenuOpen(!header.classList.contains('nav-open'));
    });

    nav?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
        if (header.classList.contains('nav-open') && !header.contains(event.target)) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && header.classList.contains('nav-open')) {
            setMenuOpen(false);
            toggle?.focus();
        }
    });

    const highlightHeader = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
    };

    highlightHeader();
    window.addEventListener('scroll', highlightHeader, { passive: true });
}

/* 2. Актуальний рік у підвалі */
function initYear() {
    document.querySelectorAll('[data-year]').forEach((element) => {
        element.textContent = String(new Date().getFullYear());
    });
}

/* 3. Плавна поява блоків під час прокручування */
function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!('IntersectionObserver' in window) || reduceMotion) {
        items.forEach((item) => item.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    items.forEach((item) => observer.observe(item));
}

/* 4. Фільтр галереї та модальне вікно з описом об’єкта */
function initGallery() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const cards = Array.from(document.querySelectorAll('.space-card'));
    const countElement = document.querySelector('[data-gallery-count]');

    if (!cards.length) return;

    const applyFilter = (filter) => {
        let visibleCount = 0;

        cards.forEach((card) => {
            const matches = filter === 'all' || card.dataset.category === filter;
            card.hidden = !matches;

            if (matches) {
                visibleCount += 1;
                card.style.animation = 'none';
                void card.offsetWidth;
                card.style.animation = '';
            }
        });

        if (countElement) countElement.textContent = String(visibleCount);
    };

    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            filterButtons.forEach((item) => {
                const isActive = item === button;
                item.classList.toggle('is-active', isActive);
                item.setAttribute('aria-pressed', String(isActive));
            });
            applyFilter(button.dataset.filter || 'all');
        });
    });

    const modal = document.getElementById('spaceModal');
    if (!modal) return;

    const modalArt = document.getElementById('modalArt');
    const modalCategory = document.getElementById('modalCategory');
    const modalTitle = document.getElementById('modalTitle');
    const modalDesc = document.getElementById('modalDesc');
    const modalFact = document.getElementById('modalFact');
    const closeButton = modal.querySelector('.modal-close');
    let lastFocusedCard = null;

    const openModal = (card) => {
        lastFocusedCard = card;
        modalArt.className = `modal-art art ${card.dataset.art || ''}`;
        modalCategory.textContent = card.dataset.categoryLabel || '';
        modalTitle.textContent = card.dataset.title || '';
        modalDesc.textContent = card.dataset.desc || '';
        modalFact.textContent = card.dataset.fact || '';

        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        closeButton?.focus();
    };

    const closeModal = () => {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        lastFocusedCard?.focus();
    };

    cards.forEach((card) => {
        card.addEventListener('click', () => openModal(card));
        card.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openModal(card);
            }
        });
    });

    closeButton?.addEventListener('click', closeModal);

    modal.addEventListener('click', (event) => {
        if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal.classList.contains('is-open')) {
            closeModal();
        }
    });

    modal.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab' || !modal.classList.contains('is-open')) return;

        const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
}

/* 5. Валідація форми онлайн-бронювання */
function initBookingForm() {
    const form = document.getElementById('bookingForm');
    if (!form) return;

    const successBox = document.getElementById('formSuccess');
    const successText = document.getElementById('formSuccessText');
    const dateInput = form.querySelector('#date');

    const getTodayIso = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 10);
    };

    if (dateInput) dateInput.min = getTodayIso();

    const fields = {
        name: {
            input: form.querySelector('#name'),
            validate: (value) => value.trim().length >= 2
        },
        email: {
            input: form.querySelector('#email'),
            validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
        },
        phone: {
            input: form.querySelector('#phone'),
            validate: (value) => value.trim() === '' || /^\+?[0-9\s()-]{10,18}$/.test(value.trim())
        },
        guests: {
            input: form.querySelector('#guests'),
            validate: (value) => {
                const number = Number(value);
                return Number.isInteger(number) && number >= 1 && number <= 12;
            }
        },
        session: {
            input: form.querySelector('#session'),
            validate: (value) => value !== ''
        },
        date: {
            input: form.querySelector('#date'),
            validate: (value) => {
                if (!value) return false;
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return new Date(`${value}T00:00:00`) >= today;
            }
        },
        consent: {
            input: form.querySelector('#consent'),
            validate: (value, input) => input.checked
        }
    };

    const setFieldError = (key, hasError) => {
        const input = fields[key].input;
        if (!input) return;
        const wrapper = input.closest('.field');
        wrapper?.classList.toggle('has-error', hasError);
        input.setAttribute('aria-invalid', String(hasError));
    };

    Object.entries(fields).forEach(([key, { input }]) => {
        if (!input) return;
        const eventName = ['checkbox', 'date'].includes(input.type) || input.tagName === 'SELECT' ? 'change' : 'input';
        input.addEventListener(eventName, () => {
            if (fields[key].validate(input.value, input)) {
                setFieldError(key, false);
            }
        });
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        let isValid = true;
        let firstInvalid = null;

        Object.entries(fields).forEach(([key, { input, validate }]) => {
            if (!input) return;
            const isFieldValid = validate(input.value, input);
            setFieldError(key, !isFieldValid);

            if (!isFieldValid) {
                isValid = false;
                if (!firstInvalid) firstInvalid = input;
            }
        });

        if (!isValid) {
            if (successBox) successBox.hidden = true;
            firstInvalid?.focus();
            return;
        }

        const name = fields.name.input.value.trim();
        const guests = fields.guests.input.value;
        const sessionSelect = fields.session.input;
        const sessionName = sessionSelect.options[sessionSelect.selectedIndex].text.split(' — ')[0];
        const dateText = new Date(`${fields.date.input.value}T00:00:00`).toLocaleDateString('uk-UA', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        if (successText) {
            successText.textContent = `${name}, чекаємо на вас ${dateText} на сеансі «${sessionName}». Кількість гостей: ${guests}. Ми зателефонуємо, щоб підтвердити бронювання.`;
        }

        if (successBox) {
            successBox.hidden = false;
            successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        form.reset();
        if (dateInput) dateInput.min = getTodayIso();
    });
}
