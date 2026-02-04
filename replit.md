# Replit.md - Attorney Daed Mahajane Law Office Website

## Overview

This is a professional law office website for Attorney Daed Essam Mahajane, specializing in traffic law cases in Israel. The application is a full-stack web application featuring:

- Multi-language support (Arabic, Hebrew, English) with RTL/LTR layout handling
- Appointment booking system with admin-managed available time slots
- Contact form submission and management
- Admin dashboard for managing appointments, contact requests, and availability
- File upload capabilities via Google Cloud Storage integration
- Dark/light theme switching

The target audience includes clients seeking legal services for traffic violations, court representation, license issues, and related legal matters in the Umm al-Fahm area.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with custom configuration for Replit environment
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack Query (React Query) for server state
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Forms**: React Hook Form with Zod validation
- **Internationalization**: i18next with react-i18next for Arabic/Hebrew/English support
- **File Uploads**: Uppy with AWS S3 compatible presigned URL flow

The frontend follows a page-based structure under `client/src/pages/` with reusable components in `client/src/components/`. The UI component library is configured in `components.json` for shadcn/ui's "new-york" style.

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript compiled with tsx for development, esbuild for production
- **API Design**: RESTful endpoints under `/api/` prefix
- **Database ORM**: Drizzle ORM with PostgreSQL dialect

The server serves both the API and the built frontend in production. In development, Vite middleware handles frontend with HMR support.

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` - shared between frontend and backend
- **Object Storage**: Google Cloud Storage for file uploads via Replit's sidecar integration
- **Tables**:
  - `users` - Admin authentication
  - `appointments` - Client booking requests with status tracking
  - `contactRequests` - Contact form submissions
  - `availableSlots` - Admin-managed appointment availability

### Key Design Decisions

1. **Monorepo Structure**: Client, server, and shared code in single repository with path aliases (`@/`, `@shared/`, `@assets/`)

2. **Schema Sharing**: Drizzle schemas in `shared/schema.ts` generate both database types and Zod validation schemas using `drizzle-zod`, ensuring type safety across the full stack

3. **Storage Abstraction**: The `IStorage` interface in `server/storage.ts` abstracts database operations, making it easier to swap implementations

4. **Presigned URL Uploads**: File uploads use a two-step flow - client requests presigned URL from backend, then uploads directly to cloud storage

5. **Theme System**: CSS variables with HSL colors enable dark/light mode switching while maintaining consistent design tokens

## External Dependencies

### Third-Party Services
- **Google Cloud Storage**: File uploads via `@google-cloud/storage` with Replit sidecar authentication (endpoint: `http://127.0.0.1:1106`)

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations in `./migrations` directory, push with `npm run db:push`

### Key NPM Packages
- **UI**: Full Radix UI primitive suite, Lucide icons, react-icons
- **Data**: TanStack Query, date-fns, Zod
- **i18n**: i18next, i18next-browser-languagedetector, react-i18next
- **Upload**: Uppy core with AWS S3 plugin and Dashboard UI
- **SEO**: react-helmet-async

### Environment Variables Required
- `DATABASE_URL` - PostgreSQL connection string (required)
- `PUBLIC_OBJECT_SEARCH_PATHS` - Optional paths for public file access

## Recent Changes

### Availability Management (Latest)
- Admin can now manage available appointment slots from the Admin panel
- New Availability tab in Admin dashboard with date picker and time slot selection
- Slots can be toggled active/inactive without deletion
- Booking page only shows dates with active available slots
- Time slots dynamically update based on selected date

### File Upload in Booking
- Clients can attach files (PDF, images) when booking appointments
- Uses presigned URL flow for secure uploads to object storage
- Multiple files can be uploaded per appointment
- Attachments are stored as references in the appointments table

## API Endpoints

### Available Slots
- `GET /api/available-slots` - Get all slots (admin)
- `GET /api/available-slots/active` - Get only active slots (public, for booking)
- `POST /api/available-slots` - Create new slot
- `PATCH /api/available-slots/:id` - Update slot (toggle active/inactive)
- `DELETE /api/available-slots/:id` - Delete slot

### File Uploads
- `POST /api/uploads/request-url` - Get presigned URL for file upload
- `GET /objects/uploads/:objectId` - Serve uploaded files