# Notes

A private notes app built with React, Vite and Supabase.

## Setup

1. Run `npm install`.
2. Create `.env.local` with your Supabase project's values (never commit this file):

   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_PUBLISHABLE_KEY=...
   ```

3. Paste `supabase/notes.sql` into the Supabase SQL Editor and run it once.
4. In Supabase, under Authentication > URL Configuration, set the Site URL to
   `http://localhost:5173` so confirmation emails link back to the app.
5. Run `npm run dev`.
