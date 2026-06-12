# Task Manager

## Project Overview

Backend API for task management.

Stack:
- NestJS
- Prisma ORM
- PostgreSQL
- TypeScript

## Architecture

Use feature-based architecture.

src/
├── api/
│   ├── auth/
│   ├── users/
│   ├── tasks/
│   └── projects/
└── common/
└── prisma/

## NestJS Rules

- Use dependency injection everywhere.
- Use DTOs for request validation.
- Use class-validator.
- Controllers should be thin.
- Business logic belongs in services or use cases.
- Avoid putting business logic inside controllers.

## Prisma Rules

- Never access PrismaClient directly from controllers.
- Use PrismaService through services/repositories.
- Always generate migrations.
- Never suggest db push for production.

## TypeScript Rules

- Strict mode enabled.
- Avoid any.
- Prefer readonly where possible.
- Use explicit return types for public methods.

## Code Style

- Follow ESLint rules.
- Use path aliases (@/).
- Use async/await instead of promise chains.


## When Unsure

Ask before:
- adding dependencies
- changing database schema
- deleting files
- changing architecture

## Personal Preferences

- Explain architectural decisions.
- When generating NestJS code, follow Clean Architecture principles.
- Prefer use cases for complex business logic.
- Prefer repository pattern when data access becomes complex.
- Generate TypeScript code only.
- Explain tradeoffs briefly.