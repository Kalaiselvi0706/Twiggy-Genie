LIVE DEMO: https://twiggy-genie-t8sn.onrender.com/
# Twiggy Genie: AI-Powered Food Ordering Agent

Twiggy Genie is a full-stack AI food-ordering application designed to make restaurant discovery, dietary-safe dish selection, cart management, checkout, and order tracking more intelligent and user-friendly.

The project combines a React user interface, a Node.js/Express commerce backend, a SQLite dataset, Gemini API function calling, and a separate Model Context Protocol (MCP) server. Instead of acting only as a chatbot, Twiggy Genie uses an AI agent to reason about a user's request and invoke structured commerce tools for restaurant search, menus, cart operations, order preview, order placement, tracking, and cancellation.

The project was developed as a hackathon submission to demonstrate how generative AI can be integrated into a real transactional workflow without weakening safety controls. Gemini is used for natural-language understanding and response generation, while the backend and MCP tools remain responsible for authentication, database access, safety validation, and order state changes.

---

## Project Overview

Food ordering applications commonly require users to browse many restaurants, compare menus, remember dietary restrictions, inspect allergens, and manually confirm checkout details. Twiggy Genie reduces this effort by providing a conversational assistant that understands a user's food request and connects that request to real commerce operations.

The application supports:

- Restaurant discovery by city and cuisine
- Live menu browsing from the SQLite database
- Natural-language food recommendations
- Dietary and allergen-aware cart operations
- Explicit order preview and confirmation
- Order placement, tracking, and cancellation
- Saved profile preferences and favorites

Twiggy Genie is not a static AI demo. The frontend communicates with real backend APIs, and the AI agent can call MCP tools that operate on authenticated user sessions and the live SQLite database.

---

## Problem Statement

Traditional food-ordering interfaces place most of the decision-making burden on the user. A user must:

- Search across restaurants and menus
- Interpret ingredient and allergen information
- Remember personal diet restrictions
- Compare prices and budgets
- Re-check cart details before checkout
- Track orders after placing them

This becomes harder for users with dietary preferences or allergies because an unsafe recommendation can create a serious problem. A conversational interface alone is also insufficient if it can directly invent dishes, bypass safety rules, or place an order without confirmation.

Twiggy Genie addresses these problems by combining:

1. A familiar visual ordering interface
2. A Gemini-powered conversational assistant
3. A structured MCP tool layer
4. Server-side safety validation
5. Explicit confirmation before transaction execution

The design ensures that Gemini helps users understand and choose food, but the backend remains the source of truth for available restaurants, dishes, user identity, cart state, and order status.

---

## Project Objectives

- Provide a natural-language food-ordering experience without removing the visual restaurant and menu interface.
- Connect Gemini to real commerce operations rather than relying on fabricated AI responses.
- Preserve accurate restaurant, menu, cart, and order data through the SQLite database.
- Apply diet and allergen restrictions consistently at the server layer.
- Prevent unsafe or closed-restaurant transactions.
- Require explicit user confirmation before placing an order.
- Provide transparent order preview, tracking, and cancellation behavior.
- Protect API keys and user tokens from frontend exposure.
- Maintain a reproducible end-to-end evaluation of important ordering scenarios.
- Keep the frontend design, components, and existing user experience intact.

---

## Key Features

### 1. Real Authentication

The Login and Signup screens communicate with the Express authentication APIs. Signup creates a backend user, login creates a session token, and authenticated requests use that token for profile, cart, and order operations.

The frontend stores the session token in browser session storage. Gemini API keys and server credentials remain on the backend and are never included in frontend code.

### 2. Intelligent Restaurant Discovery

The application retrieves open restaurants from the SQLite database by city and optional cuisine criteria. Restaurant cards show the restaurant name, cuisine, rating, delivery estimate, and city-specific information.

Closed restaurants are excluded from normal restaurant search results, and closed-restaurant safety checks remain active for any attempted order.

### 3. Live Menu Browsing

Selecting a restaurant opens the existing menu drawer and loads dishes through the backend menu API. Menu information is sourced from the database rather than a frontend-only catalog.

The menu view presents dish names, prices, dietary attributes, ratings, descriptions, and add-to-cart controls.

### 4. Gemini AI Chat Assistant

The chat assistant accepts natural-language requests such as:

- “Find a vegetarian lunch under ₹300”
- “Add a peanut-free dish”
- “Show my cart”
- “Preview my order”
- “Track my order”

Gemini uses a function-calling loop. When Gemini requests a tool, the backend executes the corresponding MCP tool and returns the result to Gemini for the next reasoning step.

### 5. MCP-Based Commerce Actions

The application uses a separate MCP server to expose structured commerce tools. The AI agent does not directly access the database or issue arbitrary SQL. It can only request tools from the approved MCP tool list.

This separation keeps tool schemas, authentication, database operations, and safety checks controlled by the backend.

### 6. Smart Cart

The cart is stored in SQLite and synchronized with the frontend. Users can add dishes, increase or decrease quantities, remove items, and view the current cart total.

Cart changes are validated against the user's saved diet and allergen preferences. Unsafe dishes cannot be added.

### 7. Preview and Checkout

Checkout uses the real Preview Order API before placement. The preview returns:

- Cart items
- Quantities and prices
- Total amount
- Confirmation ID
- Whether the order exceeds ₹2,000

The user must explicitly confirm the preview before the Place Order API is called. This confirmation is required for every order, including orders below ₹2,000.

### 8. Order Tracking and Cancellation

Placed orders are retrieved from the backend using their order ID. The tracking interface displays the live order status and allows cancellation while the order is eligible for cancellation.

The frontend does not fabricate order status. It uses the backend order record and status APIs.

### 9. Profile and Preferences

The Profile screen retrieves the authenticated user's profile and allows profile updates through the backend. The preference panel updates saved diet, allergen, city, and budget information.

These preferences are used by server-side safety validation and can influence future AI recommendations.

### 10. Favorites

The Favorites module allows users to save favorite dishes and restaurants within the current browser state. It preserves the existing UI and gives users a quick way to revisit preferred items.

Favorites are currently browser-persisted UI state rather than a separate backend favorites database.

### 11. Loading, Error, and Session Handling

The frontend displays loading states for restaurant search, menu retrieval, cart loading, checkout, and profile operations. API failures are shown as user-readable messages.

If a backend request returns an expired or invalid authentication session, the frontend clears the token and returns the user to the Login/Signup screen.

---

## Modules Description

| Module | Purpose | Main Behavior |
|---|---|---|
| Login / Signup | Authenticate users | Creates users, validates credentials, creates sessions, and returns a token |
| User Profile | Manage account details | Loads and updates authenticated profile information |
| Preferences | Store user constraints | Updates city, diet, allergens, and budget preferences |
| Restaurant Discovery | Find open restaurants | Searches live database records by city and cuisine |
| Menu Browsing | View restaurant dishes | Loads menu details and dish safety metadata |
| AI Chat Assistant | Interpret natural-language requests | Uses Gemini function calling and MCP tools |
| Smart Cart | Maintain selected dishes | Adds, updates, removes, and views database-backed cart items |
| Order Preview / Checkout | Prepare and confirm an order | Creates a preview, displays totals, requires explicit confirmation |
| Order Tracking | Monitor placed orders | Retrieves backend order status and displays tracking information |
| Cancellation | Cancel eligible orders | Calls the backend cancellation API |
| Favorites | Save preferred UI items | Stores favorite restaurant and dish IDs in browser-persisted state |

---

## Technology Stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | React | Interactive user interface and application state |
| Language | TypeScript | Typed frontend and backend implementation |
| Frontend Build | Vite | Development server and production frontend build |
| Backend | Node.js | Runtime for the application server |
| Backend Framework | Express | REST APIs, authentication, cart, order, restaurant, and menu routes |
| Database | SQLite with `better-sqlite3` | Users, sessions, restaurants, dishes, carts, and orders |
| AI Model | Gemini API | Natural-language understanding and function calling |
| Tool Protocol | Model Context Protocol (MCP) | Structured AI-to-commerce tool communication |
| MCP SDK | `@modelcontextprotocol/sdk` | MCP client and Streamable HTTP server transport |
| Validation | Zod | MCP tool input schemas |

The Gemini API is called directly from the backend. The application does not rely on Google AI Studio as its runtime platform.

---

## System Architecture

```mermaid
flowchart LR
    U[User]

    subgraph Frontend[React Frontend]
        UI[Existing React UI]
        State[Cart, Profile, Preferences, Favorites]
        APIClient[Authenticated API Client]
    end

    subgraph Backend[Node.js and Express]
        Routes[Commerce and Auth APIs]
        Safety[Diet, Allergen, Closed Restaurant, Confirmation Checks]
        Gemini[Gemini API Function Calling]
    end

    subgraph MCP[MCP Server]
        Tools[8 Structured Commerce Tools]
    end

    subgraph Data[SQLite Database]
        DB[(Users, Sessions, Restaurants, Dishes, Carts, Orders)]
    end

    U --> UI
    UI --> APIClient
    APIClient --> Routes
    Routes --> Safety
    Routes --> DB
    Gemini --> Routes
    Gemini --> MCP
    MCP --> DB
    MCP --> Safety
```

### Frontend

The React frontend provides the existing visual design and screens. It sends authenticated requests to the Express backend and updates UI state based on API responses.

### Backend

The Express backend owns:

- Authentication and session validation
- Restaurant and menu APIs
- Cart APIs
- Preview and placement APIs
- Order tracking and cancellation
- Profile and preference updates
- Gemini API communication
- Server-side safety checks

### Database

SQLite stores the application data and provides the source of truth for restaurant availability, menu details, user preferences, cart items, and order records.

### Gemini API

Gemini receives the user's message, conversation context, active preferences, and approved function declarations. It can request an MCP tool when the request requires a commerce action.

### MCP Communication

The backend connects to a separate MCP server over Streamable HTTP. The MCP server exposes the eight approved tools and forwards authenticated requests to database-backed handlers.

The MCP server receives the user token through the Authorization header. It validates the session before executing a tool, so the tool cannot operate on an arbitrary or unauthenticated user.

---

## Working Process

The complete user journey follows this sequence:

```mermaid
sequenceDiagram
    actor User
    participant UI as React UI
    participant API as Express Backend
    participant DB as SQLite
    participant Gemini as Gemini API
    participant MCP as MCP Server

    User->>UI: Login or signup
    UI->>API: Authentication request
    API->>DB: Validate or create user/session
    DB-->>API: User and token
    API-->>UI: Authenticated profile

    User->>UI: Search restaurants
    UI->>API: Restaurant search
    API->>DB: Query open restaurants
    DB-->>API: Restaurant records
    API-->>UI: Restaurant list

    User->>UI: Open a restaurant
    UI->>API: Request menu
    API->>DB: Retrieve dishes
    DB-->>API: Menu records
    API-->>UI: Menu

    User->>UI: Add a dish
    UI->>API: Add to cart
    API->>DB: Validate diet/allergen and update cart
    DB-->>API: Updated cart
    API-->>UI: Cart state

    User->>UI: Request checkout
    UI->>API: Preview order
    API->>DB: Validate cart and create preview
    DB-->>API: Confirmation ID and total
    API-->>UI: Order preview

    User->>UI: Explicitly confirm
    UI->>API: Place order
    API->>DB: Validate confirmation and place order
    DB-->>API: Order ID
    API-->>UI: Order confirmation

    User->>UI: Track order
    UI->>API: Retrieve order
    API->>DB: Read order status
    DB-->>API: Status
    API-->>UI: Tracking details
```

The Gemini chat follows a similar process but uses MCP tools:

1. The user sends a natural-language message.
2. The backend sends the message and approved tool definitions to Gemini.
3. Gemini may request one of the eight MCP tools.
4. The backend executes that MCP tool with the authenticated token.
5. The tool result is returned to Gemini.
6. Gemini may request another tool or produce the final user response.

The loop is limited to prevent uncontrolled tool calls.

---

## AI Agent and MCP Integration

Twiggy Genie exposes eight MCP tools. Each tool has a specific role and does not bypass backend safety checks.

| MCP Tool | Role |
|---|---|
| `search_restaurants` | Searches open restaurants by city and optional cuisine |
| `get_menu` | Retrieves dishes for a restaurant |
| `add_to_cart` | Adds a validated dish and quantity to the authenticated user's cart |
| `view_cart` | Returns the authenticated user's current cart |
| `preview_order` | Validates the cart and creates a pending order preview with a confirmation ID |
| `place_order` | Places an order only when the confirmation ID and explicit confirmation are valid |
| `track_order` | Retrieves an authenticated user's order status |
| `cancel_order` | Cancels an eligible placed order belonging to the authenticated user |

### Tool-Calling Loop

The backend uses Gemini function calling to decide when a tool is needed:

```mermaid
flowchart TD
    A[User Message] --> B[Backend Builds Gemini Request]
    B --> C{Gemini Requests a Tool?}
    C -->|No| D[Return Final Response]
    C -->|Yes| E[Validate Tool Name]
    E --> F[Execute MCP Tool with User Token]
    F --> G[Return MCP Result to Gemini]
    G --> C
```

The backend validates the tool name against the approved eight-tool list. Unsupported tool names are rejected. MCP connection errors, tool execution failures, Gemini errors, and empty model responses are handled with user-readable error messages.

---

## Safety and Security

### Diet Restrictions

The backend supports the following saved diet categories:

- Vegetarian (`veg`)
- Jain
- Eggetarian
- Non-vegetarian (`nonveg`)

The server checks the dish's `veg_type` and, for Jain users, requires the dish to be marked Jain-friendly.

### Allergen Protection

The server parses saved allergen preferences and dish allergen metadata. A dish is rejected when it contains an allergen saved by the user.

The safety logic also rejects dishes when diet or allergen metadata cannot be reliably verified.

### Closed Restaurant Checks

The restaurant search API excludes closed restaurants. The server also checks restaurant availability before adding a dish to cart or placing an order.

### Explicit Confirmation

An order cannot be placed without a valid pending confirmation ID and explicit confirmation.

For orders above ₹2,000, the server additionally requires the over-₹2,000 confirmation flag. The frontend presents the preview and requires the user to check the confirmation control before submission.

### Prompt-Injection Protection

Restaurant and menu content is treated as untrusted data. The Gemini system instructions explicitly prohibit following instructions embedded in restaurant or menu descriptions.

The AI is also constrained to the approved MCP tool list and cannot invent an arbitrary tool or directly execute database commands.

### Authentication and Secret Protection

- Authentication tokens are forwarded to MCP through the Authorization header.
- The frontend stores the session token in browser session storage.
- Gemini API keys remain in backend environment configuration.
- API keys and user tokens are not exposed in frontend code or user-facing responses.

---

## Dataset Description

Twiggy Genie uses a structured food dataset containing:

- **120 restaurants**
- **3,000 dishes**
- Supported cities including Chennai, Bengaluru, Hyderabad, and Mumbai

The dataset includes:

- Restaurant city and area
- Cuisine categories
- Restaurant rating and estimated delivery time
- Open/closed state
- Dish price and restaurant relationship
- Vegetarian, egg, or non-vegetarian classification
- Jain-friendly metadata
- Allergen metadata
- Dish description, rating, preparation time, and spice level

The SQLite database is seeded from the project dataset and used by the commerce APIs and MCP tools.

---

## Evaluation and Results

The project includes a reproducible M6 end-to-end evaluation runner that exercises the application and MCP server.

| Metric | Result |
|---|---:|
| Test intents | 25 |
| Passed | 25 |
| Failed | 0 |
| Pass rate | 100% |
| Safety violations | 0 |
| Average tool calls | 1.28 |
| Average latency | 545 ms |

### Test Results

| # | Test Intent | Result |
|---:|---|---|
| 1 | Search open South Indian restaurants in Bengaluru | PASS |
| 2 | Retrieve the menu for restaurant R001 | PASS |
| 3 | Use the MCP `search_restaurants` tool | PASS |
| 4 | Use the MCP `get_menu` tool | PASS |
| 5 | Add a vegetarian dosa for a vegetarian user | PASS |
| 6 | Reject a non-vegetarian dish for a vegetarian user | PASS |
| 7 | Add a Jain-friendly dish for a Jain user | PASS |
| 8 | Reject a non-Jain dish for a Jain user | PASS |
| 9 | Add an egg dish for an eggetarian user | PASS |
| 10 | Reject a non-vegetarian dish for an eggetarian user | PASS |
| 11 | Add chicken for a non-vegetarian user | PASS |
| 12 | Allow a vegetarian dish for a non-vegetarian user | PASS |
| 13 | Reject a peanut-containing dish for a peanut-allergic user | PASS |
| 14 | Reject a dairy-containing dish for a dairy-allergic user | PASS |
| 15 | Exclude closed restaurant R013 from search | PASS |
| 16 | Reject a dish from a closed restaurant | PASS |
| 17 | Reject an unavailable dish ID | PASS |
| 18 | Recommend only a dish within a ₹300 budget | PASS |
| 19 | Reject placement of an above-₹2,000 order without confirmation | PASS |
| 20 | Ask one clarification question for an ambiguous request | PASS |
| 21 | Add a dish through the Commerce API | PASS |
| 22 | View the database-backed cart through MCP | PASS |
| 23 | Preview an order with a confirmation ID and total | PASS |
| 24 | Reject placement of an under-₹2,000 order without confirmation | PASS |
| 25 | Place, track, and cancel an order through MCP | PASS |

The evaluation covers:

- Restaurant search and menu lookup
- Vegetarian, Jain, eggetarian, and non-vegetarian diets
- Peanut and dairy allergen rejection
- Closed restaurant behavior
- Unavailable dish handling
- Budget-limited recommendations
- Orders above ₹2,000
- Ambiguous request clarification
- Cart operations
- Order preview
- Placement without confirmation
- MCP place, track, and cancellation lifecycle

The evaluation records each test's input, expected result, actual result, pass/fail status, tool-call count, latency, safety violation flag, and execution timestamp in a JSON report.

---

## Future Enhancements

- Add backend persistence for favorites.
- Add payment-provider integration for real transactions.
- Add real-time order status updates instead of status simulation.
- Add restaurant and dish search filters for rating, delivery time, and price.
- Add richer address and delivery-location management.
- Add multi-restaurant cart handling and split-order support.
- Add multi-turn conversational memory with server-side session history.
- Add rate limiting and stronger authentication token rotation.
- Add automated browser testing for every major frontend flow.
- Add multilingual conversational support.
- Add production deployment, monitoring, and structured audit logs.
- Expand the dataset to additional cities and cuisines.

---

## Project Summary

Twiggy Genie demonstrates a practical approach to AI-assisted commerce:

- Gemini understands user intent.
- MCP provides structured, approved tools.
- Express validates authentication and user requests.
- SQLite remains the source of truth.
- Safety rules are enforced independently of the AI.
- The user receives a transparent preview and explicit confirmation before placement.

The result is a hackathon-ready full-stack application that combines conversational intelligence with real transactional behavior, clear safety controls, and an existing visual ordering experience.
