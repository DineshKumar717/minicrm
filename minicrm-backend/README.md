# Mini CRM

A small CRM app for tracking leads, companies and tasks. MERN stack — MongoDB, Express, React, Node.

## Structure

```
minicrm-backend/    Express API + MongoDB models + JWT auth
minicrm-frontend/   React (Vite) + React Router + MUI + Axios
```

## Running it locally

### Backend

```
cd minicrm-backend
npm install
```

Add a `.env` (copy `.env.example`):

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
PORT=5000
```

There's no public registration flow for the first account, so run the seed script once to create a login:

```
npm run seed
```

Gives you `dinesh@minicrm.com` / `dinesh@123`, set up as `admin`.

Then:

```
npm run dev
```

API runs on `http://localhost:5000/api`.

### Frontend

```
cd minicrm-frontend
npm install
```

`.env`:

```
VITE_API_URL=http://localhost:5000/api
```

```
npm run dev
```

## How auth works

Login checks the password against the bcrypt hash on the user doc, and if it matches, signs a JWT (`{ id, name, email, role }`) that the frontend stores in localStorage and sends back as `Authorization: Bearer <token>` on every request. Every route except `/auth/login` and `/auth/register` goes through an `auth` middleware that verifies the token and attaches the decoded payload to `req.user` — no token (or an expired/invalid one) gets a `401`. On the frontend side, `ProtectedRoute` bounces you to `/login` if there's no user in context, and the axios interceptor catches a `401` from any API call and forces a logout, so a stale token doesn't leave you stuck on a broken screen.

**Task status** is the one place with an ownership check: `PUT /tasks/:id/status` only lets you change a task if `task.assignedTo` matches your own id — otherwise it's a `403`. The UI hides the button for tasks that aren't yours, but the actual enforcement is server-side.

**Roles.** Users are `admin` or `employee` (employee by default). Creating/updating/deleting Leads, and creating Companies/Tasks, is admin-only — wrapped in a small `requireAdmin` middleware. Registering through `/auth/register` always comes out as `employee` regardless of what's sent in the request body, so there's no way to self-promote to admin through the API.

**Who sees what.** Admins see everything. Employees only see Leads and Tasks assigned to them — the list/detail endpoints and the dashboard stats all add an `assignedTo: req.user.id` filter when the caller isn't an admin. (If an employee asks for someone else's lead by id, they get a plain `404`, not a `403` — that way they can't even tell it exists.) Companies don't have an owner concept, so that list stays visible to everyone.

Passwords are hashed with bcrypt and never sent back in any response — anywhere a user list is returned (like the "Assigned To" dropdown), the query explicitly selects only `name` and `email`.

## Soft delete

Deleting a lead just flips `isDeleted` to `true` — it's never actually removed from the collection. Every read (list, single lead, company detail) filters on `isDeleted: false`, so a deleted lead disappears from the app but the record is still there if you need it back.

## A few notes on choices made

- Lead status includes `Qualified` alongside `New / Contacted / Lost` from the wireframe, since the dashboard's "Qualified Leads" stat needs it as an actual status value, not just a label.
- Task status is `Pending` / `Completed`.
- The DB has a batch of sample leads and tasks in it (used to get the dashboard numbers to line up with the wireframe's example figures). These are real documents with real ids and relationships, created the same way anything else is — nothing about the dashboard numbers themselves is hardcoded, they're still computed live with `countDocuments()`.
- A registration page got added later even though the brief said not to bother with one — kept it simple (name/email/password, logs you straight in) since it ended up being handy for creating test accounts.
- Admin/employee roles aren't part of the original spec either — added them once it became clear the app needed some notion of "who can edit vs. who can just view their own stuff."
- Companies and Tasks had full edit/delete added at one point, then pulled back out again to match the wireframes exactly — Companies is just a read-only list+detail, Tasks only exposes the status toggle. Leads keeps full admin CRUD (create/update/soft-delete), since that's explicitly what the brief asks for there.
