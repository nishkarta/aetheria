# Aetheria Monorepo

> **Private, Mindful Journaling Companion** with Zero-Knowledge Client-Side AES-256-GCM Encryption.

---

## Architecture & Monorepo Structure

Built with **Turborepo** + **pnpm workspaces** + **Next.js 15 (App Router)**:

```
aetheria/
├── apps/
│   └── web/                   # Next.js 15 App Router web client (React 19, Tailwind CSS)
│       ├── app/               # App Router pages and layouts
│       ├── tailwind.config.ts # Theme palettes (Sage, Lavender, Terracotta, Nordic)
│       └── next.config.ts     # Transpiles monorepo packages
└── packages/
    ├── core/                  # Domain models, types & AES-256-GCM WebCrypto engine
    │   ├── src/types/         # Entry, Media, and Mood interfaces
    │   ├── src/crypto/        # Client-side Zero-Knowledge AES-GCM encryption
    │   └── src/constants/     # Theme palettes and mood mappings
    ├── ui/                    # Reusable React UI component library (Tailwind + Lucide)
    │   └── src/components/    # Button, Badge, theme components
    └── config/                # Shared TypeScript compiler configurations
        └── tsconfig.base.json # Strict TS2022 / modern bundler config
```

---

## Getting Started

### Prerequisites
- Node.js >= 18.0.0
- pnpm >= 9.0.0

### Development

```bash
# Run all workspaces in parallel with hot reloading
pnpm dev

# Typecheck all packages
pnpm run typecheck

# Production build across all packages
pnpm run build
```

---

## Security Model
- **Zero-Knowledge Architecture**: The server never sees unencrypted journal entries.
- **Client-Side Derivation**: `PBKDF2` with 100,000 rounds of `SHA-256` derives a 256-bit AES key.
- **Payload Integrity**: Every payload is authenticated using `AES-GCM` with a fresh 12-byte initialization vector (`iv`) and 16-byte cryptographic `salt`.
