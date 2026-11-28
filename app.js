/** Registers independent components; initializes them after the static DOM is ready. */
window.Portfolio = (() => {
    // Each section registers an initializer without sharing its private variables.
    const components = new Map();
    function register(name, initialize) {
        if (components.has(name))
            throw new Error(`Duplicate component: ${name}`);
        components.set(name, initialize);
    }
    // Deferred scripts register before the document reaches this event.
    document.addEventListener('DOMContentLoaded', () => {
        for (const [name, initialize] of components) {
            try {
                initialize();
            }
            catch (error) {
                // A renderer failure must not disable unrelated navigation or the form.
                console.error(`Unable to initialize ${name}`, error);
            }
        }
        // Interactive controls stay hidden until their supporting JavaScript is ready.
        document.querySelectorAll('.js-only').forEach(element => { element.hidden = false; });
    }, { once: true });
    return Object.freeze({ register });
})();
