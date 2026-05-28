# Contributing to @mystoq/seo-toolkit

Thanks for your interest! This is a small, focused library — contributions should match that scope.

## Scope

In scope:
- SEO standards (sitemap, robots, hreflang, OpenGraph, Schema.org, llms.txt)
- AI crawler awareness
- Zero-dependency, ESM-first

Out of scope:
- Visual tools (those live in separate web UIs)
- Framework-specific integrations (would be separate packages like `@mystoq/seo-toolkit-react`)
- Crawling / scraping (different problem domain)

## Development

```bash
git clone https://github.com/hartemyaakoub/seo-toolkit
cd seo-toolkit
node --test test/*.test.js
```

No build step — pure ESM.

## Standards

- All exports must be tested in `test/`
- Match existing code style (no Prettier config — just match what's there)
- Document new functions with JSDoc

## Pull requests

1. Open an issue first for non-trivial changes
2. Keep PRs small (one concern per PR)
3. Update the README if you add a new public function

## License

By contributing, you agree your contributions will be licensed under MIT.
