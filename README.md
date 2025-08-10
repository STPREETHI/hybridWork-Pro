# HybridWork Pro - Enterprise Work Planning Platform

A comprehensive MERN stack application for planning hybrid work schedules with AI recommendations, role-based dashboards, and real-time collaboration features.

## 🚀 Features

### Role-Based Authentication
- **Manager Dashboard**: Team oversight, resource planning, WFH request approvals
- **HR Dashboard**: Employee management, policy compliance, company-wide analytics
- **Worker Dashboard**: Personal scheduling, WFH requests, productivity tracking

### AI-Powered Recommendations
- Weather-based work location suggestions using OpenWeatherMap API
- Traffic analysis for optimal commuting decisions
- Personal productivity pattern recognition
- Team collaboration optimization

### Real-Time Features
- Live notifications via WebSocket
- Real-time schedule updates
- Instant approval/denial of requests
- Team status synchronization

### Modern UI/UX
- Responsive design with Tailwind CSS
- Role-specific color themes
- Glassmorphism effects
- Accessibility-first approach
- Dark mode support

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Wouter** for routing
- **TanStack Query** for data fetching
- **Socket.IO Client** for real-time features

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** authentication with role-based access
- **Socket.IO** for real-time communication
- **bcryptjs** for password hashing

### External APIs
- **OpenWeatherMap API** for weather data
- **Free traffic APIs** for commute optimization

## 📋 Prerequisites

Before running this application, ensure you have:

- **Node.js** (v18.0.0 or higher)
- **MongoDB** (v6.0 or higher) or MongoDB Atlas account
- **Git**
- **OpenWeatherMap API Key** (free tier available)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd hybridwork-pro
