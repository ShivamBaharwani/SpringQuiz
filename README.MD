# QuizApp — First Release

A full-stack quiz platform built with Spring Boot and a lightweight, framework-free frontend. The backend exposes a role-based REST API secured with JWT. The frontend is a modular ES module application that communicates with the API using the Fetch API.

This release focuses on a clean domain model, explicit DTO mapping, stateless authentication, and a minimal client architecture without UI frameworks.

---

## Description

QuizApp supports:

* User registration and login with JWT-based authentication
* Role-based access control (ADMIN, QUIZ_CREATOR, USER)
* Quiz creation and management
* Question management
* Attempt lifecycle (start, submit, history)
* Admin-level visibility into attempts
* Database versioning via migrations
* Containerized deployment using Docker and Docker Compose

Backend source: [`backend/`](./backend/)
Frontend source: [`frontend/`](./frontend/)
Compose file: [`docker-compose.yml`](./docker-compose.yml)

---

## Architecture Overview

* **Backend**: Spring Boot (Java), layered architecture (controller → service → repository), JWT security, Flyway migrations.
* **Frontend**: Static HTML + ES modules, role-based routing, token persistence via localStorage.
* **Persistence**: Relational database with versioned schema migrations.
* **Deployment**: Dockerized backend and frontend.

---

## Interesting Techniques Used

### 1. Stateless JWT Authentication

The backend uses JSON Web Tokens for stateless authentication.

Relevant code:

* [`backend/src/main/java/com/demo/quizapp/security/JwtService.java`](./backend/src/main/java/com/demo/quizapp/security/JwtService.java)
* [`backend/src/main/java/com/demo/quizapp/security/JwtAuthFilter.java`](./backend/src/main/java/com/demo/quizapp/security/JwtAuthFilter.java)
* [`backend/src/main/java/com/demo/quizapp/security/SecurityConfig.java`](./backend/src/main/java/com/demo/quizapp/security/SecurityConfig.java)

Concepts:

* Bearer token in `Authorization` header
* Custom `UserDetailsService`
* Security filter chain customization

References:

* JWT specification: [https://jwt.io/](https://jwt.io/)
* Spring Security: [https://docs.spring.io/spring-security/reference/](https://docs.spring.io/spring-security/reference/)

---

### 2. Explicit DTO Mapping Layer

The backend separates persistence models from API contracts via DTOs and a dedicated mapper:

* [`backend/src/main/java/com/demo/quizapp/dto/`](./backend/src/main/java/com/demo/quizapp/dto/)
* [`backend/src/main/java/com/demo/quizapp/mapper/DtoMapper.java`](./backend/src/main/java/com/demo/quizapp/mapper/DtoMapper.java)

This prevents entity leakage, controls serialization boundaries, and makes versioning easier.

---

### 3. Flyway-Based Database Versioning

Schema migrations are versioned and tracked:

* [`backend/src/main/resources/db/migration/`](./backend/src/main/resources/db/migration/)

Example:

* `V1__init.sql`
* `V2__quiz_question_tables.sql`
* `V3__attempt_tables.sql`

Reference:

* Flyway: [https://flywaydb.org/](https://flywaydb.org/)

This enables deterministic schema evolution across environments.

---

### 4. Modular Frontend with ES Modules

The frontend uses native ES modules:

* [`frontend/js/`](./frontend/js/)
* Example: [`frontend/js/router.js`](./frontend/js/router.js)

This relies on the ES module system:

* `import` / `export`
* File-scoped modularity
* No bundler required

Reference:

* MDN ES Modules: [https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)

---

### 5. Centralized Fetch Wrapper

All API communication flows through a single wrapper:

* [`frontend/js/api.js`](./frontend/js/api.js)

This uses the browser’s `fetch()` API:

* MDN Fetch API: [https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)

Key aspects:

* Automatic JSON detection via `Content-Type`
* Conditional header injection
* Centralized 401 handling with token invalidation
* Consistent error normalization

---

### 6. Client-Side JWT Introspection

The frontend extracts role information from the JWT:

* [`frontend/js/jwt.js`](./frontend/js/jwt.js)

This allows:

* Role-based redirection
* Client-side route guards
* Conditional UI behavior

The token is persisted using:

* MDN localStorage: [https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

---

### 7. Role-Based Frontend Guarding

Routing is implemented with explicit redirect logic:

* [`frontend/js/router.js`](./frontend/js/router.js)

It uses:

* `window.location.href`
* DOM event listeners
* Role checks derived from JWT

Reference:

* MDN Location API: [https://developer.mozilla.org/en-US/docs/Web/API/Location](https://developer.mozilla.org/en-US/docs/Web/API/Location)
* MDN addEventListener: [https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)

---

### 8. Clean Layered Backend Structure

The backend follows a conventional layered structure:

* `controller/`
* `service/`
* `repository/`
* `entity/`
* `security/`
* `exception/`

Repositories extend Spring Data JPA abstractions for declarative persistence.

Reference:

* Spring Data JPA: [https://docs.spring.io/spring-data/jpa/docs/current/reference/html/](https://docs.spring.io/spring-data/jpa/docs/current/reference/html/)

---

## Non-Obvious Technologies and Libraries

These are likely to interest mid-level backend and full-stack developers:

* **Spring Security Filter Chain customization**
* **Custom `UserDetails` implementation**
* **Flyway migration versioning**
* **Maven Wrapper (`mvnw`) for build reproducibility**
* **Dockerized multi-service orchestration**

  * Docker: [https://www.docker.com/](https://www.docker.com/)
* **Stateless API design**
* **DTO-driven API contracts**
* **Pure ES module frontend without framework**

---

## Project Structure

```text
quizapp/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/demo/quizapp/
│   │   │   │   ├── controller/
│   │   │   │   ├── service/
│   │   │   │   ├── repository/
│   │   │   │   ├── entity/
│   │   │   │   ├── security/
│   │   │   │   ├── dto/
│   │   │   │   ├── mapper/
│   │   │   │   ├── exception/
│   │   │   ├── resources/
│   │   │   │   └── db/migration/
│   │   └── test/
├── frontend/
│   ├── Dockerfile
│   ├── css/
│   ├── js/
│   │   └── pages/
│   ├── assets/
│   ├── *.html
```

### Notable Directories

* **backend/security/** — JWT handling, filter configuration, and authentication plumbing.
* **backend/dto/** — Explicit request/response contracts.
* **backend/mapper/** — Entity-to-DTO conversion logic.
* **backend/resources/db/migration/** — Flyway migration scripts.
* **frontend/js/** — Modular client architecture.
* **frontend/js/pages/** — Page-specific behavior modules.
* **frontend/assets/** — Static assets (e.g., logo).
* **frontend/css/** — Minimal styling (`app.css`).

