# Rabbit Hole implementation contract

Stack: Next.js App Router, TypeScript, React, plain CSS, lucide-react, PostgreSQL via pg with persistent PGlite fallback. Shared types src/lib/types.ts. All API responses JSON; errors {error:string} and appropriate status. Browser ownership via secure random httpOnly cookie. Never return owner credentials. Cross-origin mutation protection. Public maps readable by anyone; private maps and all writes owner-only. Seed maps public, immutable to visitors; remix to edit.

GET /api/maps?scope=discover|mine&q=text&category=Science returns {maps:MapSummary[]}. Discover only public. Mine returns session-owned. Filter optional. Limit 60.
POST /api/maps body {title,description?,category?} returns {map:TopicMap}, root node automatically created. Private initially.
GET /api/maps/:id returns {map:TopicMap}.
PATCH /api/maps/:id body {title?,description?,category?,isPublic?} returns {map:TopicMap}.
DELETE /api/maps/:id returns {ok:true}.
POST /api/maps/:id/remix returns {map:TopicMap}, copies visible map, private owned copy.
POST /api/maps/:id/nodes body {parentId,title,description?,sourceUrl?,x?,y?} returns {map:TopicMap}.
PATCH /api/maps/:id/nodes/:nodeId body {title?,description?,sourceUrl?,x?,y?} returns {map:TopicMap}.
DELETE /api/maps/:id/nodes/:nodeId removes branch descendants; cannot delete root; returns {map:TopicMap}.
GET /api/suggestions?q=topic returns {suggestions:TopicSuggestion[]}; real Wikipedia search, graceful explicit service failure, no fabricated results.
GET /api/health returns {ok:true,database:"pglite"|"postgres"}.

UI owns src/app/page.tsx, src/app/layout.tsx, src/app/globals.css, src/app/map/[id]/page.tsx and src/components/**. API agent owns src/app/api/**, src/lib/** except types.ts, migrations/**. Testing/docs agent owns tests/**, README.md, docs/**, .github/**, Dockerfile and compose.yaml. Root owns config/package and integration.

Product: elegant light ivory editorial science-exploration app, orange accent, very dark green text, serif headings; real interactive node canvas, discovery gallery, category filtering, new-map dialog, source detail sidebar, add branch, Wikipedia suggestions, publish/unpublish, remix, share/copy link. No claims of AI generation. Guest ownership UX explains saved in this browser, no account sync yet. Public link is local until deployed.
