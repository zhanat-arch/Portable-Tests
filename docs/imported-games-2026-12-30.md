# Imported games — PortHub 1.17.32

Both original archives were supplied by the owner on 30 December 2026. Publication of both games and article 19 was explicitly authorized after readiness checks. No extra publication confirmation is required.

## Sources and changes

- Galaxy archive SHA256: 6dbe5a9a428e0f3c24e04f53f3afb3b6e2ea504091f265bb126fc9d272c1f8f2.
- Original Galaxy HTML SHA256: 7e1fc5442a6be78aa69519472d90c006144be290333f499a8420e999ba4dfc7e. Its original 26 stages, seven worlds, growth mechanics and looping transition are retained. Added RU/KK/EN/FR UI, scoped robust progress, WebGL-unavailable message and PortHub shell. No replacement game was written.
- Reef archive SHA256: e74c9575df6019fd05726e6e408c580a3e976aeec8b3d87496b190a26695dc84 (matches the source chat). Network code reconciled with the supplied project; game mechanics, campaign, adaptive runs, patrols, WebRTC and server fallback retained.
- Reef includes 319 translation keys per language plus seven help-story chapters in RU/KK/EN/FR. Added KK/FR authoring dictionaries are embedded in the single play.html, with no extra runtime dependency chain. Three.js MIT, Poly Haven CC0 and Natural Earth public-domain notices are preserved.
- Each game has an isolated same-origin iframe in its PortHub page. Shared site-ui.js runs only outside it; headers, language routes, footer/account navigation and existing site analytics remain shared. Language changes preserve a running game. Responsive height follows actual header wrapping. Both games have catalogue and homepage cards; the catalogue now has seven entries.
- Galaxy routes: /{ru,kk,en,fr}/games/galaxy-4/. Reef routes: /{ru,kk,en,fr}/games/reef-td/.
- Article authoring source: blog/development/posts/19.html. Generated articles: /{ru,kk,en,fr}/blog/development/19/. Son originated Galaxy; owner implemented it with Codex; Reef originated with the owner. No child's name, age or invented quote is included. Both games and the catalogue have contextual links.
- Eight localized game URLs were added to sitemap-pages.xml; blog pages/sitemap are generated with build-blog.mjs.
- Release is 1.17.32, including app/site-ui/cache and shared script references. Old games' mechanics and account/score modules were not changed.

## Server adapter

workers/game-api/reef-rooms.mjs adapts the supplied RAM signaling/SSE server into the existing PortHub backend at https://backend.porthub.fyi/v1/reef/. No new public port, DNS, proxy, firewall or VPN configuration was needed. Only porthub-backend was restarted. The adapter starts no second listener and persists no player photos or account data.

Preserved current production vps.mjs (including tanks and gift handlers) rather than replacing it with the stale local version. Added one import, one handler instance and an early /v1/reef/ dispatch. Rooms expire after three inactive minutes, have a 100-room cap, bounded bodies/guest commands, creation/request limits and an exact origin allowlist. Host credentials are separate from invitation IDs. SSE has keepalives/no buffering; polling fallback supports the received client. This is an invitation game transport, separate from account/friends leaderboards.

## Checks and limits

- Nine Node tests passed sequentially: blog parser/generation, four complete dictionaries and placeholders, embedded help, malformed saves, invalid resumed-map range, signaling/CORS, two-way SSE/polling and room isolation. Galaxy tests also check malformed/legacy progress, all stage/world counts, script syntax and the absence of a test renderer in shipped code.
- Existing check-game-api.mjs passed: rooms/membership, scores, expired session, Mosdoku deduplication/modes and 2048 routes. diff --check passed.
- Reef local two-tab Canvas test passed: guest heavy-tank purchase, host wave launch and matching state.
- Real public HTTPS backend/CORS/Cloudflare SSE tested with two independent browser connections for BOTH co-op and duel. Before the Pages release, prepared static files were substituted only inside that test browser at the production origin; backend requests went to the actual VPS service. This is not a physical-phone/network test. After deployment rerun tmp/check-reef-public.cjs with PORTHUB_LIVE=1 against actual public files.
- Galaxy actually rendered through software WebGL in the outer PortHub wrapper (private screenshot ../tmp/galaxy-debug.png). Repeated software-WebGL automation was too expensive/unreliable on this laptop. A separate low-CPU logic test substituted only the renderer in its test response, retaining geometry/math/mechanics: input, 26 stages, seven worlds, four languages and transition from stage 26 to loop two passed. Do not describe that logic test as hardware-WebGL/performance validation.
- Navigation harness checks four-language routes/catalogue/article/footer, mobile height, fullscreen exit, homepage cards and real WebGL-unavailable behavior. Physical phones, hardware GPU performance and full campaign completion remain untested.
- The Pages artifact is generated from explicitly tracked public files. Verify both play.html files and route stubs are present, while workers/scripts/docs/post sources/private memory and work/tmp are absent. Unrelated pre-existing untracked assets must not be added.

## Backup and rollback

Before the server change, the existing encrypted porthub-backup.service finished with Result=success and ExecMainStatus=0. Its copied database excludes gift_transfers/gift_upload_events and VACUUMs that COPY; temporary gift files are not copied and live data are not cleaned. Passwords/keys were neither changed nor copied into this repository.

Code-only rollback backup: /opt/porthub/backups/2026-12-30-import-games/vps.mjs, verified against original SHA256 6934019b83e74afc097878feffe53ca460ddb85deb6a91993e95674fa56b5fa9. reef-rooms.mjs.absent records that the module was new. Restore only vps.mjs and remove the newly installed module only after checking that marker and comparing any subsequent edits; restart only porthub-backend, then check its old API and KEDEN44 health. Do not overwrite databases, secrets or user data. Automatic code rollback was included in the installation script for a failed readiness check; readiness succeeded.

Deployed adapter SHA256: 29dbacde03f36ba490408aedc80f139f5e2caceec8f58215bc94f0897ee9eaba. Deployed vps.mjs SHA256: 9650d9e56f2f13de8b18638d86828fdadabcc0addd05ae89035c47ec89ca1533 (working-file byte hashes, potentially different from Git's normalized line endings). Server change note: /opt/SERVER-CHANGES/2026-12-30-porthub-imported-games.md.

The regular backup scans top-level app code and therefore automatically includes reef-rooms.mjs; its schedule/configuration was not changed. This is not a certification of full disaster recovery for pre-existing nested components/runtime. Frontend rollback: revert this release commit and publish through normal Pages, without force-resetting shared main. The independent backend adapter may remain harmlessly installed or be rolled back as above.

## Normal publication

Reconcile with origin/main; stage only this release, run focused tests and stage-pages --temp, inspect the artifact, commit and push HEAD:main, await the Pages workflow, then verify actual public game/article URLs on all four languages and run live navigation/network smoke. Do not claim live success from a local build or browser-only file substitution. Record actual commit/workflow results in the private project memory after publication. Stop own test browsers and preview server when finished.
