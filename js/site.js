/* Aspen Jordan Johnson — adapted from Xingjian Bai’s site.js.
   Load once at the end of the body or with defer. */
(() => {
    'use strict';
    const root = document.documentElement;
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = 'css/portfolio-fixes.css';
    document.head.append(style);

    const projects = document.getElementById('projects');
    const placeholder = projects?.querySelector('img[src*="comingsoon" i]');
    if (placeholder) {
        const copy = projects.cloneNode(true);
        copy.querySelectorAll('h2,script,style').forEach(el => el.remove());
        if (!copy.textContent.replace(/coming soon[.!…]*/ig, '').trim() &&
            projects.querySelectorAll('img,video,iframe').length === 1) {
            const pair = document.createElement('div');
            pair.className = 'project-pair';
            pair.innerHTML = `
        <article>
            <h3>CourtSignal</h3>
            <p>I’m exploring how visual cues and haptic signals could help Deaf and hard-of-hearing athletes follow coaching instructions during play. This concept was selected for the 2026 Startup Studio seminar.</p>
        </article>
        <article>
            <h3>Basketball scouting predictor</h3>
            <p>Can a defender anticipate a player’s next move from game film? I’m exploring how computer vision and scouting data can reveal patterns in player movement and decision-making.</p>
        </article>
    `;
            const heading = projects.querySelector('h2') || document.createElement('h2');
            if (!heading.textContent) heading.textContent = 'Projects';
            projects.replaceChildren(heading, pair);
        }
    }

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
    const papers = document.querySelector('#publications .pub-list');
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
    })).filter(entry => entry.section)
      .sort((a,b) => a.section.compareDocumentPosition(b.section) & 4 ? -1 : 1);
    if (!entries.length) return;
    const nav = document.querySelector('.nav');
    function update() {
        const offset = Math.max((nav?.offsetHeight || 64) + 24,
            (parseFloat(getComputedStyle(entries[0].section).scrollMarginTop) || 0) + 3);
        const bottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
        let current = entries[0];
        for (const entry of entries) {
            if (entry.section.getBoundingClientRect().top <= offset) current = entry;
        }
        const target = entries.find(e => e.link.hash === location.hash);
        if (target && Math.abs(target.section.getBoundingClientRect().top -
            parseFloat(getComputedStyle(target.section).scrollMarginTop)) < 4) {
            current = target;
        } else if (bottom && window.scrollY > 0) {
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
    style.addEventListener('load', update);
    update();
})();

/* ==================== RESEARCH DROPDOWN ==================== */

(function () {
    const dropdown = document.querySelector('.research-dropdown');
    const toggle = document.querySelector('.dropdown-toggle');
    const menu = document.getElementById('research-menu');

    if (!dropdown || !toggle || !menu) return;

    function setDropdown(open) {
        toggle.setAttribute('aria-expanded', String(open));
        menu.hidden = !open;
    }

    // Open and close dropdown
    toggle.addEventListener('click', () => {
        setDropdown(menu.hidden);
    });

    // Close when selecting a research section
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            setDropdown(false);
        });
    });

    // Close when clicking elsewhere
    document.addEventListener('click', event => {
        if (!dropdown.contains(event.target)) {
            setDropdown(false);
        }
    });

    // Close when keyboard focus leaves the dropdown
    dropdown.addEventListener('focusout', event => {
        if (!dropdown.contains(event.relatedTarget)) {
            setDropdown(false);
        }
    });

    // Keyboard accessibility
    dropdown.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !menu.hidden) {
            event.stopPropagation();
            setDropdown(false);
            toggle.focus();
        }
    });
})();