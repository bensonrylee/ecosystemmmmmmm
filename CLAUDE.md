# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Development
- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Architecture

This is a Next.js 15 application using App Router architecture with React 19 and TypeScript.

### Key Directories
- `src/app/` - App Router pages and layouts
- `public/` - Static assets
- `.idx/` - Firebase Studio configuration

### Core Technologies
- **Next.js 15.4.5** with App Router and Turbopack
- **React 19.1.0** - Latest React with Server Components
- **TypeScript** with path aliases configured (@/* maps to src/*)
- **Tailwind CSS 4** - Latest version with PostCSS
- **ESLint 9** - Flat config with Next.js rules

### Firebase Studio Environment
This project runs in Firebase Studio (IDX). The environment:
- Uses Nix configuration with Node.js 20
- Has yarn, pnpm, and bun available alongside npm
- Automatically manages preview server (no manual `next dev` needed)
- Includes Firebase MCP configuration at `.idx/mcp.json`

### Development Patterns

#### Server Components by Default
All components are Server Components unless marked with 'use client'. Prefer Server Components for:
- Data fetching
- Accessing backend resources
- Keeping sensitive information on the server

#### Server Actions
Use Server Actions for mutations instead of API routes:
```typescript
async function serverAction() {
  'use server'
  // Server-side logic here
}
```

#### App Router File Conventions
- `layout.tsx` - Shared layouts
- `page.tsx` - Route pages
- `loading.tsx` - Loading UI
- `error.tsx` - Error boundaries
- `not-found.tsx` - 404 pages

### AI Development Guidelines
Extensive AI development rules are documented in `GEMINI.md`. Key points:
- Always verify environment is Firebase Studio when relevant
- Use App Router patterns, not Pages Router
- Implement Server Actions for data mutations
- Follow visual design principles with proper spacing and typography
- Run lint after code changes to catch issues early