# Table of Contents

> Page numbers follow the supplied report outline. Update them after exporting or
> formatting this Markdown document for submission.

| Section | Page |
|---|---:|
| [CHAPTER 1: INTRODUCTION](#chapter-1-introduction) | 3 |
| [1.1 Introduction](#11-introduction) | 3 |
| [1.2 Problem Statement](#12-problem-statement) | 3 |
| [1.3 Objectives](#13-objectives) | 4 |
| [1.4 Scope](#14-scope) | 4 |
| [CHAPTER 2: REQUIREMENT AND FEASIBILITY ANALYSIS](#chapter-2-requirement-and-feasibility-analysis) | 5 |
| [2.1 Requirement Analysis](#21-requirement-analysis) | 5 |
| [2.1.1 Functional Requirements](#211-functional-requirements) | 5 |
| [2.1.2 Non-Functional Requirements](#212-non-functional-requirements) | 5 |
| [2.2 Feasibility Study](#22-feasibility-study) | 6 |
| [2.2.1 Technical Feasibility](#221-technical-feasibility) | 6 |
| [2.2.2 Economic Feasibility](#222-economic-feasibility) | 6 |
| [2.2.3 Operational Feasibility](#223-operational-feasibility) | 7 |
| [CHAPTER 3: SYSTEM DESIGN](#chapter-3-system-design) | 8 |
| [3.1 Data Modeling](#31-data-modeling) | 8 |
| [3.2 Use Case Diagram](#32-use-case-diagram) | 9 |
| [3.3 Sequence Diagram](#33-sequence-diagram) | 10 |
| [CHAPTER 4: IMPLEMENTATION AND TESTING](#chapter-4-implementation-and-testing) | 11 |
| [4.1 Methodologies](#41-methodologies) | 11 |
| [4.2 Tools Used](#42-tools-used) | 11 |
| [4.2.1 Analysis and Design Tools](#421-analysis-and-design-tools) | 11 |
| [4.2.2 Implementation Tools](#422-implementation-tools) | 11 |
| [4.3 Testing](#43-testing) | 11 |
| [4.3.1 Unit Testing](#431-unit-testing) | 11 |
| [4.3.2 System Testing](#432-system-testing) | 12 |
| [4.3.3 Result Analysis](#433-result-analysis) | 12 |
| [CHAPTER 5: CONCLUSION](#chapter-5-conclusion) | 13 |
| [5.1 Conclusion](#51-conclusion) | 13 |

---

# CHAPTER 1: INTRODUCTION

## 1.1 Introduction

BuyIt is a web-based e-commerce application designed to bring product
discovery, shopping, order placement, and payment into one system. The project
uses a Next.js storefront for the customer and seller-facing pages, a Django
REST Framework API for core business operations, and a separate FastAPI service
for product search and recommendations. PostgreSQL and Meilisearch provide
persistent data storage and search indexing when the services are run with
Docker Compose.

Customers can browse a product catalog, inspect product variants, add products
to a cart, provide delivery details, and place orders. The backend stores orders
and their line items so that order history can show what was purchased and at
what price. Khalti ePayment is implemented as an online payment option: the
backend initiates a payment session and verifies the returned payment reference
with Khalti before marking the order as processing.

The application is divided into services so that the storefront, core commerce
operations, and search functionality can be developed and run independently.
Docker Compose provides a convenient development setup for starting the
services together.

## 1.2 Problem Statement

Small and growing online stores need a reliable way to present products, keep
track of product variants and stock, accept customer orders, and provide clear
order status. When these activities are handled separately or manually,
customers may have difficulty finding products, confirming their orders, or
paying online. Store operators may also have to maintain product, order, and
search information in multiple places.

BuyIt addresses these needs with a central web storefront and API. Product,
cart, order, and payment records are managed by the core backend. A dedicated
search service supports product discovery without placing search logic inside
the checkout workflow. Payment status is checked with the payment provider
rather than being trusted solely from a browser redirect.

## 1.3 Objectives

The objectives of BuyIt are to:

1. Provide a responsive storefront for browsing products and product variants.
2. Provide account registration, sign-in, and protected customer operations.
3. Allow customers to manage a cart and submit orders with delivery details.
4. Persist order items and purchase-time prices for later order-history display.
5. Integrate Khalti ePayment initiation and server-side payment verification.
6. Provide a separate product search and recommendation service.
7. Support seller product-management pages and catalog operations.
8. Run the application services in a repeatable local environment using Docker
   Compose.

## 1.4 Scope

### Included in the current project

- Next.js web storefront with product, login, cart, order, payment callback, and
  seller pages.
- Django REST API for accounts, catalog, reviews, media, cart, checkout, order
  history, and payment transactions.
- Product and variant records, including SKU, stock quantity, variant
  attributes, and optional variant-specific pricing.
- Product search and recommendation endpoints in a FastAPI service.
- Khalti ePayment initiation and payment lookup/verification.
- Docker Compose configuration for the web app, core API, search service,
  PostgreSQL, and Meilisearch.

### Outside the current scope

- eSewa and bank payment processing. Although the checkout interface includes
  other payment choices, only Khalti has a connected online payment flow.
- Production payment credentials, production deployment, and live payment
  settlement.
- A complete shipping-provider integration, refunds, and automated delivery
  tracking.
- A production-grade observability, load-testing, and disaster-recovery setup.

# CHAPTER 2: REQUIREMENT AND FEASIBILITY ANALYSIS

## 2.1 Requirement Analysis

The requirements below describe the behavior intended by the current
application. Online payments require valid Khalti sandbox credentials; without
those credentials, the integration cannot complete a real sandbox transaction.

### 2.1.1 Functional Requirements

| ID | Requirement |
|---|---|
| FR-01 | A customer can register and sign in using an email address and password. |
| FR-02 | The API issues JWT access and refresh tokens and protects authenticated operations. |
| FR-03 | A customer can browse the product catalog and view product details and variants. |
| FR-04 | A customer can search for products and request recommendations. |
| FR-05 | An authenticated customer can add products to a cart and remove cart items. |
| FR-06 | A customer can submit an order with a shipping address, contact number, and payment method. |
| FR-07 | The system records an order and its order items with the quantities and purchase-time prices. |
| FR-08 | A customer can view their own order history. |
| FR-09 | A customer can initiate a Khalti payment for an eligible pending order. |
| FR-10 | The backend verifies Khalti payment status with Khalti's lookup API before updating the order. |
| FR-11 | A customer can view product reviews and submit a review through the catalog API. |
| FR-12 | A seller can use the seller product-management interface and catalog endpoints. |
| FR-13 | The application can run its services together using Docker Compose. |

### 2.1.2 Non-Functional Requirements

| Category | Requirement |
|---|---|
| Security | Passwords are handled by Django's authentication system, protected API operations require authentication, and payment verification is performed by the backend. |
| Reliability | Orders and payment transactions are persisted in the database; an order is not marked paid merely because a browser returns from the payment provider. |
| Data integrity | Order items retain quantity and purchase-time price, while product variants track available stock. |
| Usability | The storefront presents product discovery, cart, checkout, orders, and seller tasks through separate user-facing pages. |
| Maintainability | Core commerce and search are separate services, and frontend API calls are centralized in the web client library. |
| Portability | Docker Compose describes the local multi-service environment and its dependencies. |
| Performance | Product search is handled by the dedicated search service and Meilisearch rather than being part of checkout processing. |
| Configuration | API addresses and payment-provider settings are configured through environment variables or Compose service configuration. |

## 2.2 Feasibility Study

### 2.2.1 Technical Feasibility

The project is technically feasible using established open-source frameworks.
Next.js and TypeScript provide the storefront, Django REST Framework handles
accounts and transactional commerce APIs, and FastAPI provides the search
service interface. PostgreSQL can store application records, while Meilisearch
supports catalog search. Khalti exposes the initiation and lookup operations
used by the payment flow.

Docker Compose makes it possible to run the services together on a development
machine. A working development environment requires Docker, the dependencies
for local runs if Docker is not used, and a valid Khalti sandbox secret key for
testing online payments. Production use would additionally require hardened
settings, secure secret management, HTTPS, monitoring, backups, and appropriate
deployment infrastructure.

### 2.2.2 Economic Feasibility

The application is built primarily with open-source software, which reduces
initial licensing costs. Local development can be performed on a standard
developer computer with Docker support. Khalti sandbox credentials are intended
for development and testing; actual transaction charges, hosting, storage,
domain, and operational costs depend on the deployment and payment-provider
agreement.

The design is suitable for a student or small-business prototype because
services can be run locally and expanded as needed. A production service would
need a separate budget for hosting, database backups, monitoring, security
maintenance, and customer support.

### 2.2.3 Operational Feasibility

The system provides familiar online-store operations: browse products, manage a
cart, provide delivery information, select a payment method, and review orders.
Store operators can use the seller-facing product features to manage catalog
listings. Docker Compose simplifies starting and stopping the development
services.

Operational readiness depends on maintaining product and stock data, supplying
valid payment-provider credentials, and handling orders after checkout. The
current project is a functional development platform and should not be treated
as a production-ready commerce operation without completing the production
security, payment, support, and deployment work described in the limitations.

# CHAPTER 3: SYSTEM DESIGN

## 3.1 Data Modeling

The core API uses Django models to represent the main commerce entities:

- **User** stores an email-based account, profile details, and seller/staff
  roles.
- **Category** and **Brand** organize the catalog.
- **Product** stores product information, base price, specifications, and
  active status.
- **ProductVariant** represents a purchasable SKU with attributes, stock, and
  an optional price override.
- **ProductReview** links a customer and a product with a rating and written
  feedback.
- **Cart** belongs to a customer; **CartItem** links a cart to a product
  variant and quantity.
- **Order** belongs to a customer and stores the total, delivery details, and
  fulfillment/payment-related status.
- **OrderItem** records each variant, quantity, and price at the time of
  purchase.
- **PaymentTransaction** links a payment-provider reference (pidx) and
  transaction status to an order.

The following entity relationship diagram shows the principal database
relationships. Search documents and recommendation interaction data are
managed by the separate search service and are not represented as Django order
records.

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o| CART : owns
    USER ||--o{ PRODUCT_REVIEW : writes
    CATEGORY ||--o{ PRODUCT : categorizes
    BRAND ||--o{ PRODUCT : brands
    PRODUCT ||--o{ PRODUCT_VARIANT : has
    PRODUCT ||--o{ PRODUCT_REVIEW : receives
    CART ||--o{ CART_ITEM : contains
    PRODUCT_VARIANT ||--o{ CART_ITEM : selected_as
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT_VARIANT ||--o{ ORDER_ITEM : purchased_as
    ORDER ||--o{ PAYMENT_TRANSACTION : paid_through
```

In the diagram, one customer may place multiple orders and write multiple
reviews. A product can have multiple variants, and each order item references
the purchased variant while keeping its own purchase-time price.

## 3.2 Use Case Diagram

The primary actors are the **Customer**, **Seller**, **Payment Provider**, and
**Store Administrator**. The Customer browses the catalog, manages a cart,
checks out, pays, views order history, and interacts with reviews. The Seller
manages product listings. Khalti is an external service used to initiate and
verify online payments.

```mermaid
flowchart LR
    Customer([Customer])
    Seller([Seller])
    Admin([Store Administrator])
    Khalti([Khalti Payment Service])

    subgraph BuyIt[BuyIt E-commerce System]
        Browse[Browse product catalog]
        Search[Search and get recommendations]
        Account[Register and sign in]
        Cart[Manage shopping cart]
        Checkout[Submit order and delivery details]
        History[View order history]
        Review[View or submit product review]
        Manage[Manage seller product listings]
        Initiate[Initiate online payment]
        Verify[Verify payment status]
        Administer[Administer catalog and orders]
    end

    Customer --> Browse
    Customer --> Search
    Customer --> Account
    Customer --> Cart
    Customer --> Checkout
    Customer --> History
    Customer --> Review
    Customer --> Initiate
    Seller --> Account
    Seller --> Manage
    Admin --> Administer
    Initiate --> Khalti
    Khalti --> Verify
    Verify --> Checkout
```

## 3.3 Sequence Diagram

The checkout sequence below focuses on an online Khalti payment. The customer
first submits checkout information. The API creates an order and line items,
then the frontend requests a payment session. After the customer completes the
provider-hosted payment, the frontend sends the returned pidx to the API. The
API asks Khalti to look up that reference and updates the transaction and order
only when the provider reports a completed payment.

```mermaid
sequenceDiagram
    actor Customer
    participant Web as Next.js Storefront
    participant API as Django REST API
    participant DB as PostgreSQL
    participant Khalti as Khalti ePayment

    Customer->>Web: Submit delivery and payment details
    Web->>API: POST /api/v1/order/checkout/
    API->>DB: Save Order and OrderItems
    DB-->>API: Order created (pending)
    API-->>Web: Order details and order ID

    Web->>API: POST /api/v1/payment/khalti/initiate/
    API->>DB: Validate pending order and owner
    API->>Khalti: Initiate payment (amount in paisa)
    Khalti-->>API: pidx and payment_url
    API->>DB: Save initiated PaymentTransaction
    API-->>Web: pidx and payment_url
    Web-->>Customer: Redirect to Khalti payment page

    Customer->>Khalti: Complete payment
    Khalti-->>Web: Redirect to payment verification page
    Web->>API: POST /api/v1/payment/khalti/verify/ (pidx)
    API->>Khalti: Lookup payment status
    Khalti-->>API: Payment status and transaction details
    alt Provider reports Completed
        API->>DB: Mark transaction completed and order processing
        API-->>Web: Verified payment and order ID
    else Payment is not completed
        API->>DB: Record transaction response/status
        API-->>Web: Payment not completed
    end
    Web-->>Customer: Display payment result and order link
```

# CHAPTER 4: IMPLEMENTATION AND TESTING

## 4.1 Methodologies

The project is organized as a modular, service-based web application. The
storefront communicates with the core API through HTTP requests. The core API
owns customer, catalog, cart, order, and payment data, while the search service
provides search and recommendation endpoints.

Development can be carried out incrementally by implementing and checking
individual capabilities (account access, catalog, cart, orders, payments, and
search) before exercising the end-to-end customer flow. Docker Compose is used
to provide a repeatable local environment for the services and their
dependencies. Database migrations are used to apply Django model changes.

## 4.2 Tools Used

### 4.2.1 Analysis and Design Tools

- **Markdown** documents the project report and technical instructions.
- **Mermaid diagrams** describe entities, actors, and the payment sequence in
  this report.
- **Git** tracks project source changes.
- **Docker Compose** describes the service topology for local execution.

### 4.2.2 Implementation Tools

| Component | Tools |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Core backend | Python, Django, Django REST Framework, Simple JWT |
| Search backend | Python, FastAPI, Meilisearch client |
| Relational storage | PostgreSQL in Compose; SQLite for local Django settings |
| Online payment | Khalti ePayment API |
| Containerization | Docker and Docker Compose |

## 4.3 Testing

Testing should cover individual API behavior as well as a complete customer
journey. The checks listed here are a test plan; mark a case as passed only
after running it in the target environment. Khalti cases require valid sandbox
credentials and a reachable Khalti sandbox service.

### 4.3.1 Unit Testing

Unit-level checks should validate individual operations and their boundary
conditions:

| Test | Expected result |
|---|---|
| Register with valid account information | Account is created and can authenticate. |
| Register with an existing email | Request is rejected with a validation error. |
| Add a valid product variant to a cart | Cart contains the selected variant and requested quantity. |
| Submit checkout with missing delivery information | API rejects the request without creating an order. |
| Submit checkout with an empty cart | API rejects the request and explains that the cart is empty. |
| Create an order from valid cart items | Order and associated order items are persisted. |
| Request a user's order history | Only that authenticated user's orders are returned. |
| Initiate payment for an order owned by another user | Request does not expose or initiate that order's payment. |
| Verify a completed Khalti pidx | Transaction is completed and the associated order moves to processing. |
| Verify the same completed pidx again | Already-completed result is returned without duplicate fulfillment. |

### 4.3.2 System Testing

System testing should exercise the integrated services and user-visible flows:

| Test flow | Expected result |
|---|---|
| Start services with Docker Compose | Web, core API, search, PostgreSQL, and Meilisearch containers start. |
| Register, sign in, and open protected pages | Authentication succeeds and protected API requests use the access token. |
| Browse, search, and open a product | Product details load and search results are returned by the search service. |
| Add product to cart and submit a COD order | An order and its item details are created and appear in order history. |
| Select Khalti and complete sandbox checkout | Browser redirects to Khalti; successful provider verification updates the order. |
| Return from Khalti with an unsuccessful payment | The order is not reported as successfully paid. |
| Use seller product management | Authorized seller can create or manage product listings. |
| Submit and view a product review | Review is accepted by the catalog API and displayed with the product. |

### 4.3.3 Result Analysis

The application architecture supports the main commerce workflow: product
discovery is handled by the storefront and search service, while cart, checkout,
orders, and payment transactions are handled by the core API. Separating these
responsibilities makes the customer purchase flow easier to reason about and
allows search functionality to be operated independently.

Successful payment must be determined from the backend's lookup request to
Khalti, not from a query parameter or client-side message alone. Order-history
checks should confirm that the order contains the expected variants, quantities,
and purchase-time prices. Search and online payment checks also depend on
Meilisearch availability and valid Khalti sandbox credentials, respectively.

No measured test totals or pass rates are stated here because those results
must be recorded from an actual test run. Add the date, environment, test
evidence, and pass/fail outcome after executing the test cases above.

# CHAPTER 5: CONCLUSION

## 5.1 Conclusion

BuyIt brings together a storefront, a commerce API, product search, and online
payment verification in a multi-service e-commerce application. The current
implementation includes customer accounts, a product catalog with variants,
cart and order operations, order history, seller product pages, reviews, search
and recommendations, and a Khalti payment flow.

The project demonstrates how independent frontend, backend, and search
services can cooperate through APIs while the core backend maintains the
authoritative order and payment records. Docker Compose provides a practical
way to run the development services together.

Before production deployment, the system should receive broader automated
testing, stricter production configuration, secure secret management, payment
amount and status validation, monitoring, backup procedures, and deployment
hardening. Additional payment providers and shipping integrations can be added
as future extensions.
