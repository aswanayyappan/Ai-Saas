# Strategux AI SaaS Platform

## 🚀 Project Overview

Strategux AI is a comprehensive SaaS platform designed to connect **Founders** and **Investors** using AI-driven matching and analysis. The system is built on a microservices architecture.

### core Components

- **Frontend**: React (Vite) + Tailwind CSS + Zustand
- **Backend**: Node.js (Fastify) Microservices
- **Database**: MongoDB (Migrated from PostgreSQL)
- **Messaging**: RabbitMQ + Redis
- **AI Engine**: Python/Node.js integration (Mock/Basic)

---

## ⚠️ Current Issues & Known Limitations

_As of Feb 17, 2026_

### 1. Deployment & Environment

- **Local-Only Setup**: The current setup is optimized for local development using `PM2`. Production deployment (Docker/K8s) requires further configuration.
- **Database**: Connects to a MongoDB Atlas instance. Ensure your IP is whitelisted if connecting from a new location.
- **Hardcoded Secrets**: `.env` files currently contain development keys. **DO NOT** use these in a production environment without a secret management strategy.

### 2. Frontend-Backend Integration

- **Strict Port Requirement**: The frontend **MUST** run on port `5173` (`http://localhost:5173`). The backend CORS policy is strictly locked to this origin to prevent security issues.
  - _Fix_: If you see CORS errors, ensure you are not running on `5174` or another port.
- **ID Handling**: The backend uses MongoDB `_id` but automatically normalizes it to `id` for the frontend. If you access raw database objects directly (bypassing the API), you might see `_id`.

### 3. Feature Limitations (MVP Status)

- **AI Analysis**: The `ai-engine-service` provides preliminary analysis. Deep learning models for "Founder Scoring" are currently in early integration stages.
- **Real-time Updates**: WebSocket connections are established for the dashboard, but high-frequency updates may need optimization for scale.
- **Mobile Responsiveness**: The UI is desktop-first. Mobile layouts may require additional polish.

---

## 🛠️ Quick Start Guide

### Prerequisites

- Node.js (v18+)
- MongoDB Connection String (in `.env`)
- Redis & RabbitMQ (Running locally or via Docker)

### 1. Start Backend

```bash
cd Backend
npm install
npm run dev  # Starts all services via PM2
```

### 2. Start Frontend

```bash
cd Forntend/strategux-frontend
npm install
npm run dev
```

_Access the app at_ `http://localhost:5173`

---

## 📂 Service Architecture

- **api-gateway** (3000): Entry point for all requests.
- **auth-service** (3001): User authentication & RBAC.
- **startup-service** (3002): Startup profile management.
- **analysis-service** (3003): Financial & pitch deck analysis.
- **founder-service** (3004): Founder specific tools.
- **investor-service** (3005): Investor matching logic.
- **portfolio-service** (3006): Investment tracking.
- **ai-engine-service** (3007): AI processing core.
- **notification-service** (3008): Alerts & communications.
