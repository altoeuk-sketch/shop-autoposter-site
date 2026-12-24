# Shop App Autoposter for Shopify

Software-only marketing website for Shop App Autoposter for Shopify, sold by Kevin Burgess trading as ALTOE.

This site sells the Windows desktop app and the Chrome extension. Both use the same licence. It does not list physical products.

## Pages

- `/` Home, features, how it works, FAQ
- `/pricing` Plan and Subscribe button
- `/terms` Terms of Service
- `/privacy` Privacy Policy
- `/refund` Refund Policy
- `/contact` Contact
- `/thanks` Licence key after checkout

Static files live in `public/`.

## Render

This repo is a Render static site.

- Service name: `shop-autoposter`
- Build command: `npm run build`
- Publish directory: `public`

`render.yaml` defines that static site and rewrites `/pricing`, `/terms`, `/privacy`, `/refund`, `/contact`, and `/thanks` to each page's `index.html`.

## Local preview

```bash
npm start
```

Then open `http://127.0.0.1:3000/pricing` and the other clean URLs. The server binds to `0.0.0.0` and uses `PORT` when it is set. It rejects protocol-relative redirects and malformed request paths.
