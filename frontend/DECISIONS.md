# Rendering Strategy Decisions

| Page | Strategy | Reason |
| --- | --- | --- |
| `/` (Landing page) | SSG (`force-static`) | Static welcome copy and navigation links that do not depend on per-request data, so pre-rendering at build time gives fastest load times. |
| `/resources` (Clinic slot catalogue) | SSR (`force-dynamic`) | Supports live search (`q`), pagination (`page`), and real-time slot availability (`isAvailable`), which must be fresh on every request. |
| `/resources/[id]` (Clinic slot detail) | ISR (`revalidate = 30`) | Individual slot metadata changes infrequently, so caching for 30 seconds balances speed with up-to-date availability. |
| `/dashboard` (Student appointments) | SSR + Client Component (`force-dynamic` + TanStack Query) | Requires per-user authentication on the server and interactive client-side TanStack Query fetching, optimistic mutations, and 409 error feedback. |
| `/staff` (Staff management) | SSR + Client Component (`force-dynamic` + Server role check) | Requires strict server-side `staff` role verification and interactive status updates. |
