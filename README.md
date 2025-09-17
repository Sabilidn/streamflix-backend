# Streamflix Backend API

Backend untuk aplikasi streaming video Streamflix menggunakan Node.js, Express, dan MongoDB.

## Fitur

- ✅ Autentikasi user (register, login, JWT)
- ✅ Manajemen konten (movies & series)
- ✅ Watchlist user
- ✅ Continue watching
- ✅ User preferences
- ✅ API endpoints lengkap

## Instalasi

1. Install dependencies:
```bash
npm install
```

2. Setup environment variables di file `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/streamflix
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

3. Pastikan MongoDB berjalan

4. Jalankan server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Content
- `GET /api/content` - Get semua konten
- `GET /api/content/:id` - Get konten by ID
- `POST /api/content` - Buat konten baru (admin)

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `POST /api/user/watchlist/:contentId` - Add to watchlist
- `DELETE /api/user/watchlist/:contentId` - Remove from watchlist
- `POST /api/user/continue-watching` - Update continue watching

## Database Schema

### User
- username, email, password
- profilePicture, subscription
- watchlist[], continueWatching[]
- preferences {genres[], languages[]}

### Content
- title, description, type (movie/series)
- genres[], releaseYear, duration, rating
- posterUrl, thumbnailUrl, videoUrl, trailerUrl
- quality[], languages[], imdbRating
- seasons[] (untuk series)
- isFeatured, isTrending, viewCount
- cast[], director[], tags[]

## Security Features

- Password hashing dengan bcrypt
- JWT authentication
- Input validation dengan express-validator
- CORS enabled
- Error handling yang aman
