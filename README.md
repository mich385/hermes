# Hermes Dispatch

Hermes Dispatch is a full-stack parcel booking and shipment-tracking application. Customers can register, create shipments, view their shipment history, and track parcels publicly. Administrators can view every shipment and update shipment status and tracking logs.

## Features

### Customer

- Register and log in with JWT authentication
- Create shipment bookings with sender and receiver details
- Generate a unique tracking code in the format `HRM-XXXXXX`
- Calculate an estimated shipment price from parcel weight
- View personal shipment history
- Track shipments through a public tracking page
- View ordered tracking history and shipment status

### Administrator

- Log in with an administrator account
- View shipments across all customers
- Filter shipments by tracking code or status
- Update status, location, and optional notes
- Add status entries to shipment tracking history
- Monitor pending, in-transit, and delivered shipment counts

### Public tracking

- Track a shipment without authentication
- View shipment route details and tracking timeline
- Open a tracking result directly through `/track/:code`

## Tech Stack

### Frontend

- React
- Vite
- React Router
- Axios
- Tailwind CSS
- TypeScript configuration
- Lucide React

### Backend

- Node.js
- Express
- PostgreSQL
- Prisma ORM
- Supabase-compatible PostgreSQL configuration
- JSON Web Tokens
- bcryptjs
- CORS
- dotenv

## Project Structure

```text
.
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   └── index.js
│   ├── .env.example
│   ├── package-lock.json
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── .gitignore
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Data Model

### User

| Field | Description |
|---|---|
| `id` | Auto-incrementing integer primary key |
| `name` | Display name |
| `email` | Unique login email |
| `password` | bcrypt password hash |
| `role` | `customer` or `admin` |
| `createdAt` | Account creation timestamp |

### Shipment

| Field | Description |
|---|---|
| `id` | Auto-incrementing integer primary key |
| `trackingCode` | Unique code such as `HRM-A1B2C3` |
| `userId` | Owning customer |
| `senderName` / `senderPhone` | Sender contact details |
| `pickupAddress` | Parcel pickup location |
| `receiverName` / `receiverPhone` | Receiver contact details |
| `deliveryAddress` | Final delivery location |
| `description` | Parcel description |
| `weightKg` | Parcel weight in kilograms |
| `price` | Calculated shipment price |
| `status` | Current shipment status |
| `createdAt` | Shipment creation timestamp |

### TrackingLog

Each shipment can have multiple tracking entries containing status, location, optional notes, and creation time.

## Prerequisites

Install the following before running the project:

- Node.js 18 or newer
- npm
- A PostgreSQL database
- A Supabase project, or another PostgreSQL provider

## Environment Configuration

Create `backend/.env` using `backend/.env.example` as a template:

```dotenv
DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST]:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres"
JWT_SECRET="replace-with-a-long-random-secret"
PORT=5000
```

### Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `DATABASE_URL` | Yes | Pooled application database connection |
| `DIRECT_URL` | Yes | Direct Prisma migration connection |
| `JWT_SECRET` | Yes | Signs and verifies authentication tokens |
| `PORT` | No | Backend port; defaults to `5000` |

Generate a suitable JWT secret with Node.js:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Do not commit real credentials or `.env` files.

## Installation

From the repository root:

```powershell
cd backend
npm install
```

Generate the Prisma client and apply the database schema:

```powershell
npx prisma generate
npx prisma db push
npm run prisma --if-present
```

Seed the administrator account:

```powershell
npx prisma db seed
```

The seed creates:

- Email: `admin@hermes.com`
- Password: `admin123`

Change the default password in production.

Install and start the frontend:

```powershell
cd ../frontend
npm install
npm run dev
```

## Running the Application

Open two terminals.

### Terminal 1: backend

```powershell
cd backend
npm run dev
```

The API will run at:

```text
http://localhost:5000
```

### Terminal 2: frontend

```powershell
cd frontend
npm run dev
```

Vite prints the local frontend URL, normally:

```text
http://localhost:5173
```

## Default Accounts

After running the database seed:

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@hermes.com` | `admin123` |

Customer accounts can be created through the registration interface at `/login`.

## API Reference

The backend base URL is `http://localhost:5000/api`.

### Health

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Checks API availability |

### Authentication

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Creates a customer account |
| `POST` | `/auth/login` | Public | Logs in and returns a JWT |

#### Register request

```json
{
  "name": "Michael",
  "email": "customer@example.com",
  "password": "secure-password"
}
```

#### Login request

```json
{
  "email": "customer@example.com",
  "password": "secure-password"
}
```

### Shipments

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/shipments/track/:code` | Public | Tracks a shipment |
| `POST` | `/shipments` | Bearer JWT | Creates a shipment |
| `GET` | `/shipments` | Bearer JWT | Lists customer or all admin shipments |
| `PUT` | `/shipments/:id/status` | Bearer JWT + admin | Updates status and tracking history |

#### Create shipment request

```json
{
  "senderName": "Jane Sender",
  "senderPhone": "+2348000000000",
  "pickupAddress": "Lagos, Nigeria",
  "receiverName": "John Receiver",
  "receiverPhone": "+2348111111111",
  "deliveryAddress": "Abuja, Nigeria",
  "description": "Documents",
  "weightKg": 2.5
}
```

#### Update status request

```json
{
  "status": "In Transit",
  "location": "Central Sorting Hub",
  "note": "Shipment departed the origin facility"
}
```

Protected endpoints require:

```http
Authorization: Bearer <jwt-token>
```

## Shipment Price Calculation

The backend uses the following formula:

```text
Price = 1500 + (weightKg × 500)
```

The result is returned as a numeric price and should be displayed with the application’s currency formatting policy.

## Tracking Statuses

Common shipment statuses used by the interface include:

- `Pending`
- `In Transit`
- `Out for Delivery`
- `Delivered`
- `Cancelled`

The backend does not currently enforce a server-side enum for status values, so the frontend and API clients should use a consistent status list.

## Frontend Routes

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing and public tracking page |
| `/track/:code` | Public | Direct shipment tracking link |
| `/login` | Public | Login and customer registration |
| `/dashboard` | Customer | Customer dashboard and shipment booking |
| `/admin` | Admin | Shipment management dashboard |

## Build for Production

Build the frontend:

```powershell
cd frontend
npm run build
```

The production bundle is generated in `frontend/dist`.

Start the backend in production:

```powershell
cd backend
npm start
```

When deploying, configure CORS and the frontend API base URL for the deployed backend domain.

## Database Commands

Useful Prisma commands:

```powershell
cd backend
npx prisma generate
npx prisma db push
npx prisma db seed
npx prisma studio
```

- `prisma generate` creates the Prisma client
- `prisma db push` synchronizes the schema without migrations
- `prisma db seed` runs `prisma/seed.js`
- `prisma studio` opens the visual database editor

For team and production work, consider replacing `db push` with versioned Prisma migrations.

## Troubleshooting

### Database connection fails

- Confirm `DATABASE_URL` and `DIRECT_URL` are correct
- Use the pooled URL for `DATABASE_URL`
- Use the direct URL for `DIRECT_URL`
- Confirm the database allows connections from the deployment IP
- Regenerate the Prisma client after schema changes

### Login or protected routes return 401

- Confirm `JWT_SECRET` is configured on the backend
- Confirm the frontend sends `Authorization: Bearer <token>`
- Confirm the token has not expired; tokens currently expire after 7 days

### Administrator route redirects to customer dashboard

- Confirm the account role is `admin`
- Run the seed or update the user role in the database

### Frontend cannot reach the backend

- Confirm the backend is running on port `5000`
- Confirm `frontend/src/api/client.js` points to the correct API URL
- Avoid mismatches between HTTP/HTTPS origins in deployed environments

## Development Recommendations

- Add central API base URL configuration using `VITE_API_URL`
- Add Prisma migrations for reproducible database changes
- Use role enums or a dedicated role model
- Enforce allowed shipment statuses in the backend
- Add validation for phone numbers and weight ranges
- Replace seeded default credentials before deployment
- Add automated API and React tests
- Configure global CORS, rate limiting, and security headers
- Add password reset and email notification workflows

## License

Add a license file and update this section with the chosen license before publishing the project.
