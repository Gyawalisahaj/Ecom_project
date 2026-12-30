# BuyIt

BuyIt is a multi-service e-commerce application with a Next.js storefront, a Django REST API, and a separate product search and recommendation service. Docker Compose runs the application services and their supporting PostgreSQL and Meilisearch containers.

## Table of Contents

- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Application Features](#application-features)
- [API Reference](#api-reference)
- [Testing and Checks](#testing-and-checks)
- [Current Limitations](#current-limitations)

## Technology Stack

| Area | Technologies |
|---|---|
| Storefront | Next.js App Router, React, TypeScript, Tailwind CSS |
| Core API | Python, Django, Django REST Framework, Simple JWT |
| Search and recommendations | FastAPI, Meilisearch |
| Database | PostgreSQL in Docker; SQLite in local Django settings |
| Payments | Khalti ePayment API (KPG-2) |
| Development and deployment | Docker, Docker Compose |

## Project Structure

```text
buyit/
├── docker-compose.yml
├── apps/
│   ├── core/                         # Django REST API
│   │   ├── accounts/                 # Registration, JWT auth, profiles, seller role
│   │   ├── catalog/                  # Products, variants, reviews, search sync
│   │   ├── media/                    # Product media upload endpoints/storage
│   │   ├── order/                    # Cart, checkout, order history
│   │   ├── payment/                  # Khalti initiation and verification
│   │   └── core/                     # Django settings and URL configuration
│   ├── search/                       # FastAPI search/recommendation service
│   │   └── src/
│   └── web/                          # Next.js storefront
│       └── src/
│           ├── app/                  # Store, login, cart, orders, seller, payment
│           ├── components/           # Shared storefront components
│           └── lib/api.ts            # Frontend API client
└── labfile.md                        # Project table of contents
```

## Getting Started

### Requirements

- Docker Engine or Docker Desktop with the Compose plugin
- A Khalti sandbox secret key to test online payments

### Run the complete application

From the repository root, build and start the services:

```bash
docker compose up --build -d
```

Check service status and view logs:

```bash
docker compose ps
docker compose logs -f
```

Open the services:

| Service | URL |
|---|---|
| Storefront | http://localhost:3000 |
| Django API | http://localhost:8000 |
| Search API | http://localhost:8001 |
| Meilisearch | http://localhost:7700 |
| PostgreSQL from host tools | `localhost:5433` |

Stop the containers while preserving database and search data:

```bash
docker compose stop
```

Stop and remove the containers (named data volumes are retained):

```bash
docker compose down
```

To also delete the database and search data volumes, run `docker compose down -v`. This permanently removes the data stored in those volumes.

### Run services locally

The Docker Compose setup is the recommended option because it starts PostgreSQL and Meilisearch as well as the application services. For individual development, install each service's dependencies first.

Django API:

```bash
cd apps/core
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

Search service:

```bash
cd apps/search
pip install -r requirements.txt
uvicorn src.main:app --host 0.0.0.0 --port 8001
```

Web storefront:

```bash
cd apps/web
npm install
npm run dev
```

The frontend's local API URLs are configured in `apps/web/.env.local`. The search service expects Meilisearch at `http://127.0.0.1:7700` by default; set `MEILI_HOST` and `MEILI_MASTER_KEY` to match your local Meilisearch instance.

## Environment Configuration

### Docker Compose

The current Compose file defines development values for the database, Meilisearch, and frontend API URLs. The core service currently has a placeholder Khalti key. To test Khalti, replace `KHALTI_SECRET_KEY` in the `core` service's `environment` section in `docker-compose.yml` with a valid Khalti sandbox secret key, then recreate the core service:

```bash
docker compose up -d --force-recreate core
```

Keep real keys and production credentials out of version control. The root `.env` file is not automatically passed into containers by the current Compose configuration.

### Frontend

`apps/web/.env.local` contains the frontend service URLs. The API client uses `NEXT_PUBLIC_CORE_API_URL` and `NEXT_PUBLIC_SEARCH_API_URL`; the payment return page uses `NEXT_PUBLIC_APP_URL`.

### Core API payment settings

The Django settings read these environment variables:

| Variable | Purpose | Development default |
|---|---|---|
| `KHALTI_API_BASE_URL` | Khalti API base URL | `https://dev.khalti.com/api/v2` |
| `KHALTI_SECRET_KEY` | Khalti sandbox or production secret | Empty in Django settings |
| `FRONTEND_BASE_URL` | Frontend origin and Khalti return URL base | `http://localhost:3000` |

## Application Features

### Customer storefront

- Browse products and product variants.
- Search the catalog and view recommendations.
- Register, sign in, and use authenticated customer features.
- Add products to a cart, submit an order, and view order history.
- Choose a delivery destination and enter delivery/contact details at checkout.
- View product reviews and submit a review through the product API.

### Seller features

- Seller dashboard.
- Create and manage seller product listings.
- Product catalog changes can be synchronized to the search service.

### Orders and payment

Checkout stores an order and its order items in the Django database. COD orders are created in the processing state; online payment orders remain pending until payment verification succeeds. The order history endpoint returns orders for the authenticated user.

Khalti online payment follows this flow:

1. The frontend creates an order through checkout.
2. The frontend requests a Khalti payment session for the new order.
3. Django sends the order amount, expressed in paisa, to Khalti's initiation endpoint and returns Khalti's `payment_url`.
4. The customer completes payment on Khalti and returns to the frontend payment verification page.
5. Django verifies the `pidx` with Khalti's lookup endpoint and updates the transaction and order status when Khalti reports `Completed`.

Use a real Khalti sandbox secret key to test this flow. The placeholder value in Compose will not authorize payments.

## API Reference

The Django API is mounted under `/api/v1/`.

| Area | Endpoint(s) |
|---|---|
| Authentication | `/auth/register/`, `/auth/login/`, `/auth/refresh/`, `/auth/me/`, `/auth/become-seller/` |
| Products and reviews | `/catalog/products/`, `/catalog/products/{id}/reviews/` |
| Seller products | `/catalog/seller/products/`, `/catalog/seller/products/{id}/` |
| Media uploads | `/media/` |
| Cart and orders | `/order/cart/`, `/order/checkout/`, `/order/history/` |
| Khalti payments | `/payment/khalti/initiate/`, `/payment/khalti/verify/` |

Authenticated endpoints require a JWT access token in the `Authorization: Bearer <token>` header.

The search service provides product search at `/api/v1/search/products/` and recommendations under `/api/v1/recommendations/`.

## Testing and Checks

Run Django's configuration check:

```bash
cd apps/core
python manage.py check
```

Run the frontend lint and production build checks:

```bash
cd apps/web
npm run lint
npm run build
```

For a manual end-to-end check, register and log in, add a product to the cart, place a COD order and confirm it appears in order history. To test online payments, configure a valid Khalti sandbox key and complete a Khalti sandbox payment before checking the verified order.

## Current Limitations

- Khalti is the only implemented online payment integration. eSewa and bank transfer options shown in the checkout interface are not connected to payment providers.
- Khalti sandbox or production credentials must be supplied by the developer; the repository's placeholder key cannot process payments.
- Docker Compose uses development credentials and settings. Replace them and configure production-appropriate security settings before deployment.
