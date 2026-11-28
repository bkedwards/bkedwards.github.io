/** Projects component: section-owned interactions. */
Portfolio.register("projects", () => {
    const cards = [...document.querySelectorAll('.project-card')];
    const filters = [...document.querySelectorAll('[data-filter]')];
    const grid = document.querySelector('.projects-grid');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let filterRevision = 0;
    let gridAnimation;

    // Reveal cards only as they enter the screen, then stop observing each one.
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
        });
    }, { threshold: 0.08 });
    cards.forEach(card => {
        card.classList.add('reveal-card');
        revealObserver.observe(card);
        card.addEventListener('focusin', () => card.classList.add('is-revealed'));
    });

    async function filterProjects(button) {
        collapseDescription(expandedCard);
        // A revision number prevents an older filter animation from undoing a newer click.
        const revision = ++filterRevision;
        gridAnimation?.cancel();
        filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
        grid.setAttribute('aria-busy', 'true');
        const previousHeight = grid.getBoundingClientRect().height;

        if (!motion.matches) {
            gridAnimation = grid.animate([{ opacity: 1 }, { opacity: 0 }], {
                duration: 160, fill: 'forwards', easing: 'ease-out'
            });
            await gridAnimation.finished.catch(() => {});
        }
        if (revision !== filterRevision) return;

        let count = 0;
        cards.forEach(card => {
            card.hidden = button.dataset.filter !== 'all' && !card.dataset.category.split(' ').includes(button.dataset.filter);
            if (!card.hidden) {
                count++;
                revealObserver.observe(card);
            }
        });
        document.getElementById('project-count').textContent = `${count} project${count === 1 ? '' : 's'}`;
        gridAnimation?.cancel();
        const nextHeight = grid.getBoundingClientRect().height;
        if (!motion.matches) {
            grid.classList.add('is-filtering');
            gridAnimation = grid.animate([
                { height: `${previousHeight}px`, opacity: 0 },
                { height: `${nextHeight}px`, opacity: 1 }
            ], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
            await gridAnimation.finished.catch(() => {});
        }
        if (revision !== filterRevision) return;
        grid.classList.remove('is-filtering');
        grid.setAttribute('aria-busy', 'false');
    }
    filters.forEach(button => button.addEventListener('click', () => filterProjects(button)));

    // Descriptions expand only when needed. Keep just one card expanded at a time.
    let expandedCard = null;
    const measureDescriptions = new Map();
    function collapseDescription(card) {
        if (!card) return;
        card.querySelector('.project-description').classList.remove('is-expanded');
        const button = card.querySelector('.read-more');
        button.setAttribute('aria-expanded', 'false');
        button.textContent = 'Read more';
        if (expandedCard === card) expandedCard = null;
    }
    const descriptionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) collapseDescription(entry.target);
        });
    });
    const resizeObserver = new ResizeObserver(entries => {
        entries.forEach(entry => measureDescriptions.get(entry.target)?.());
    });
    cards.forEach(card => {
        const description = card.querySelector('.project-description');
        const button = card.querySelector('.read-more');
        description.classList.add('is-collapsible');
        let previousWidth = -1;
        // Re-measure after a card or font changes so the three-line limit stays accurate.
        function measure(force = false) {
            const width = description.clientWidth;
            if (!width || (!force && width === previousWidth)) return;
            previousWidth = width;
            const limit = parseFloat(getComputedStyle(description).lineHeight) * 3;
            const overflow = description.scrollHeight > limit + 1;
            button.hidden = !overflow;
            description.style.setProperty('--description-height', `${description.scrollHeight}px`);
            if (!overflow) collapseDescription(card);
        }
        measureDescriptions.set(card, measure);
        button.addEventListener('click', () => {
            if (expandedCard === card) return collapseDescription(card);
            collapseDescription(expandedCard);
            measure(true);
            expandedCard = card;
            description.classList.add('is-expanded');
            button.setAttribute('aria-expanded', 'true');
            button.textContent = 'Read less';
        });
        resizeObserver.observe(card);
        descriptionObserver.observe(card);
        measure();
    });
    document.fonts.ready.then(() => measureDescriptions.forEach(measure => measure(true)));
    document.addEventListener('click', event => {
        if (expandedCard && !expandedCard.contains(event.target)) collapseDescription(expandedCard);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') collapseDescription(expandedCard);
    });

    // The shine and tilt share one smoothed pointer position and stop animating at rest.
    const resetEffects = [];
    cards.forEach(card => {
        const surface = card.querySelector('.project-body');
        let frame = 0;
        let previousTime = 0;
        let x = 0, y = 0, tiltX = 0, tiltY = 0;
        let targetX = 0, targetY = 0, targetTiltX = 0, targetTiltY = 0;
        let initialized = false;

        function paint(now) {
            const delta = Math.min(now - (previousTime || now - 16), 50);
            previousTime = now;
            const ease = 1 - Math.exp(-delta / 170);
            x += (targetX - x) * ease;
            y += (targetY - y) * ease;
            tiltX += (targetTiltX - tiltX) * ease;
            tiltY += (targetTiltY - tiltY) * ease;
            card.style.setProperty('--tilt-x', `${tiltX.toFixed(3)}deg`);
            card.style.setProperty('--tilt-y', `${tiltY.toFixed(3)}deg`);
            card.style.setProperty('--border-x', `${x}px`);
            card.style.setProperty('--border-y', `${y}px`);
            surface.style.setProperty('--shine-x', `${x - surface.offsetLeft}px`);
            surface.style.setProperty('--shine-y', `${y - surface.offsetTop}px`);
            const moving = Math.abs(targetX-x) + Math.abs(targetY-y) > .15 ||
                Math.abs(targetTiltX-tiltX) + Math.abs(targetTiltY-tiltY) > .005;
            frame = moving ? requestAnimationFrame(paint) : 0;
        }
        function schedule() {
            if (!frame) { previousTime = 0; frame = requestAnimationFrame(paint); }
        }
        card.addEventListener('pointermove', event => {
            if (event.pointerType === 'touch' || motion.matches) return;
            const bounds = card.getBoundingClientRect();
            targetX = event.clientX - bounds.left;
            targetY = event.clientY - bounds.top;
            // Rotate so the corner beneath the pointer recedes instead of lifting.
            targetTiltX = -(targetY / bounds.height * 2 - 1) * 3;
            targetTiltY = (targetX / bounds.width * 2 - 1) * 3;
            if (!initialized) { x = targetX; y = targetY; initialized = true; }
            const overDescription = surface.contains(event.target);
            surface.classList.toggle('is-lit', overDescription);
            card.classList.toggle('is-lit', overDescription);
            schedule();
        });
        function reset(immediate = false) {
            targetTiltX = targetTiltY = 0;
            surface.classList.remove('is-lit');
            card.classList.remove('is-lit');
            if (immediate) {
                cancelAnimationFrame(frame); frame = 0;
                tiltX = tiltY = 0;
                card.style.setProperty('--tilt-x', '0deg');
                card.style.setProperty('--tilt-y', '0deg');
            } else schedule();
        }
        card.addEventListener('pointerleave', () => reset());
        card.addEventListener('pointercancel', () => reset());
        resetEffects.push(() => reset(true));
    });
    window.addEventListener('blur', () => resetEffects.forEach(reset => reset()));
    motion.addEventListener('change', () => {
        if (motion.matches) {
            gridAnimation?.finish();
            cards.forEach(card => card.classList.add('is-revealed'));
            resetEffects.forEach(reset => reset());
        }
    });
});
