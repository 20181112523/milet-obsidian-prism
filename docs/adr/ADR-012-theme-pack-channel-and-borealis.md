# ADR-012: Ch30 Theme Pack and Borealis

Status: Accepted

Date: 2026-12-16

## Decision

1. `Ch30 themePack` is an on-demand top-level channel with a 384 KiB expression budget.
2. `themeId: classic` is the default and compiles, injects, and retains zero theme-pack bytes.
3. Built-in Borealis ships only its CSS, trusted asset bridge, client controller, and static assets.
4. External `kind: theme` DLCs provide declarative CSS and integrity-declared static files.
5. External themes cannot execute scripts, native binaries, or other executable pack content.
6. CSS and each declared file are checked before the channel injects a theme.
7. Relative CSS assets resolve through the theme asset bridge; fragment URLs such as `url(#shape)` remain CSS-local.
8. `__agPrismThemeAssetCall` serves verified `.webp`, `.png`, `.woff2`, and `.glsl` files.
9. Each asset RPC request is capped at 8 KiB and each returned file is capped at 8 MiB.
10. Asset requests require a tracked, trusted main-frame context and reject traversal, symlinks, and undeclared DLC files.
11. Channel teardown cancels deferred mounting, revokes object URLs, removes owned styles and markers, and clears globals.
12. The offline Workbench uses the same channel builder and a loopback-only static asset route.

## Consequences

- Theme code remains local to the renderer and local daemon; no public backend is introduced.
- Theme packs stay removable without changing the host application or protected user data.
- Ch30’s reserved byte budget remains independently visible in the channel registry.
