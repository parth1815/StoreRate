# Store Rating Platform

A full-stack web app where users submit 1-5 star ratings for registered stores. Single login,
three roles (System Administrator, Normal User, Store Owner), each with a different view.

- **Backend:** Node.js + Express + PostgreSQL (Sequelize ORM) + JWT auth
- **Frontend:** React (Vite) + React Router + Axios

## Project structure

```
backend/    Express API, PostgreSQL models, auth, validation
frontend/   React SPA (login/signup, admin, normal user, store owner views)
```

## 1. Prerequisites

- Node.js 18+
- A running PostgreSQL server, with an empty database created, e.g.:

```sql
CREATE DATABASE store_ratings;
```

## 2. Backend setup

```bash
cd backend
cp .env.example .env      # edit DB_* values and JWT_SECRET to match your setup
npm install
npm run dev                # starts on http://localhost:5000
```

On first start, the server:
1. Connects to PostgreSQL and creates the `users`, `stores`, and `ratings` tables if they
   don't exist yet (via `sequelize.sync()`).
2. Seeds one default **System Administrator** account from the `ADMIN_*` values in `.env`
   (default: `admin@storerating.com` / `Admin@1234`) so you always have a way to log in.

You can also seed the admin manually at any time with `npm run seed`.

### Optional: seed sample data

To populate the database with sample data for testing (3 store owners with their stores,
5 normal users, and a spread of ratings across them), run:

```bash
npm run seed:data
```

This is safe to re-run — it looks up existing records by email/user+store before creating
anything, so it won't create duplicates. All seeded users use the password `Owner@123`
(store owners) or `User@1234` (normal users); check `src/utils/seedData.js` for the full
list of emails.

## 3. Frontend setup

```bash
cd frontend
cp .env.example .env      # VITE_API_URL, defaults to http://localhost:5000/api
npm install
npm run dev                 # starts on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

## 4. Using the app

- **Log in as admin** with the seeded admin credentials above. From the Users page, create a
  user with the **Store owner** role, then go to the Stores page and create a store, assigning
  that user as the owner (or leave it unassigned and update `stores.owner_id` later).
- **Sign up** as a normal user from the login page to browse stores and submit ratings.
- **Log in as the store owner** account you created to see who rated the store and the
  average rating.

## Roles & functionality

| Role | Capabilities |
|---|---|
| System Administrator | Dashboard (total users/stores/ratings), add users (any role) and stores, list & filter users/stores by name/email/address/role, sortable columns, view full user detail (incl. store rating for store owners), change own password |
| Normal User | Sign up/login, browse & search stores by name/address, see overall + own rating, submit/update a 1-5 rating, change own password |
| Store Owner | Login, view average rating for their store, view list of users who rated it, change own password |

## Validation rules (enforced both client- and server-side)

- **Name:** 20-60 characters
- **Address:** up to 400 characters
- **Password:** 8-16 characters, at least one uppercase letter and one special character
- **Email:** standard email format

## API overview

All endpoints are prefixed with `/api`.

```
POST   /auth/signup                 Normal user self-registration
POST   /auth/login                  Login for all roles
GET    /auth/me                     Current user (requires auth)
PUT    /users/me/password           Change own password (any role)

GET    /admin/dashboard             Admin: totals
POST   /admin/users                 Admin: create user (any role)
GET    /admin/users                 Admin: list + filter + sort users
GET    /admin/users/:id             Admin: user detail
POST   /admin/stores                Admin: create store (optionally assign owner)
GET    /admin/stores                Admin: list + filter + sort stores
GET    /admin/store-owners          Admin: users with STORE_OWNER role (for the owner picker)

GET    /stores                      Normal user: search/list stores + own rating
POST   /stores/:storeId/ratings     Normal user: submit/update a rating (1-5)

GET    /owner/dashboard             Store owner: own store's raters + average rating
```

JWT is sent as `Authorization: Bearer <token>`, obtained from `/auth/login` or `/auth/signup`.

## Notes on design choices

- One `users` table with a `role` enum backs the single login system, as required.
- A store's average rating is computed on the fly from the `ratings` table rather than
  stored redundantly, so it's always accurate.
- A user can only have one rating per store (`unique` index on `user_id, store_id`);
  resubmitting updates the existing rating rather than creating a duplicate.
- `sequelize.sync()` is used for simplicity in this assessment; a production app would use
  proper migrations instead.
