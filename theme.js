// Run before CSS to avoid flashing the wrong stored theme.
(() => {
    try {
        document.documentElement.classList.toggle('light-theme', localStorage.getItem('theme') === 'light');
    }
    catch { /* Storage can be unavailable in private or local-file contexts. */ }
})();
