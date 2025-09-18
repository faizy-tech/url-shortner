# 🔗 URL Shortener Microservice

A robust and scalable URL shortener service built with Node.js, Express.js, and SQLite. This project demonstrates clean architecture, proper error handling, and production-ready features.

## ✨ Features

- **URL Shortening**: Convert long URLs into short, shareable links
- **Custom Shortcodes**: Support for user-defined shortcodes
- **Click Analytics**: Detailed tracking of clicks with IP, user agent, and timestamp
- **URL Expiration**: Configurable expiration times for links
- **Rate Limiting**: Protection against abuse with configurable limits
- **Soft Delete**: Deactivate URLs without losing data
- **Comprehensive Logging**: Winston-based logging with rotation
- **Security Headers**: Built-in security middleware
- **Graceful Shutdown**: Proper cleanup on application termination
- **Health Checks**: Built-in health monitoring endpoint

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone and setup the project**
   ```bash
   cd url-shortner
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` file with your preferred settings.

3. **Start the server**
   ```bash
   npm start
   ```

The server will start on `http://localhost:3000` by default.

## 📋 API Documentation

### Base URL
```
http://localhost:3000
```

### Endpoints

#### 1. Create Short URL
**POST** `/api/v1/shorten`

**Request Body:**
```json
{
  "longUrl": "https://www.example.com/very/long/url",
  "validity": 1440,
  "shortcode": "custom-code"
}
```

**Parameters:**
- `longUrl` (required): The original URL to shorten
- `validity` (optional): Expiration time in minutes (default: 1440 = 24 hours)
- `shortcode` (optional): Custom shortcode (letters, numbers, hyphens, underscores)

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "shortUrl": "http://localhost:3000/abc123",
    "shortcode": "abc123",
    "longUrl": "https://www.example.com/very/long/url",
    "expiresAt": "2025-09-19T12:00:00.000Z",
    "createdAt": "2025-09-18T12:00:00.000Z"
  },
  "message": "Short URL created successfully"
}
```

#### 2. Get URL Statistics
**GET** `/api/v1/stats/{shortcode}`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "shortcode": "abc123",
    "longUrl": "https://www.example.com/very/long/url",
    "shortUrl": "http://localhost:3000/abc123",
    "createdAt": "2025-09-18T12:00:00.000Z",
    "expiresAt": "2025-09-19T12:00:00.000Z",
    "totalClicks": 42,
    "isActive": true,
    "lastClickedAt": "2025-09-18T14:30:00.000Z",
    "recentClicks": [...],
    "dailyClickStats": [...]
  },
  "message": "Statistics retrieved successfully"
}
```

#### 3. Redirect to Original URL
**GET** `/{shortcode}`

Redirects to the original URL and logs the click.

#### 4. Deactivate URL
**DELETE** `/api/v1/deactivate/{shortcode}`

**Success Response (200):**
```json
{
  "success": true,
  "message": "URL deactivated successfully"
}
```

#### 5. Health Check
**GET** `/api/v1/health`

**Success Response (200):**
```json
{
  "success": true,
  "message": "URL Shortener Service is running!",
  "timestamp": "2025-09-18T12:00:00.000Z",
  "version": "1.0.0"
}
```

## 🧪 Usage Examples

### Using cURL

1. **Create a short URL:**
   ```bash
   curl -X POST http://localhost:3000/api/v1/shorten \
     -H "Content-Type: application/json" \
     -d '{
       "longUrl": "https://github.com/microsoft/vscode",
       "validity": 60
     }'
   ```

2. **Create with custom shortcode:**
   ```bash
   curl -X POST http://localhost:3000/api/v1/shorten \
     -H "Content-Type: application/json" \
     -d '{
       "longUrl": "https://nodejs.org",
       "shortcode": "nodejs-org"
     }'
   ```

3. **Get statistics:**
   ```bash
   curl http://localhost:3000/api/v1/stats/nodejs-org
   ```

4. **Test redirection:**
   ```bash
   curl -L http://localhost:3000/nodejs-org
   ```

### Using JavaScript (Fetch API)

```javascript
// Create short URL
const response = await fetch('http://localhost:3000/api/v1/shorten', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    longUrl: 'https://www.example.com',
    validity: 120 // 2 hours
  })
});

const result = await response.json();
console.log(result.data.shortUrl);
```

## 🏗️ Project Structure

```
url-shortner/
├── src/
│   ├── config/
│   │   ├── database.js      # Database connection and setup
│   │   └── logger.js        # Winston logger configuration
│   ├── controllers/
│   │   └── urlController.js # HTTP request handlers
│   ├── middleware/
│   │   └── index.js         # Custom middleware functions
│   ├── routes/
│   │   ├── apiRoutes.js     # API route definitions
│   │   └── redirectRoutes.js # Redirect route definitions
│   ├── services/
│   │   └── urlService.js    # Business logic layer
│   ├── app.js               # Express application setup
│   └── index.js             # Server entry point
├── logs/                    # Log files (created automatically)
├── .env                     # Environment variables
├── .env.example             # Environment variables template
├── .gitignore               # Git ignore rules
├── database.sqlite          # SQLite database (created automatically)
├── package.json             # Dependencies and scripts
└── README.md                # This file
```

## ⚙️ Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `BASE_URL` | `http://localhost:3000` | Base URL for short links |
| `DB_PATH` | `./database.sqlite` | SQLite database file path |
| `DEFAULT_VALIDITY_MINUTES` | `1440` | Default URL validity (24 hours) |
| `SHORTCODE_LENGTH` | `7` | Length of generated shortcodes |

### Database Schema

#### URLs Table
```sql
CREATE TABLE urls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  long_url TEXT NOT NULL,
  short_code TEXT NOT NULL UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  total_clicks INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT 1,
  created_by TEXT DEFAULT 'anonymous'
);
```

#### Clicks Table
```sql
CREATE TABLE clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  url_id INTEGER NOT NULL,
  clicked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ip_address TEXT,
  user_agent TEXT,
  referer TEXT,
  FOREIGN KEY (url_id) REFERENCES urls(id) ON DELETE CASCADE
);
```

## 🔒 Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Security Headers**: XSS protection, content type options, frame options
- **Input Validation**: URL format validation and shortcode format validation
- **SQL Injection Protection**: Parameterized queries with SQLite
- **Error Handling**: Secure error messages without information leakage

## 📊 Monitoring & Logging

- **Winston Logger**: Structured logging with file rotation
- **Request Logging**: All HTTP requests are logged with timing
- **Error Tracking**: Comprehensive error logging with stack traces
- **Health Checks**: Built-in endpoint for service monitoring

## 🛠️ Development

### Available Scripts

- `npm start` - Start the production server
- `npm run dev` - Start the development server

### Adding New Features

1. **Services**: Add business logic to `src/services/`
2. **Controllers**: Add HTTP handlers to `src/controllers/`
3. **Routes**: Define new routes in `src/routes/`
4. **Middleware**: Add custom middleware to `src/middleware/`

## 🚀 Deployment

### Production Checklist

1. Set `NODE_ENV=production`
2. Configure proper `BASE_URL`
3. Set up log rotation
4. Configure reverse proxy (nginx/Apache)
5. Set up database backups
6. Configure SSL certificate
7. Set up monitoring and alerts

### Docker Deployment (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src/ ./src/
EXPOSE 3000
CMD ["npm", "start"]
```

## 📈 Performance

- **Database Indexing**: Optimized queries with proper indexes
- **Connection Pooling**: SQLite connection management
- **Memory Management**: Efficient request handling
- **Caching**: Rate limiting cache for performance

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎯 Roadmap

- [ ] Redis caching layer
- [ ] User authentication and authorization
- [ ] Bulk URL shortening
- [ ] Advanced analytics dashboard
- [ ] QR code generation
- [ ] Custom domains support
- [ ] API rate limiting per user
- [ ] WebSocket real-time analytics

---

**Made with ❤️ by CSE Students**

For questions or support, please open an issue in the repository.
