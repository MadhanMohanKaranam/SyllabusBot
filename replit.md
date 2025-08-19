# Overview

This is a full-stack syllabus chatbot application built with React, Express, and TypeScript. The application allows users to upload course syllabus documents and have AI-powered conversations about the content. Users can chat with an AI assistant that has knowledge of uploaded syllabi to ask questions about course requirements, schedules, policies, and other syllabus-related information.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming, configured with a ChatGPT-inspired color scheme
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **File Structure**: Organized with separate directories for components, pages, hooks, and utilities

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **File Processing**: Custom file processor with support for text extraction from various document formats (extensible for PDF, DOCX)
- **AI Integration**: OpenAI GPT-4o for generating responses and chat titles
- **File Uploads**: Multer middleware for handling multipart form data with 10MB file size limits
- **Storage**: In-memory storage implementation with interface for potential database integration

## Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle ORM
- **Schema**: Defined in shared schema with tables for users, chats, messages, and uploaded files
- **Migration**: Drizzle Kit for schema migrations and database management
- **Connection**: Neon Database serverless PostgreSQL for production

## Authentication and Authorization
- **Current State**: Basic user schema defined but authentication not yet implemented
- **Prepared Structure**: User table with username/password fields ready for authentication integration

## Chat System Design
- **Architecture**: RESTful API with distinct chat sessions and message threading
- **Message Flow**: User messages trigger AI responses based on uploaded syllabus content
- **Storage**: Persistent chat history with timestamps and role-based message categorization
- **UI Pattern**: ChatGPT-style interface with user/assistant message bubbles

## File Management
- **Upload System**: Drag-and-drop interface using custom modal with progress tracking
- **File Processing**: Text extraction pipeline with MIME type validation and size limits
- **Storage**: File metadata stored in database with extracted text content
- **Supported Formats**: Currently text files, with architecture ready for PDF and DOCX integration

# External Dependencies

## AI Services
- **OpenAI API**: GPT-4o model for chat responses and automatic title generation
- **Integration**: Custom wrapper functions for chat completions with system prompts optimized for syllabus content

## Cloud Storage
- **Google Cloud Storage**: Configured for file storage (prepared but not actively used)
- **File Upload**: Uppy.js ecosystem for advanced file upload capabilities including AWS S3 integration

## UI and Development
- **Component Library**: Extensive shadcn/ui component collection built on Radix UI
- **Build Tools**: Vite with React plugin and TypeScript support
- **Development**: Replit-specific plugins for cartographer and runtime error overlay
- **Styling**: PostCSS with Tailwind CSS and Autoprefixer

## Database and ORM
- **Database**: Neon Database serverless PostgreSQL
- **ORM**: Drizzle ORM with Drizzle Kit for migrations
- **Validation**: Zod for runtime schema validation and type safety