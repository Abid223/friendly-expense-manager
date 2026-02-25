# Friendly Expense Manager

A complete, cross-platform mobile app (iOS, Android, Web) built with **Expo/React Native** and a **Node.js/Express** + **Prisma (PostgreSQL)** backend to track, share, and settle expenses easily among friends or groups.

## Features

* **Multi-Platform**: Runs on iOS, Android, and Web browsers perfectly.
* **Authentication**: Secured with JSON Web Tokens (JWT) and encrypted passwords (bcrypt). Persistent offline login via AsyncStorage mapped to Zustand.
* **Group Management**: Create unlimited groups, add friends by email, and specify group currency.
* **Expense Entry**: Add expenses, allocate who paid, and instantly split the bills. Currently supports `EQUAL` splitting, with backend database capabilities designed for percentage, exact, and share splitting.
* **Smart Balances**: An integrated algorithm mathematically minimizes the number of peer-to-peer transactions required to settle up all group debts.
* **Settle Up**: Easily tap on a balance entry to record a cash payment and remove the debt.

---

## Getting Started

### Prerequisites
- Node.js installed on your machine
- npm or yarn installed
- PostgreSQL server locally running or a connection URL

### 1. Database and Backend Setup
1. CD into the `backend` folder: `cd backend`
2. Install dependencies: `npm install`
3. Set your PostgreSQL URL in the `backend/.env` file. By default it expects `postgresql://postgres:postgres@localhost:5432/friendly_expense_manager?schema=public`.
4. Run the Prisma migrations to generate the database schema:
   ```bash
   npx prisma db push
   npx prisma generate
   ```
5. Start the backend Node server:
   ```bash
   npm run start
   ```

### 2. Frontend Setup (Expo)
1. In a new terminal, cd to the `app` folder: `cd app`
2. Install all Expo constraints and standard dependencies: `npm install`
3. *Important*: Set up the API URL. In `app/src/api/client.js`, find the `API_URL` variable. 
   - If running strictly on Expo Web: `http://localhost:5000/api` will work.
   - If running on Mobile Emulators/Real devices: Change it to your machine's exact local IP address (e.g., `http://192.168.1.150:5000/api`).
4. Start the Expo development server:
   ```bash
   npx expo start --web
   ```
5. Connect with the `Expo Go` App on iOS or Android by scanning the QR code, or view directly in your web browser.

---

## Tech Stack Deep Dive

**Backend**
* **Node.js + Express**: Scalable JS server routing.
* **Prisma**: The ORM used to map the DB tables for `Users`, `Groups`, `Expenses`, `Splits`, and `Payments`.
* **PostgreSQL**: Selected for robust relational linkages and scalability.

**Frontend**
* **Expo / React Native**: One codebase for mobile and web views.
* **Zustand**: Blazing fast, minimalistic global state management for Authentication sessions.
* **React Navigation**: Multi-tab layout configuration (`@react-navigation/native`, `bottom-tabs`, `native-stack`).
* **Axios**: HTTP request library configured with a token interceptor pattern for secure API calls.
