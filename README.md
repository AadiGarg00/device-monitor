# Device Monitor

A consent-based platform to monitor your own devices from one web dashboard.

## Status
Phase 1: project setup. Application features are not built yet. Docker setup is postponed.

## Planned stack
React, NestJS, PostgreSQL + PostGIS, React Native, Electron

## Setup
Needs Git and Node.js 24.

    git clone https://github.com/AadiGarg00/device-monitor.git
    cd device-monitor
    npm install
    cp .env.example .env
    npx tsc --noEmit -p packages/shared

Fill in your own values in .env.

## Documentation
- [Architecture](docs/architecture.md)
- [Decisions](docs/decisions.md)
