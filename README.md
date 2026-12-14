# Zinnia BD — Admin Dashboard

<p align="center">
  <strong>A Centralized Administration Platform for Zinnia Bangladesh</strong>
</p>

<p align="center">
  A modern, responsive, and scalable e-commerce administration dashboard built with Next.js, React, and TypeScript.
</p>

<p align="center">
  ![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
  ![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
  ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)
</p>

---

## Table of Contents

- [Project Overview](#-project-overview)
- [Core Features](#-core-features)
- [Technology Stack](#-technology-stack)
- [Application Architecture](#-application-architecture)
- [API Integration](#-api-integration)
- [Authentication and Security](#-authentication-and-security)
- [Getting Started](#-getting-started)
- [Environment Configuration](#-environment-configuration)
- [Available Scripts](#-available-scripts)
- [API Proxy Configuration](#-api-proxy-configuration)
- [Deployment](#-deployment)
- [Development Guidelines](#-development-guidelines)
- [Future Improvements](#-future-improvements)

---

## 🚀 Project Overview

**Zinnia BD Admin Dashboard** is a dedicated administrative application developed to manage and control the Zinnia Bangladesh e-commerce platform.

It provides administrators with a centralized interface for managing essential business operations, monitoring platform activities, maintaining product information, processing customer orders, and controlling storefront-related content.

Unlike the customer-facing storefront, this application is designed exclusively for administrative operations.

The dashboard communicates with the Zinnia backend API through a dedicated server-side API proxy, providing a structured communication layer between the frontend and backend services.

### Project Objectives

- Centralize e-commerce administration in one platform.
- Simplify product, category, and order management.
- Provide visibility into business analytics and reporting.
- Improve administrative workflow efficiency.
- Maintain secure communication with backend services.
- Deliver a responsive and maintainable user interface.
- Establish a scalable foundation for future administrative features.

---

## ✨ Core Features

### 1. Dashboard Analytics and Reporting

Provides an administrative overview of e-commerce business activities.

- Dashboard analytics.
- Business performance reporting.
- Key operational information.
- Data visualization through charts and reporting components.

### 2. Product and Variant Management

Provides administrative control over product information and product variations.

- Product management.
- Product variant management.
- Product information updates.
- Product data organization.

### 3. Category and Landing Page Management

Allows administrators to organize product categories and manage storefront landing-page content.

- Category management.
- Landing page management.
- Storefront landing-page link generation.
- Category-related content organization.

### 4. Order Management

Supports essential order-processing operations.

- Order listing and management.
- Order information inspection.
- Order status updates.
- Administrative order processing.

### 5. Customer Management

Provides access to customer-related administrative operations.

- Customer information management.
- Customer data inspection.
- Centralized customer administration.

### 6. Coupon and Banner Management

Supports promotional and storefront content management.

- Coupon management.
- Banner management.
- Promotional content organization.

### 7. Responsive Administration Interface

Designed to provide a consistent administrative experience across different screen sizes.

- Responsive desktop navigation.
- Mobile-friendly navigation.
- Reusable interface components.
- Structured dashboard layouts.

### 8. Secure API Proxy

Implements a dedicated server-side API communication layer.

- Centralized backend communication.
- Server-side request forwarding.
- Admin authentication cookie handling.
- Configurable upstream API destination.
- Reduced direct browser-to-backend communication.

---

## 🛠 Technology Stack

The application uses a modern frontend technology stack focused on maintainability, performance, type safety, and reusable UI architecture.

| Technology | Purpose |
|---|---|
| Next.js 16 | Application framework and routing |
| React 19 | Component-based UI development |
| TypeScript | Static typing and maintainable code |
| Tailwind CSS 4 | Utility-first styling |
| TanStack Query | Server-state management and data fetching |
| TanStack Table | Flexible table and data-grid functionality |
| Recharts | Data visualization and analytics |
| shadcn/ui | Reusable UI components |
| Radix UI | Accessible UI primitives |
| Zod | Schema validation |

### Why This Stack?

- **Next.js:** Provides application routing and server-side capabilities.
- **React:** Enables reusable and composable interface components.
- **TypeScript:** Helps improve code reliability and developer experience.
- **Tailwind CSS:** Supports consistent and maintainable styling.
- **TanStack Query:** Simplifies asynchronous server-state management.
- **TanStack Table:** Supports flexible tabular data management.
- **Recharts:** Helps visualize business and operational data.
- **shadcn/ui and Radix UI:** Provide reusable and accessible interface foundations.
- **Zod:** Provides structured data validation.

---

## 🏗 Application Architecture

The dashboard follows a frontend-to-backend architecture in which the Next.js application communicates with the backend through a dedicated API proxy.

### High-Level Architecture

```mermaid
flowchart TD
    A[Administrator] --> B[Zinnia Admin Dashboard]
    B --> C[Next.js Application]
    C --> D[API Proxy - /api/proxy]
    D --> E[Backend API]
    E --> F[Business Logic]
    F --> G[Database]
    G --> F
    F --> E
    E --> D
    D --> C
    C --> B
```

### Architecture Components

**1. Presentation Layer**

Responsible for the dashboard interface, navigation, reusable components, forms, tables, and data visualization.

**2. Application Layer**

Handles page routing, application-level logic, state coordination, and frontend interactions.

**3. API Proxy Layer**

Acts as the communication bridge between the browser and the backend API.

**4. Backend Integration Layer**

Connects dashboard operations with the Zinnia backend services and business logic.

**5. Data Layer**

The backend manages persistent application data. The dashboard communicates with this layer through backend APIs rather than directly accessing the database.

---

## 🔌 API Integration

The dashboard communicates with the Zinnia backend through a centralized API proxy.

Instead of making direct browser requests to the backend API, dashboard requests are routed through:

```text
/api/proxy
```

### Request Flow

```mermaid
sequenceDiagram
    participant Admin as Administrator
    participant UI as Next.js Dashboard
    participant Proxy as API Proxy
    participant API as Zinnia Backend

    Admin->>UI: Perform dashboard action
    UI->>Proxy: Send API request
    Proxy->>API: Forward request
    API->>API: Process business logic
    API-->>Proxy: Return API response
    Proxy-->>UI: Forward response
    UI-->>Admin: Update interface
```

### Example API Request

Dashboard request:

```text
/api/proxy/product
```

The proxy forwards it to:

```text
http://localhost:5000/api/v1/product
```

The actual upstream API destination depends on the configured environment variables.

### Benefits of the Proxy Architecture

- Centralized API communication.
- Separation between frontend and backend services.
- Server-side handling of administrative authentication cookies.
- Easier backend URL configuration.
- Consistent request forwarding.
- Reduced exposure of backend connection details in browser requests.

---

## 🔐 Authentication and Security

Administrative authentication is handled through integration with the Zinnia backend.

The dashboard uses a dedicated API proxy that manages the admin authentication cookie when forwarding requests.

### Security Considerations

- Administrative authentication is integrated with backend services.
- Authentication cookies are handled through the API proxy.
- HTTP-only cookie handling helps prevent direct JavaScript access to the cookie.
- Backend authorization remains responsible for validating administrative permissions.
- Sensitive configuration values must be stored in environment variables.
- Private credentials must never be committed to the Git repository.

**Important:** Frontend route protection and backend authorization are separate responsibilities. Actual access control must always be enforced by the backend.

---

## 💻 Getting Started

Follow these instructions to run the Zinnia BD Admin Dashboard locally.

### Prerequisites

Make sure the following tools are installed:

| Requirement | Version / Description |
|---|---|
| Node.js | 20.9 or later |
| npm | Included with Node.js |
| Git | Latest stable version |
| Zinnia Backend | Running backend API |

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
```

Navigate to the project directory:

```bash
cd Zinnia-Dashboard
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

Add the required configuration:

```env
API_PROXY_TARGET_URL=http://localhost:5000/api/v1

NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1

NEXT_PUBLIC_R2_PUBLIC_URL=

NEXT_PUBLIC_STOREFRONT_URL=http://localhost:3001

NEXT_PUBLIC_SITE_URL=https://zinniabd.com
```

Update these values according to your local and production environments.

### 4. Start the Development Server

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

The root route redirects to:

```text
/dashboard
```

### 5. Production Build

Create an optimized production build:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

---

## ⚙️ Environment Configuration

The application uses environment variables to configure backend communication, public asset URLs, and storefront integration.

| Variable | Required | Description |
|---|---|---|
| `API_PROXY_TARGET_URL` | Recommended | Server-side upstream backend API URL used by the API proxy |
| `NEXT_PUBLIC_API_URL` | No | Public API fallback and image URL resolution base |
| `NEXT_PUBLIC_R2_PUBLIC_URL` | No | Public R2 or object storage URL for uploaded images |
| `NEXT_PUBLIC_STOREFRONT_URL` | No | Storefront URL used when creating landing-page links |
| `NEXT_PUBLIC_SITE_URL` | No | Public website domain fallback |

### Configuration Notes

- `API_PROXY_TARGET_URL` takes priority for server-side proxy requests.
- `NEXT_PUBLIC_API_URL` acts as a fallback and is also used for image URL resolution.
- `NEXT_PUBLIC_R2_PUBLIC_URL` is used for public image and object-storage URL configuration.
- `NEXT_PUBLIC_STOREFRONT_URL` connects dashboard-generated landing-page links to the storefront.
- `NEXT_PUBLIC_SITE_URL` provides the public site domain fallback.

**Security Notice:** Never expose private API credentials, database passwords, JWT secrets, or private SSH keys through `NEXT_PUBLIC_` variables. These variables are exposed to the browser.

---

## 📜 Available Scripts

The following commands are available through the project's package configuration.

| Command | Description |
|---|---|
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint to identify code-quality issues |

---

## 🔁 API Proxy Configuration

The dashboard uses a dedicated API proxy endpoint:

```text
/api/proxy
```

The proxy forwards incoming requests to the configured backend API.

### Default Upstream API

```text
http://localhost:5000/api/v1
```

### Example

**Incoming Dashboard Request**

```text
/api/proxy/product
```

**Forwarded Backend Request**

```text
http://localhost:5000/api/v1/product
```

### Proxy Responsibilities

- Receive dashboard API requests.
- Resolve the configured backend API destination.
- Forward requests to the upstream service.
- Handle administrative authentication cookies.
- Forward backend responses to the frontend.

The proxy provides a centralized integration point between the dashboard and the backend application.

---

## 🚀 Deployment

The dashboard is designed to support production deployment with environment-specific configuration.

A GitHub Actions workflow can automate deployment to a VPS when changes are pushed to the configured production branch.

### Deployment Workflow

```mermaid
flowchart TD
    A[Developer] --> B[Push Code to Main]
    B --> C[GitHub Repository]
    C --> D[GitHub Actions]
    D --> E[SSH Connection to VPS]
    E --> F[Execute Deployment Script]
    F --> G[Install Dependencies]
    G --> H[Build Next.js Application]
    H --> I[Restart Application]
    I --> J[Production Dashboard]
```

### Deployment Requirements

- Configured VPS server.
- Node.js runtime compatible with the project.
- Git repository access from the VPS.
- SSH deployment access.
- Production environment variables.
- Backend API availability.
- A configured application process manager or service.

### GitHub Actions Secrets

If using the SSH-based deployment workflow, configure the following repository secrets:

| Secret | Purpose |
|---|---|
| `VPS_HOST` | VPS IP address or hostname |
| `VPS_PORT` | SSH connection port |
| `VPS_USER` | VPS username |
| `VPS_SSH_KEY` | SSH private key for deployment |

The actual deployment commands and restart strategy depend on the VPS deployment script.

---

## 🧑‍💻 Development Guidelines

To maintain code quality and long-term maintainability, follow these practices:

### Component Architecture

- Prefer reusable and composable components.
- Keep components focused on specific responsibilities.
- Separate presentation logic from business and API logic where appropriate.

### Type Safety

- Use TypeScript interfaces and types.
- Avoid unnecessary use of `any`.
- Maintain consistent API response types.
- Validate external data where appropriate.

### API Communication

- Use the centralized API proxy for dashboard backend communication.
- Keep API configuration consistent across the application.
- Handle loading, error, and success states appropriately.

### Code Quality

- Follow consistent naming conventions.
- Avoid duplicated logic.
- Keep environment-specific configuration outside source code.
- Run linting and production builds before merging changes.

---

## 🔮 Future Improvements

Potential opportunities for future development include:

- Advanced business analytics and reporting.
- More detailed inventory monitoring.
- Enhanced order-processing workflows.
- Advanced administrative permission management.
- Audit logs for important administrative activities.
- More comprehensive reporting and export capabilities.
- Improved operational monitoring.
- Additional automated testing.

These are potential improvements and should not be interpreted as currently implemented features.

---

## 📌 Project Information

| Property | Details |
|---|---|
| Project Name | Zinnia BD Admin Dashboard |
| Application Type | E-commerce Administration Platform |
| Frontend Framework | Next.js 16 |
| UI Library | React 19 |
| Programming Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Backend Integration | Zinnia Backend API |
| Development Server | `http://localhost:3000` |
| Default Backend API | `http://localhost:5000/api/v1` |

---

## 📄 License

This project is developed for the Zinnia Bangladesh e-commerce platform.

License and distribution terms should follow the project's ownership and organizational policies.

---

<p align="center">
  <strong>Zinnia BD Admin Dashboard</strong>
  <br/>
  Built to simplify and centralize e-commerce administration.
  Email: admin@zinniabd.com
  Pass: Admin@123456
</p>
