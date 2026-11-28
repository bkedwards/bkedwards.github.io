/** Contact component: section-owned interactions. */
Portfolio.register("contact", () => {
    // Preserve the original public EmailJS configuration; no SDK or request until submit.
    const emailConfig = PortfolioConfig.email;
    const form = document.getElementById('contact-form');
    const submit = document.getElementById('contact-submit');
    const formStatus = document.getElementById('contact-status');
    submit.disabled = false;
    let sending = false;
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (sending || !form.reportValidity())
            return;
        // This hidden field catches basic bots. A real visitor never sees or fills it.
        if (form.elements.website.value)
            return;
        sending = true;
        submit.disabled = true;
        submit.textContent = 'Sending…';
        formStatus.textContent = '';
        formStatus.className = '';
        const body = new FormData();
        for (const key of ['name', 'email', 'message'])
            body.append(key, form.elements[key].value.trim());
        for (const [key, value] of Object.entries(emailConfig))
            body.append(key, value);
        // Stop waiting after 15 seconds so a stalled network does not lock the form.
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        try {
            const response = await fetch('https://api.emailjs.com/api/v1.0/email/send-form', { method: 'POST', body, signal: controller.signal });
            if (!response.ok)
                throw new Error('Delivery failed');
            formStatus.textContent = 'Message sent. Thanks for reaching out!';
            formStatus.className = 'is-success';
            form.reset();
        }
        catch (error) {
            formStatus.textContent = error.name === 'AbortError'
                ? 'Delivery could not be confirmed. Please wait before retrying, or connect on LinkedIn.'
                : 'Your message could not be sent. Your text is still here. Try again or connect on LinkedIn.';
            formStatus.className = 'is-error';
        }
        finally {
            clearTimeout(timeout);
            sending = false;
            submit.disabled = false;
            submit.textContent = 'Send message';
        }
    });
    const cube = document.querySelector('.technology-stage');
    // Pause the rotating technology cube while it is away from the viewport.
    new IntersectionObserver(([entry]) => {
        cube.classList.toggle('is-visible', entry.isIntersecting);
    }).observe(cube);
});
