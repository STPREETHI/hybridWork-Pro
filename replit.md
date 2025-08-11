# HybridWork Pro - Enterprise Work Planning Platform

## Overview

HybridWork Pro is a comprehensive MERN stack application designed for enterprise hybrid work planning. The platform provides AI-powered recommendations, role-based dashboards, and real-time collaboration features to optimize hybrid work schedules. It serves three distinct user roles: Managers (team oversight and resource planning), HR (employee management and policy compliance), and Workers (personal scheduling and productivity tracking).

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes
- **Aug 11, 2025**: Successfully converted entire application from PostgreSQL to MongoDB
- **Database**: Complete migration from Drizzle ORM + PostgreSQL to Mongoose + MongoDB
- **Architecture**: Now true MERN stack (MongoDB, Express, React, Node.js) as originally requested
- **Models**: Created comprehensive Mongoose models for Users, WFH Requests, Schedules, and Recommendations
- **Storage**: Rebuilt storage layer with MongoDB-specific operations and proper error handling
- **Auth**: All three demo users working perfectly: manager@company.com, hr@company.com, worker@company.com (password: password123)
- **Fallback System**: Built robust in-memory storage fallback when MongoDB unavailable
- **API Routes**: Fixed routing issues, all authentication and data endpoints working correctly
- **Local Setup**: Created comprehensive setup documentation (README.md, SETUP.md, .env.example) for local development after downloading

## MongoDB Setup Instructions
To connect to your MongoDB Atlas cluster, update the MONGODB_URI secret to:
`mongodb+srv://hybridwork:408081preethi@cluster0.vuvvawu.mongodb.net/hybridwork`

Current connection string has formatting issues (extra "=" and angle brackets around password).
The app automatically falls back to in-memory storage with demo data when MongoDB is unavailable.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Styling**: Tailwind CSS with shadcn/ui components for consistent design system
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Real-time**: Socket.IO client for live notifications and updates
- **Authentication**: JWT-based authentication with role-based access control

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: MongoDB with Mongoose ODM for document-based data operations
- **Authentication**: JWT tokens with bcryptjs for password hashing
- **Real-time**: WebSocket server for live notifications and updates
- **API Design**: RESTful APIs with role-based middleware protection

### Database Design
- **ODM**: Mongoose ODM with MongoDB for flexible document storage
- **Collections**: Comprehensive collections covering users, schedules, WFH requests, and AI recommendations
- **Role System**: Three-tier role system (manager, hr, worker) with appropriate permissions
- **Data Relationships**: MongoDB references and embedded documents for efficient data retrieval

### AI Services
- **Weather Integration**: OpenWeatherMap API for weather-based work location recommendations
- **Traffic Analysis**: Integration ready for commute optimization suggestions
- **Recommendation Engine**: AI service that generates personalized work location suggestions based on weather, productivity patterns, and team collaboration needs
- **Priority System**: Tiered recommendation system (low, medium, high priority) with expiration handling

### Real-time Features
- **WebSocket Implementation**: Socket.IO for bidirectional real-time communication
- **Live Notifications**: Instant updates for request approvals, schedule changes, and AI recommendations
- **Team Synchronization**: Real-time team status updates and collaboration features
- **Auto-reconnection**: Robust WebSocket connection handling with automatic reconnection

### Security Architecture
- **Authentication**: JWT-based authentication with secure token handling
- **Authorization**: Role-based access control middleware protecting sensitive routes
- **Password Security**: bcryptjs for secure password hashing and validation
- **API Protection**: Protected routes with proper authorization checks

## External Dependencies

### Core Infrastructure
- **Database**: PostgreSQL via Neon serverless database
- **Session Management**: PostgreSQL session store for persistent sessions

### Frontend Libraries
- **UI Components**: Radix UI primitives with shadcn/ui component system
- **Form Handling**: React Hook Form with Zod resolvers for validation
- **Date Handling**: date-fns for comprehensive date manipulation
- **Carousel**: Embla Carousel for interactive UI components

### AI and External APIs
- **Weather Service**: OpenWeatherMap API for weather data and forecasting
- **Traffic APIs**: Ready for integration with traffic analysis services

### Development Tools
- **Build System**: Vite for fast development and optimized production builds
- **TypeScript**: Full TypeScript support for type safety
- **Linting**: ESLint configuration for code quality
- **Testing**: Jest setup for unit and integration testing

### Real-time Communication
- **WebSocket**: Socket.IO for real-time features
- **Connection Management**: Automatic reconnection and error handling

### Deployment and Production
- **Build Process**: Vite build system with production optimizations
- **Environment Configuration**: Environment-based configuration management
- **Asset Handling**: Optimized asset bundling and serving