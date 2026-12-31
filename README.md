# 💳 UPay – Online Payment Application

# UPAY

UPAY is a full-stack digital wallet and payment platform with a responsive web interface, secure authentication, wallet operations, MPIN protection, and transaction history.

The backend uses Node.js, Express, and MongoDB, while the frontend is built with plain HTML, CSS, and JavaScript for a lightweight deployment without a separate build step.

## Features

- User registration and login with JWT authentication
- Email or phone number login
- Bcrypt-hashed passwords and 4-digit MPINs
- Wallet balance in paise
- Simulated wallet top-ups for development
- Secure money transfers by UPI ID or MongoDB user ID
- Transaction and wallet history
- User profile management
- Responsive desktop and mobile interface
- Swagger API documentation

## Tech Stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js |
| Server | Express |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens and Bcrypt |
| Frontend | HTML, CSS, and JavaScript |
| API Documentation | Swagger UI |

## Project Structure

```text
UPAY/
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── transactionController.js
│   │   └── walletController.js
│   ├── middleware/
│   │   └── protect.js
│   ├── models/
│   │   ├── transaction.js
│   │   └── user.js
│   └── routes/
│       ├── authRoutes.js
│       ├── transactionRoutes.js
│       └── walletRoutes.js
├── server.js
├── seed.js
├── swagger.js
├── swagger-output.json
└── package.json
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB running locally or a MongoDB connection string

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd UPAY
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root:

```env
PORT=3000
MONGO_URL=mongodb://127.0.0.1:27017/phonepay
JWT_SECRET=replace_with_a_long_random_secret
NODE_ENV=development
```

4. Start MongoDB.

5. Start the application:

```bash
npm start
```

For development with automatic restarts:

```bash
npm run dev
```

Open:

- Web application: `http://localhost:3000`
- Swagger documentation: `http://localhost:3000/api-docs`

## Database Seeding

The seed script creates three demo users and three successful sample transactions.

```bash
npm run seed
```

Demo login credentials:

| Email | Password | MPIN |
| --- | --- | --- |
| `anish@example.com` | `password123` | `1234` |
| `priya@example.com` | `password123` | `1234` |
| `rahul@example.com` | `password123` | `1234` |

> **Warning:** `seed.js` deletes existing users and transactions before inserting demo records. Use it only in a development database.

## API Overview

All protected endpoints require:

```text
Authorization: Bearer <jwt-token>
```

### Authentication

| Method | Endpoint | Description | Authentication |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register a user | No |
| `POST` | `/api/auth/login` | Login with email or phone | No |
| `POST` | `/api/auth/profile` | Get the current user profile | Yes |
| `POST` | `/api/auth/set-mpin` | Set a 4-digit MPIN | Yes |
| `POST` | `/api/auth/verify-mpin` | Verify the current MPIN | Yes |

### Wallet

| Method | Endpoint | Description | Authentication |
| --- | --- | --- | --- |
| `GET` | `/api/wallet/balance` | Get wallet balance | Yes |
| `POST` | `/api/wallet/add-money` | Add simulated funds | Yes |
| `GET` | `/api/wallet/history` | Get wallet transaction history | Yes |

### Transactions

| Method | Endpoint | Description | Authentication |
| --- | --- | --- | --- |
| `POST` | `/api/transactions/send` | Transfer money | Yes |
| `GET` | `/api/transactions/history` | Get transaction history | Yes |
| `GET` | `/api/transactions/:id` | Get a transaction by ID | Yes |

## Money Units

UPAY stores and accepts monetary amounts in **paise** in API responses and database records.

Examples:

- `100` paise = ₹1
- `1000` paise = ₹10
- `100000` paise = ₹1000

The frontend converts rupees to paise before submission and converts paise to formatted rupees when displaying balances.

## Example Requests

### Register

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","phone":"9999999999","password":"password123"}'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"emailorPhone":"test@example.com","password":"password123"}'
```

### Send Money

```bash
curl -X POST http://localhost:3000/api/transactions/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt-token>" \
  -d '{"receiverId":"name@phonepe","amount":5000,"mpin":"1234"}'
```

## Development Notes

- Simulated wallet funding is enabled only when `NODE_ENV=development`.
- JWT tokens expire after 30 days.
- Passwords must contain at least eight characters.
- MPINs must contain exactly four numeric digits.
- Transaction amounts must be positive safe integers.

## Production Checklist

Before deploying:

- Replace `JWT_SECRET` with a strong environment-specific value
- Use a managed MongoDB deployment
- Disable simulated funding or replace it with a verified payment provider
- Enable HTTPS
- Restrict CORS origins
- Add rate limiting and request validation
- Set secure logging and monitoring
- Rotate demo credentials and database data


## ⚠️ Disclaimer

This application is developed for educational and demonstration purposes. It does not process real financial transactions.

## 👨‍💻 Developer

**Anirudh Kumar Thakur**

- GitHub: https://github.com/Anirudh1006
- LinkedIn: https://linkedin.com/in/anirudh1010/

## ⭐ Support

If you find this project useful, consider giving the repository a star!


## License

This project is licensed under the ISC License.
