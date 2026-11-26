# Doorstep Repair Service

A full-stack doorstep laptop repair service application with online booking, city-based service availability, and team email notifications.

## Project Structure

```
├── doorstep-repair-service/          # Frontend (React + Vite)
│   ├── src/                          # Source code
│   ├── public/                       # Static assets
│   ├── package.json
│   └── vite.config.js
│
├── doorstep-repair-service-backend/  # Backend (Node.js + Express)
│   ├── server.js                     # Main server
│   ├── assets/                       # Email logo & assets
│   ├── package.json
│   └── .env.example                  # Environment template
```

## Service Cities
- Vijayawada
- Guntur
- Nellore

## Setup

### Frontend
```bash
cd doorstep-repair-service
npm install
npm run dev
```

### Backend
```bash
cd doorstep-repair-service-backend
cp .env.example .env   # Fill in your credentials
npm install
node server.js
```

