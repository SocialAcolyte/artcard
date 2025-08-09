# Atelier - Digital Art Social Platform

## Overview

Atelier is a modern digital art social platform built as a full-stack web application. It serves as a creative showcase where users can share digital artwork, AI-generated content, memes, and layered art pieces. The platform features a customizable user interface with multiple themes, fonts, and visual preferences, providing an immersive experience for digital artists and art enthusiasts.

## Recent Changes (August 2025)
- Renamed platform from "Aura" to "Atelier" for better branding
- Implemented fully functional background color customization system with 6 gradient options
- Added comprehensive post creation dialog with all form fields and validation
- Enabled all floating action buttons with proper toast notifications
- Added functionality to all post interaction buttons (like, comment, share, download, embed)
- Enhanced header buttons with appropriate user feedback
- Fixed embedded vs framed post display modes to work properly
- Added proper SEO meta tags and page title

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built using React with TypeScript, leveraging a component-based architecture. The UI framework is based on shadcn/ui components with Radix UI primitives, providing accessible and customizable interface elements. Styling is handled through Tailwind CSS with a custom design system featuring dark themes and gradient color schemes.

Key architectural decisions:
- **Component Library**: shadcn/ui with Radix UI for accessibility and consistency
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Styling**: Tailwind CSS with CSS variables for theming support
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
The server runs on Express.js with TypeScript, following a RESTful API design pattern. The application uses a modular approach with separate route handlers and storage abstraction layers.

Architecture highlights:
- **Framework**: Express.js with TypeScript for type safety
- **API Design**: RESTful endpoints for posts, users, customization, and likes
- **Storage Pattern**: Interface-based storage abstraction (currently in-memory implementation)
- **Middleware**: Custom logging and error handling middleware
- **Development**: Hot reload support with Vite integration

### Data Storage Solutions
The application is designed with Drizzle ORM for database operations, configured for PostgreSQL. The schema defines core entities including users, posts, user customization settings, and social interactions like likes.

Database design decisions:
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Modular table definitions with proper relationships
- **Migration Strategy**: Drizzle Kit for schema migrations
- **Current Implementation**: In-memory storage with interface for easy database integration

### Authentication and Authorization
The application currently uses a simplified user identification system with a default user setup for demonstration purposes. The architecture supports session-based authentication through the storage interface.

### UI Customization System
A comprehensive theming system allows users to personalize their experience with multiple font families, background gradients, display modes, and interaction preferences. The customization state is managed through React Query and persisted via API calls.

## External Dependencies

### Database and ORM
- **Neon Database**: Serverless PostgreSQL database (@neondatabase/serverless)
- **Drizzle ORM**: Type-safe ORM with PostgreSQL dialect
- **Drizzle Kit**: Schema management and migrations

### UI and Styling
- **Radix UI**: Comprehensive component primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library
- **Embla Carousel**: Touch-friendly carousel component
- **Lucide React**: Icon library

### State Management and Data Fetching
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management with validation
- **Hookform Resolvers**: Integration with validation libraries

### Development and Build Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety across the stack
- **ESBuild**: Fast bundling for production builds
- **Replit Integration**: Development environment plugins

### Utilities and Enhancement
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional className utility
- **class-variance-authority**: Component variant management
- **nanoid**: Unique ID generation