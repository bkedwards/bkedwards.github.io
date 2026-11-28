# Contact page

The Contact section has social links, a small rotating technology cube, and a message form.

## Files

- `components/contact/contact.html` contains the social SVG icons and form fields.
- `components/contact/contact.css` styles the two-column layout, form, and cube.
- `components/contact/contact.js` validates and sends the form, reports status, and pauses the cube when it is off screen.
- `config.js` contains the EmailJS service ID, template ID, and public key used by the browser request.

## Form submission

The browser first checks the required name, email, and message fields. A hidden honeypot field catches basic bots. On submission, the script sends a `FormData` request directly to EmailJS without loading a separate SDK. An `AbortController` stops waiting after 15 seconds. The form reports success or failure with a live status message and keeps the entered text if sending fails.

The EmailJS key here is public because it is sent from the browser. A value in a static site's `.env` file would still need to be included in browser code to work, so it would not become private. Never put server credentials or private keys in this repository.

## Technology cube

The cube is CSS 3D, with one locally stored technology icon on each face. Its animation starts only while the Contact section is visible and stops when it leaves the screen. Reduced-motion mode uses a fixed view instead of rotating it.
