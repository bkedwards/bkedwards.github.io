/** Footer component: section-owned interactions. */
Portfolio.register("footer", () => {
    const themeButton = document.querySelector('.theme-toggle');
    // The label describes the theme the button will switch to next.
    function updateThemeLabel() {
        const light = document.documentElement.classList.contains('light-theme');
        themeButton.setAttribute('aria-pressed', String(light));
        themeButton.querySelector('.theme-label').textContent = light ? 'Dark theme' : 'Light theme';
    }
    themeButton.addEventListener('click', () => {
        const light = document.documentElement.classList.toggle('light-theme');
        // The theme still works for this visit if browser storage is blocked.
        try {
            localStorage.setItem('theme', light ? 'light' : 'dark');
        }
        catch { /* Theme still works without persistence. */ }
        updateThemeLabel();
        window.dispatchEvent(new Event('portfolio:theme'));
    });
    updateThemeLabel();
});
