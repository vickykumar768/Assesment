# Assumptions

## Authentication
1. **Mock authentication only** — The login mechanism uses GET requests to JSON Server to look up users by email. No real JWT validation or password hashing is performed. In production, this would be replaced with a proper auth backend.
2. **Session storage** — JWT tokens are stored in `sessionStorage` for security. Tokens persist only within the current browser tab/session and are cleared on tab close.
3. **Token expiry** — Mock tokens have a far-future expiration (`9999999999999`). In production, tokens would have short-lived expiry with refresh token rotation.

## API & Backend
4. **JSON Server limitations** — JSON Server does not support real authentication, filtering by nested objects, or transactions. All queries are simple REST operations.
5. **Single-user demo** — The app assumes a single user is logged in at a time per browser session.
6. **No pagination** — Survey lists and response tables don't implement pagination. For large datasets, server-side pagination would be needed.

## Forms & Validation
7. **Client-side only** — All form validation is performed on the client. In production, server-side validation would also be required.
8. **Question limits** — Maximum 50 questions per survey, maximum 20 options per question. These are arbitrary limits for the demo.
9. **No file uploads** — The survey builder supports text, multiple choice, and checkbox question types only.

## Dashboard & Charts
10. **First survey auto-selected** — The dashboard loads analytics for the first survey by default.
11. **D3.js rendering** — Charts are rendered directly with D3.js manipulating the DOM. They re-render fully on data changes rather than using incremental updates.
12. **Browser compatibility** — Charts use `ResizeObserver` which requires modern browsers (Chrome 64+, Firefox 69+, Safari 13.1+).





## Deployment
18. **Development mode** — The app is configured for development with `ng serve`. For production deployment, use `ng build --configuration=production`.
19. **API URL** — The API base URL (`http://localhost:3000`) is configured via environment files and an injection token.
