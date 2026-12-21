# DevPocket

Zero-dependency offline developer workbench built with plain ES modules for CLI and Android WebView.

## Implemented Utilities

- `src/core/codec.js`: UTF-8, CRC-32, Base64/Base64URL, JSON formatter/diff, Unix timestamp converter
- `src/core/hash.js`: FIPS 180-4 SHA-256, RFC 4231 HMAC-SHA256, constant-time comparator
- `src/core/jwt.js`: Offline JWT decoder, `nbf`/`exp` claim validator, HS256 signer & verifier
- `src/core/cron.js`: 5/6-field cron parser, alias expansion, UTC run forecaster & descriptions
- `src/core/regex.js`: Safe global regex evaluator with zero-width infinite-loop guard
- `src/core/url.js`: Query string inspector/builder and IPv4 CIDR calculator

## Running Tests

```bash
npm test
```
