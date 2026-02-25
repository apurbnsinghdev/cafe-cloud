# CafeCloud - Restaurant Management System

[![CI](https://github.com/apurbnsinghdev/cafe-cloud/actions/workflows/ci.yml/badge.svg)](https://github.com/apurbnsinghdev/cafe-cloud/actions/workflows/ci.yml)

## Overview

CafeCloud is a comprehensive restaurant management system built with NestJS microservices architecture. It supports multi-tenancy, branch management, role-based access control, and real-time operations.

### Architecture

- **Monorepo** with NestJS CLI
- **Microservices**: Auth, Orders, Payments, Catalog
- **Shared Libraries**: Database, Auth, Types
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Message Queue**: Kafka (optional)
- **Container**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- PostgreSQL (if running locally)
- Redis (if running locally)

### Development Setup

```bash
# Clone repository
git clone https://github.com/apurbnsinghdev/cafe-cloud.git
cd cafe-cloud

# Install dependencies
npm install

# Setup database
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed

# Start development servers
npm run start:auth     # Auth service (port 3001)
npm run start:cafe     # Public website (port 3000)
npm run start:admin    # Admin portal (port 4001)