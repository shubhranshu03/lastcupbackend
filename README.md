# lastcup Backend API

A robust Express.js backend for the lastcup caffeine tracker application.

## Features

- ✅ User authentication (signup/login with JWT)
- ✅ Drink logging and management
- ✅ Real-time caffeine tracking with decay calculation
- ✅ Dashboard analytics and statistics
- ✅ Weekly streak tracking
- ✅ Jitter zone detection (400mg+ warning)
- ✅ Sleep impact calculation
- ✅ User preferences management

## Tech Stack

- **Framework:** Express.js
- **Database:** MongoDB
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **Environment:** Node.js with dotenv

## Installation

1. Clone or navigate to the project:
```bash
cd lastcupbackend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the template:
```bash
cp .env.example .env
```

4. Configure your environment variables:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/lastcup
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
```

## Running the Server

### Development (with auto-reload):
```bash
npm run dev
```

### Production:
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Drinks
- `POST /api/drinks` - Log a new drink
- `GET /api/drinks` - Get all drinks (with pagination)
- `GET /api/drinks/today` - Get today's drinks
- `PUT /api/drinks/:drinkId` - Update a drink
- `DELETE /api/drinks/:drinkId` - Delete a drink

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/weekly` - Get weekly chart data
- `GET /api/dashboard/streak` - Get current streak

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `POST /api/user/change-password` - Change password
- `DELETE /api/user/account` - Delete account

## Database Setup

Make sure MongoDB is installed and running:

```bash
# On Windows
mongod

# On macOS (using Homebrew)
brew services start mongodb-community

# On Linux
sudo systemctl start mongod
```

## Environment Variables

- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `FRONTEND_URL` - Frontend URL for CORS
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT signing
- `JWT_EXPIRE` - JWT token expiration time

## API Response Format

All responses follow this format:

```json
{
  "success": true/false,
  "message": "Description of response",
  "data": {}
}
```

## Error Handling

The API returns appropriate HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

## Security Notes

- Always use HTTPS in production
- Keep `JWT_SECRET` secure and unique
- Use strong passwords (minimum 6 characters)
- Validate all user inputs
- Keep dependencies updated

## Future Enhancements

- [ ] Email verification
- [ ] Password reset functionality
- [ ] Rate limiting
- [ ] Advanced analytics
- [ ] Notification system
- [ ] Social features
- [ ] Integration with payment providers (Stripe)

## Support

For issues or questions, contact: support@lastcup.app
