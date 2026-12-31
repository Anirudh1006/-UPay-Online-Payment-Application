# 💳 UPay – Online Payment Application

PhonePay is a MERN stack-based digital payment application designed to simulate online money transfers, user authentication, wallet management, and transaction tracking.

The project focuses on secure backend development, RESTful APIs, database management, and digital payment workflows.

## 🚀 Features

- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Digital wallet management
- Money transfer between users
- Balance enquiry
- Transaction history
- Protected API routes
- Responsive user interface

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Node.js | Backend runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | Database modelling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Postman | API testing |
| Git & GitHub | Version control |

## 📂 Project Structure

```text
PhonePay/
├── frontend/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   ├── package.json
│   └── .env
├── .gitignore
└── README.md
```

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

## 🔐 Security

- Password encryption through secure hashing
- Token-based authentication
- Protected routes
- Environment variables for sensitive credentials

## 🎯 Learning Objectives

- Building RESTful APIs
- Implementing authentication and authorization
- Managing MongoDB databases
- Understanding financial transaction workflows
- Developing scalable backend architecture

## 🔮 Future Improvements

- UPI payment integration
- QR code payments
- OTP verification
- Two-factor authentication
- Transaction notifications
- Atomic database transactions
- API rate limiting
- Swagger API documentation
- Docker deployment

## ⚠️ Disclaimer

This application is developed for educational and demonstration purposes. It does not process real financial transactions.

## 👨‍💻 Developer

**Anirudh Kumar Thakur**

- GitHub: https://github.com/Anirudh1006
- LinkedIn: https://linkedin.com/in/anirudh1010/

## ⭐ Support

If you find this project useful, consider giving the repository a star!
