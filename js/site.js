/* Aspen Jordan Johnson — adapted from Xingjian Bai’s site.js.
   Load once at the end of the body or with defer. */
(() => {
    'use strict';
    const root = document.documentElement;
    const theme = document.querySelector('[data-theme-toggle]');
    function applyTheme(value) {
        const light = value === 'light';
        root.dataset.theme = light ? 'light' : 'dark';
        if (!theme) return;
        theme.textContent = light ? '☾' : '☀';
        theme.title = light ? 'Switch to dark mode' : 'Switch to light mode';
        theme.setAttribute('aria-label', theme.title);
    }
    let saved = 'dark';
    try {
        saved = localStorage.getItem('portfolio-theme') || localStorage.getItem('theme');
    } catch { /* Storage may be disabled. */ }
    applyTheme(saved);
    theme?.addEventListener('click', () => {
        applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
        try {
            localStorage.setItem('theme', root.dataset.theme);
            localStorage.removeItem('portfolio-theme');
        } catch { /* Keep the choice for this page. */ }
    });

    // Match the .bibtex[open] rule in site.css.
    for (const button of document.querySelectorAll('[data-bibtex-toggle]')) {
        const box = document.getElementById(button.dataset.bibtexToggle);
        if (!box) continue;
        button.setAttribute('aria-controls', box.id);
        button.setAttribute('aria-expanded', String(box.hasAttribute('open')));
        button.addEventListener('click', () => {
            button.setAttribute('aria-expanded', String(box.toggleAttribute('open')));
        });
    }

    // Optional Selected / All controls for a longer publication list.
    const filters = document.querySelector('.pub-toggle');
    const papers = document.querySelector('.pub-list');
    if (filters && papers) {
        const buttons = filters.querySelectorAll('button[data-view]');
        for (const button of buttons) {
            button.addEventListener('click', () => {
                papers.dataset.view = button.dataset.view;
                for (const item of buttons) {
                    item.classList.toggle('active', item === button);
                    item.setAttribute('aria-selected', String(item === button));
                }
            });
        }
    }

    const menu = document.querySelector('.nav-toggle');
    const list = document.getElementById('nav-list');
    if (menu && list) {
        function expand(open) {
            list.classList.toggle('open', open);
            menu.setAttribute('aria-expanded', String(open));
            menu.textContent = open ? '×' : '☰';
        }
        menu.addEventListener('click', () => expand(!list.classList.contains('open')));
        document.addEventListener('click', event => {
            if (!event.target.closest('.nav') || event.target.closest('a')) expand(false);
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && list.classList.contains('open')) {
                expand(false);
                menu.focus();
            }
        });
        window.matchMedia('(max-width: 1020px)').addEventListener('change', () => expand(false));
    }

    // Only track on-page links. Preserve the notebook's aria-current="page".
    const links = [...document.querySelectorAll('.nav a.navlink[href^="#"]')];
    const entries = links.map(link => ({
        link, section: document.getElementById(link.hash.slice(1))
    })).filter(entry => entry.section);
    if (!entries.length) return;
    const nav = document.querySelector('.nav');
    function update() {
        const offset = (nav?.offsetHeight || 64) + 24;
        const bottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
        let current = entries[0];
        for (const entry of entries) {
            if (entry.section.getBoundingClientRect().top <= offset) current = entry;
        }
        if (bottom && window.scrollY > 0) {
            current = entries.find(entry => entry.link.hash === location.hash &&
                entry.section.getBoundingClientRect().top >= offset - 10) || entries[entries.length - 1];
        }
        for (const entry of entries) {
            entry.link.classList.toggle('active', entry === current);
            if (entry === current) entry.link.setAttribute('aria-current', 'location');
            else entry.link.removeAttribute('aria-current');
        }
    }
    for (const event of ['scroll', 'resize', 'hashchange', 'pageshow', 'load']) {
        window.addEventListener(event, update, { passive: true });
    }
    update();
})();


