# Cloudflare Workers Chat Demo

[cloudflarebutton]

A production-ready full-stack chat application built with Cloudflare Workers, Durable Objects for scalable entity storage (users and chat boards), and a modern React frontend with Shadcn UI, Tailwind CSS, and TanStack Query.

This template demonstrates a multi-tenant architecture using a single Durable Object namespace for efficient storage and indexing of users and chats. Messages are stored per chat board with real-time capabilities via optimistic updates.

## Key Features

- **Scalable Entity Storage**: One Durable Object per user/chat with prefix-based indexes for listing.
- **Type-Safe API**: Shared types between frontend and worker, powered by Hono routing.
- **Modern UI**: Shadcn components, Tailwind CSS (New York style), dark/light theme support.
- **Data Seeding**: Mock users, chats, and messages auto-populate on first run.
- **CRUD Operations**: Create, list, update, delete users/chats/messages with pagination.
- **Error Handling**: Client-side error reporting and boundaries.
- **Performance Optimized**: CAS (Compare-And-Swap) for concurrent writes, transactions for indexes.
- **Development Ready**: Hot reload, type generation, Bun scripts.

## Tech Stack

- **Backend**: Cloudflare Workers, Durable Objects, Hono
- **Frontend**: React 18, TypeScript, Vite, TanStack Query, React Router
- **UI**: Shadcn/UI, Tailwind CSS, Lucide Icons, Sonner Toasts
- **State/Data**: Immer, Zustand (ready for use), Framer Motion
- **Tools**: Bun, Wrangler, ESLint, TypeScript 5

## Quick Start

1. **Prerequisites**:
   - [Bun](https://bun.sh/) installed
   - [Cloudflare CLI (Wrangler)](https://developers.cloudflare.com/workers/wrangler/install-and-update/) logged in: `wrangler login`

2. **Clone & Install**:
   ```bash
   git clone <your-repo-url>
   cd civic-cast-buv3ywsmad9z-f7xmaw2m
   bun install
   ```

3. **Generate Types** (from `wrangler.jsonc`):
   ```bash
   bun run cf-typegen
   ```

4. **Development**:
   ```bash
   bun run dev
   ```
   - Frontend: http://localhost:3000
   - API: http://localhost:3000/api/health

## Usage Examples

### API Endpoints (via Hono in `worker/user-routes.ts`)

- `GET /api/users` - List users (paginated)
- `POST /api/users` - `{ "name": "Alice" }`
- `GET /api/chats` - List chats
- `POST /api/chats` - `{ "title": "General" }`
- `GET /api/chats/:chatId/messages` - List messages
- `POST /api/chats/:chatId/messages` - `{ "userId": "u1", "text": "Hello" }`
- `DELETE /api/users/:id` - Delete user

Frontend uses `api-client.ts` for type-safe fetches.

### Customization

- **Extend Entities**: Add to `worker/entities.ts` (see `UserEntity`, `ChatBoardEntity`).
- **Add Routes**: Extend `worker/user-routes.ts`.
- **UI Pages**: Replace `src/pages/HomePage.tsx`, add routes in `src/main.tsx`.
- **Sidebar**: Customize `src/components/app-sidebar.tsx`.
- **Theme**: Toggle via `ThemeToggle`.

## Development

- **Hot Reload**: `bun run dev` (Vite + Worker proxy).
- **Lint**: `bun run lint`
- **Type Check**: Included in `dev`.
- **Preview**: `bun run preview`
- **Add Shadcn Components**:
  ```bash
  npx shadcn@latest add <component>
  ```

**File Structure**:
```
├── shared/          # Shared types & mocks
├── src/             # React app
├── worker/          # Cloudflare Worker (DO NOT modify `index.ts`, `core-utils.ts`)
├── wrangler.jsonc   # DO config
└── package.json     # Bun scripts
```

## Deployment

1. **Build**:
   ```bash
   bun run build
   ```

2. **Deploy to Cloudflare**:
   ```bash
   bun run deploy
   ```
   Or use the button below:

   [cloudflarebutton]

3. **Custom Domain**: Update `wrangler.jsonc` and run `wrangler deploy`.

**Migrations**: Auto-handled via `wrangler.jsonc` (SQLite DO storage).

## Environment Variables

None required (uses DO storage). Add via `wrangler.toml` if needed.

## Contributing

1. Fork & clone.
2. `bun install && bun run cf-typegen`.
3. Make changes, test with `bun run dev`.
4. PR to `main`.

## License

MIT. See [LICENSE](LICENSE) for details.