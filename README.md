# AniLine

App web de streaming de anime (Next.js + Supabase + NextAuth).

## Desarrollo local (PC)

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Crea tu archivo de entorno local:
   ```powershell
   Copy-Item .env.example .env.local
   ```
3. Rellena `.env.local` con tus credenciales (Supabase, Google OAuth, etc.).
4. En Google Cloud Console (OAuth), añade como URI de redirección autorizada:
   - `http://localhost:3000/api/auth/callback/google`
5. Arranca en local:
   ```bash
   npm run dev
   ```
   Abre `http://localhost:3000`.

## Despliegue en Vercel (repo)

El repo debe estar listo para Vercel (sin `.env.local` commiteado).

1. Sube el repo a GitHub.
2. En Vercel: **Add New Project** → importa el repo.
3. Configura las variables de entorno en Vercel (Project Settings → Environment Variables) con los mismos nombres que `.env.example`.
   - `NEXTAUTH_URL` = `https://tu-dominio.vercel.app` (o el dominio de Vercel)
   - `NEXT_PUBLIC_SITE_URL` = `https://tu-dominio.vercel.app`
4. En Google Cloud Console, añade también:
   - `https://tu-dominio.vercel.app/api/auth/callback/google`
5. Deploy.

## Notas

- `NEXTAUTH_URL` y `NEXT_PUBLIC_SITE_URL` cambian según el entorno (local vs Vercel); por eso se configuran por entorno y no se hardcodean.
- No subas `.env.local` ni claves al repo. Usa `.env.example` como plantilla.
- `scripts/audit-db.mjs` es una utilidad local para inspeccionar la DB; requiere `.env.local`.
