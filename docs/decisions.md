# Decisions

## PostgreSQL instead of MongoDB
- Our data is related: users own devices, and devices have locations.
- Foreign keys prevent records that point to nothing.
- PostGIS supports distance and area queries.
- Trade-off: schema changes need migrations. MongoDB can also do location queries, but our related data suits SQL better.

## Leaflet instead of Google Maps
- No billing account or API key is needed.
- Trade-off: we must follow the OpenStreetMap tile usage policy.
