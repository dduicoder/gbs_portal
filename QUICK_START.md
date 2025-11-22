# Quick Start Guide

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Update `.env.local` with your credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
3. Run the SQL script from `database-schema.sql` in Supabase SQL Editor

## 2. Configure Email Auth

In Supabase Dashboard:
- Go to Authentication > Providers
- Enable Email provider
- (Optional for dev) Disable email confirmations in Authentication > Settings

## 3. Run the App

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 4. Create an Account

1. Navigate to login page
2. Click "Sign up"
3. Use email: `student@ggh.goe.go.kr` (or any `@ggh.goe.go.kr` email)
4. Create a password

## 5. Use the Portal

- Switch between floors with the floor selector
- Click rooms to view/make reservations
- Fill in date, time, and purpose
- Submit reservation

That's it! 🎉

For detailed setup and customization, see [SETUP.md](SETUP.md)
