# School Portal MVP - Setup Instructions

## Overview

This is a modern school portal application built with Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, and Supabase. It features:

- Email-restricted authentication (@ggh.goe.go.kr only)
- 2D SVG-based interactive school map
- Room reservation system with double-booking prevention
- Teacher presence tracking

## Prerequisites

- Node.js 20+ installed
- A Supabase account (free tier works fine)

## Setup Steps

### 1. Supabase Configuration

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API
3. Copy your `Project URL` and `anon public` key

### 2. Environment Variables

Update the `.env.local` file with your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Database Setup

1. Go to your Supabase project's SQL Editor
2. Copy and paste the entire contents of `database-schema.sql`
3. Run the SQL script

This will create:
- `rooms` table with sample data
- `room_reservations` table for bookings
- `teacher_presence` table for tracking teachers
- Row Level Security policies
- Sample room data

### 4. Configure Email Authentication

In your Supabase project:

1. Go to Authentication > Providers
2. Enable Email provider
3. Disable email confirmations for development (optional):
   - Go to Authentication > Settings
   - Uncheck "Enable email confirmations"

### 5. Install Dependencies & Run

```bash
npm install
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

## Usage

### Creating an Account

1. Navigate to `/login`
2. Click "Sign up"
3. Enter an email ending with `@ggh.goe.go.kr`
4. Create a password
5. Check your email for confirmation (if enabled)

### Making Room Reservations

1. After logging in, you'll see the school map
2. Use the floor selector to switch between floors
3. Click on any room to:
   - View existing reservations
   - Check availability
   - Make a new reservation
4. Fill in the date, time, and optional purpose
5. Click "Reserve Room"

### Room Types

- **Blue rooms**: Classrooms
- **Purple rooms**: Special rooms (Science Lab, Art Room, etc.)
- **Green rooms**: Teacher rooms

## Project Structure

```
app/
  ├── app/              # Protected dashboard route
  │   └── page.tsx      # Main dashboard with school map
  ├── auth/             # Auth callback handling
  ├── login/            # Login & signup page
  ├── unauthorized/     # Access denied page
  └── layout.tsx        # Root layout

components/
  ├── ui/               # shadcn/ui components
  ├── school-map.tsx    # 2D SVG school map
  └── room-reservation-dialog.tsx  # Reservation modal

lib/
  ├── supabase/         # Supabase client configs
  │   ├── client.ts     # Browser client
  │   ├── server.ts     # Server client
  │   └── middleware.ts # Auth middleware
  └── utils.ts          # Utility functions

middleware.ts           # Next.js middleware for auth
database-schema.sql     # Database initialization script
```

## Key Features

### Authentication

- Email/password authentication via Supabase Auth
- Email restriction: only `@ggh.goe.go.kr` addresses allowed
- Protected routes under `/app/*`
- Automatic redirect to login if unauthorized

### School Map

- 2D SVG-based floor plan
- Interactive clickable rooms
- Floor selector (1st & 2nd floor)
- Color-coded room types
- Responsive design

### Room Reservations

- View upcoming reservations for each room
- Check real-time availability
- Create new reservations with:
  - Date selection
  - Time range (start/end)
  - Optional purpose field
- Double-booking prevention
- User-specific reservations (tracked by email)

### Database Security

- Row Level Security (RLS) enabled
- Public read access for rooms and reservations
- Authenticated users can create reservations
- Users can only modify/delete their own reservations

## Customization

### Adding More Rooms

Edit [components/school-map.tsx](components/school-map.tsx) and update the `ROOMS` array:

```typescript
const ROOMS: Room[] = [
  {
    id: '11',
    name: 'New Room',
    floor: 1,
    room_type: 'classroom',
    capacity: 30,
    x: 100,    // X position in SVG
    y: 100,    // Y position in SVG
    width: 90,
    height: 70
  },
  // ... more rooms
]
```

### Changing Email Domain

Update [middleware.ts:21](middleware.ts#L21):

```typescript
if (!user.email?.endsWith('@your-domain.com')) {
  // ...
}
```

And [app/login/page.tsx:19](app/login/page.tsx#L19):

```typescript
const validateEmail = (email: string) => {
  return email.endsWith('@your-domain.com')
}
```

## Troubleshooting

### "Invalid credentials" error

- Make sure you've created an account first
- Check that your email ends with `@ggh.goe.go.kr`
- Verify Supabase credentials in `.env.local`

### Database errors

- Ensure you've run the `database-schema.sql` script
- Check RLS policies are enabled
- Verify your Supabase anon key has the correct permissions

### Middleware redirect loop

- Clear browser cookies for localhost
- Check `.env.local` has correct Supabase credentials
- Restart the dev server

## Next Steps

Potential enhancements:

1. **3D Map**: Replace SVG with react-three-fiber for 3D visualization
2. **Teacher Presence**: Add UI to show which teachers are present
3. **Calendar View**: Add a calendar component to view all reservations
4. **Notifications**: Email notifications for reservation confirmations
5. **Admin Panel**: Manage rooms, users, and reservations
6. **Mobile App**: React Native version for mobile access

## Support

For issues or questions, refer to:
- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)
