# Finance Dashboard 📊

A modern, responsive, and robust Finance Dashboard built with Angular 21, Tailwind CSS v4, and RxJS for a seamless user experience.

## ✨ Project Overview

The Finance Dashboard is a sophisticated frontend-only application designed to track, manage, and analyze financial transactions. It features a complete implementation of state management using RxJS `BehaviorSubject`s, a pristine dark-mode-first glassmorphic UI, dynamic Chart.js visualizations, and a simulated role-based access control (RBAC) system.

## 🛠️ Tech Stack

- **Framework:** Angular 21 (Standalone Components, strictly typed)
- **Styling:** Tailwind CSS v4 (Custom design system variables, PostCSS)
- **State Management:** RxJS (Reactive observable streams, `BehaviorSubject`, `combineLatest`)
- **Visualizations:** Chart.js & ng2-charts
- **Persistence:** Browser `localStorage`

## 🚀 Setup Instructions

1. **Prerequisites:** Ensure you have Node.js (v18+) and Angular CLI installed.
2. **Install Dependencies:**
   ```bash
   npm install
   ```
3. **Run the Development Server:**
   ```bash
   npm start
   ```
   *or use the standard Angular command:*
   ```bash
   ng serve
   ```
4. **Open Application:** Navigate to `http://localhost:4200` in your browser.

## 💡 Feature Explanation

### 1. Dashboard Overview
Displays high-level, dynamically calculated metrics (Total Balance, Income, Expenses) with a trend indicator showing MoM changes. Visualizations include a **Line Chart** tracking overall historical balance changes against income/expenses, and a **Doughnut Chart** providing a breakdown of expense distribution by category.

### 2. Transaction Management (CRUD)
A comprehensive transaction log allowing users to view their financial history.
- **Search & Filter:** Instantly debounced fuzzy search, type, and category filters.
- **Sorting:** Flexible sorting by newest, oldest, highest amount, or lowest amount.
- **Export:** 1-click generation and download of currently filtered transactions as a `.csv` file.

### 3. Financial Insights
An analytics engine computing complex derived metrics on the fly (via RxJS derived observables), such as:
- Highest Spending Category
- Month-over-Month Expense Changes
- Average Daily Burn Rate
- Bar Chart comparing Income, Expenses, and Savings per month.

## 🔐 Role-Based UI (RBAC) Simulation

The application features a simulated Role-Based Access Control toggle located in the sidebar to demonstrate conditional UI rendering capabilities.
- **👁️ Viewer (Default):** Can navigate the app, view all charts, metrics, and filter transactions. All destructive actions and form inputs are hidden or disabled.
- **🔑 Admin:** Unlocks the ability to Add, Edit, and Delete transactions.

## 🎨 Design & Micro-UX

- **Skeleton Loaders:** Prevents layout shifting and provides feedback during asynchronous data fetching.
- **Toast Notifications:** A bespoke notification system for CRUD operations via a global toast container.
- **Aesthetics:** Uses a premium "fintech" styling approach highlighting semantic colors (Emerald for income, Rose for expenses), backdrops, and subtle CSS transitions.

*Note: On initial load, the application will seed itself with 6-months worth of realistic localized mock data to showcase the UI state immediately.*
