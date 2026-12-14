# Tools

- `build_theme.py`: turns `design-2` into the Shopify theme. `python -I tools/build_theme.py . <output folder>`
- `devserver.py`: local preview with Vercel's clean URLs. `python -I tools/devserver.py . 5175`
- `storetest.mjs`: checks the bag, trio, sold-out handling and form messages on the store. It never places an order or submits a form. Set `THEME=<id>` to test an unpublished theme.

Uploading the built theme is a separate, manual step. Nothing here changes the live store by itself.
