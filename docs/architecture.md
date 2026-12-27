# Architecture

This is the planned design. Most of it is not built yet.

## Parts
- Device apps (Android, iOS, Windows): collect permitted data and send it to the backend.
- Backend (NestJS): checks who is calling, validates data, stores it and sends live updates.
- Database (PostgreSQL + PostGIS): stores users, devices and locations.
- Dashboard (React): shows devices on a Leaflet map.

## How a location reaches the dashboard
1. The user has allowed location and sharing is on.
2. The device app sends the location over HTTPS with its device secret.
3. The backend checks the secret, device status and values.
4. The backend saves the location.
5. Socket.IO sends the update to the owner only.
6. The dashboard moves the marker.

## Device pairing
1. A logged-in user asks for a pairing code.
2. The code works once and expires quickly. Only its hash is stored.
3. The user enters it on the device and gives consent.
4. The device receives its own secret and stores it securely.

## Database relationships
- One user owns many devices.
- One device has many locations, battery records and network records.
- One device has one latest telemetry record.
- Geofences and devices are many-to-many.
