# FashionVibe: Agile E-commerce API

## Overview
FashionVibe is a specialized E-commerce backend designed for the fast-paced fashion industry. Built with **Node.js (Fastify)** and **MongoDB**, it offers high flexibility for dynamic product attributes and high-throughput real-time updates.

## Technical Stack
- **Runtime:** Node.js 20+
- **Framework:** Fastify (v4)
- **Database:** MongoDB (Atlas/Community)
- **ODM:** Mongoose
- **Validation:** Zod
- **Security:** JWT Authentication, Argon2 Hashing, Helmet protection
- **Logging:** Pino (High-performance logging)

## Architectural Patterns
- **Clean Architecture:** Domain-driven design principles with separate layers for controllers, services, and models.
- **Repository Pattern:** Abstracted data access to handle MongoDB operations.
- **Dependency Injection:** Manual or framework-assisted DI for services and database clients.
- **Schema-first Validation:** Using Zod for rigorous request/response validation.

## Project Structure
```text
FashionVibe/
├── src/
│   ├── api/          # Route handlers & Controllers
│   ├── core/         # Global config, constants, security
│   ├── models/       # Mongoose schemas & models
│   ├── services/     # Business logic
│   ├── repositories/ # MongoDB data access
│   ├── db/           # Connection management
│   └── index.ts      # Entry point
├── tests/            # Vitest suite
└── scripts/          # Seeding & migration scripts
```
