/** Header component: section-owned interactions. */
Portfolio.register("header", () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const navigation = document.getElementById('main-nav');
    // On small screens, the icon button expands these same navigation links.
    menuToggle.addEventListener('click', () => {
        const expanded = menuToggle.getAttribute('aria-expanded') !== 'true';
        menuToggle.setAttribute('aria-expanded', String(expanded));
        menuToggle.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
        navigation.classList.toggle('is-open', expanded);
    });
    navigation.addEventListener('click', (event) => {
        if (!event.target.closest('a'))
            return;
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation');
        navigation.classList.remove('is-open');
    });
    // The shell keeps its original height while the header shrinks, avoiding a page jump.
    const header = document.querySelector('.site-header');
    let headerFrame = 0;
    function updateHeader() {
        headerFrame = 0;
        const compact = header.classList.contains('is-compact');
        header.classList.toggle('is-compact', compact ? window.scrollY > 8 : window.scrollY > 32);
    }
    window.addEventListener('scroll', () => {
        if (!headerFrame)
            headerFrame = requestAnimationFrame(updateHeader);
    }, { passive: true });
    window.addEventListener('pageshow', updateHeader);
    updateHeader();
    const navLinks = [...document.querySelectorAll('#main-nav a')];
    const sections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
    let navFrame = 0;
    function updateNavigation() {
        navFrame = 0;
        let active = 0;
        sections.forEach((section, index) => { if (section.getBoundingClientRect().top <= 150)
            active = index; });
        // At the bottom, mark the final section active even if its top is far above.
        if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4)
            active = sections.length - 1;
        navLinks.forEach((link, index) => {
            if (index === active)
                link.setAttribute('aria-current', 'location');
            else
                link.removeAttribute('aria-current');
        });
    }
    window.addEventListener('scroll', () => { if (!navFrame)
        navFrame = requestAnimationFrame(updateNavigation); }, { passive: true });
    window.addEventListener('resize', updateNavigation);
    window.addEventListener('pageshow', updateNavigation);
    updateNavigation();
    document.addEventListener('keydown', event => {
        const menu = document.getElementById('main-nav');
        if (event.key === 'Escape' && menu.classList.contains('is-open')) {
            menu.classList.remove('is-open');
            const toggle = document.querySelector('.menu-toggle');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', 'Open navigation');
            toggle.focus();
        }
    });
});
