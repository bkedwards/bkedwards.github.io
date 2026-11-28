/** About component: section-owned interactions. */
Portfolio.register("about", () => {
    const tabs = [...document.querySelectorAll('.about-copy [role="tab"]')];
    const topics = ['01 / Introduction', '02 / About', '03 / Passions', '04 / Hobbies'];
    const captions = ['I like seeing how systems mesh together.', 'Where I got started.', 'Things that keep me curious.', 'Life beyond the screen.'];
    const editions = ['The bigger picture', 'The Carolina chapter', 'The creative process', 'The off-ice edit'];
    // Keep the selected tab, its text panel, and the model caption in sync.
    function selectTab(tab) {
        tabs.forEach((item, index) => {
            const selected = item === tab;
            item.setAttribute('aria-selected', String(selected));
            item.tabIndex = selected ? 0 : -1;
            document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
            if (selected) {
                document.getElementById('figure-topic').textContent = topics[index];
                document.getElementById('figure-caption').textContent = captions[index];
                document.querySelector('.figure-heading span:last-child').textContent = editions[index];
                window.dispatchEvent(new CustomEvent('portfolio:panel', { detail: { index } }));
            }
        });
    }
    // Arrow keys move within the tab list; Home and End jump to its ends.
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => selectTab(tab));
        tab.addEventListener('keydown', (event) => {
            let next;
            if (event.key === 'ArrowRight')
                next = (index + 1) % tabs.length;
            if (event.key === 'ArrowLeft')
                next = (index - 1 + tabs.length) % tabs.length;
            if (event.key === 'Home')
                next = 0;
            if (event.key === 'End')
                next = tabs.length - 1;
            if (next === undefined)
                return;
            event.preventDefault();
            selectTab(tabs[next]);
            tabs[next].focus();
        });
    });
});
