# MERN Backend App

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Create a `.env` file in the root with your environment variables (see `.env` example).

3. Start the server:
   ```
   npm run dev
   ```

## Project Structure

- `src/models/` - Mongoose models
- `src/routes/` - Express route files
- `src/controllers/` - Route logic (controllers)
- `src/middleware/` - Express middleware
- `src/helpers/` - Helper utilities
- `src/config/` - Database connection

## API

All endpoints are prefixed with `/api/`.

## License

MIT



├── app.js
├── .env
├── package.json
├── README.md
│
├── config/
│   └── db.js
│
├── models/
│   ├── Company.js
│   ├── User.js
│   ├── Project.js
│   ├── Material.js
│   ├── Inventory.js
│   ├── StockTransaction.js
│   ├── MaterialRequest.js
│   └── Notification.js
│
├── routes/
│   ├── auth.js
│   ├── companies.js
│   ├── users.js
│   ├── projects.js
│   ├── materials.js
│   ├── inventory.js
│   ├── stockTransactions.js
│   ├── materialRequests.js
│   ├── notifications.js
│   └── reports.js
│
├── controllers/
│   ├── authController.js
│   ├── companiesController.js
│   ├── usersController.js
│   ├── projectsController.js
│   ├── materialsController.js
│   ├── inventoryController.js
│   ├── stockTransactionsController.js
│   ├── materialRequestsController.js
│   ├── notificationsController.js
│   └── reportsController.js
│
├── middleware/
│   ├── auth.js
│   ├── ensureSameCompany.js
│   └── asyncHandler.js
│
├── helpers/
│   ├── mailer.js
│   ├── notifyLowStock.js
│   └── asyncHandler.js   <-- (⚠️ better keep only in middleware OR helpers, not both)


🔑Notes / Recommendations:

1,Avoid duplication:
You currently have asyncHandler.js in both middleware/ and helpers/.
👉 Choose one location (preferably middleware/) and remove the duplicate.

2,Logical flow:

models/ → Mongoose schemas

controllers/ → Business logic

routes/ → API endpoints, mapping to controllers

middleware/ → Auth, role checks, error handling, etc.

helpers/ → Utility functions (mailer, stock notifications, etc.)

config/ → DB and other setup configs

Scalability:
If your app grows, you can add folders like:

services/ → For business logic that doesn’t belong in controllers.

tests/ → For unit/integration tests.

uploads/ or public/ → For file storage (if not using cloud).