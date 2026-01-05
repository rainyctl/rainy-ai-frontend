# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

## [0.1.0] - 2026-01-04

### Added
-   **Project Initialization**: Initialized Next.js 16 project with TypeScript, ESLint, and Tailwind CSS.
-   **Git Setup**: Configured git repository and remote origin.
-   **UI Framework**: Integrated Ant Design with SSR registry to prevent style flickering.
-   **Authentication**:
    -   Created Login page with form validation (username required, password 6-32 chars).
    -   Implemented API integration (`POST /login`).
    -   Added JWT token handling (decoding subject and custom claims).
    -   Implemented "Remember Me" functionality (toggles between `localStorage` and `sessionStorage`).
    -   Added Logout functionality with server notification (`POST /logout`) and local cleanup.
-   **Dashboard**:
    -   Created protected Dashboard page.
    -   Displayed parsed token details (User ID, Username, Issued At, Expiration).
    -   Added API testing buttons for `/hello` endpoints.
-   **Documentation**:
    -   Updated `README.md` with a fun, informal tone and images.
    -   Created `README_zh.md` (Chinese version).
-   **Configuration**: Added centralized `src/config.ts` for API URLs.

### Changed
-   Refactored JWT parsing to use `jwt-decode` library for better reliability.
-   Updated Dashboard to redirect to login if token is invalid or missing.
