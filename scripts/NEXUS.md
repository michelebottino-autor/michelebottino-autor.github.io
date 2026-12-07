# MB NEXUS

Persistent operational entry point for michelebottino.it. No ChatGPT or Work dependency. Node.js standard library only.

## Resume from any checkout

1. Clone the official repository or update an existing clean checkout using git pull --ff-only.
2. Run `node scripts/nexus.cjs check` from its root.
3. Run `node scripts/nexus.cjs preview` to see permitted repairs.
4. Run `node scripts/nexus.cjs repair` only in a clean, authorized working tree. Review git diff, run checks again, commit and publish normally. The repair engine restores affected files if its diagnostic fails.

## Boundaries

Existing HTML catalogs are authoritative; inventory is derived, not duplicated. Never invent publication dates, translations or editorial approvals. Never remove intentional noindex flags. No passwords, tokens or private reader information belong in this public repository. No automatic push, scheduler or cloud admin panel is installed by this component.

## Current checkpoint

Inventory, diagnostics and bounded SEO repair tested locally. RSS workflow already published. Remaining: authenticated remote publication of these changes, CI integration, persistent private operations log, clean-checkout/cloud acceptance tests, administrative interface, editorial generator and reader services. Recompute current counts via check rather than relying on conversation history.
