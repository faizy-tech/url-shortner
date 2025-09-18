# 🚀 URL Shortener Project - Complete Implementation

## 📁 Project Structure

```
url-shortner/
├── 📁 .github/
│   └── copilot-instructions.md    # GitHub Copilot configuration
├── 📁 .vscode/
│   └── tasks.json                 # VS Code task configuration
├── 📁 docs/
│   └── API-Examples.md            # API usage examples
├── 📁 examples/
│   └── demo.js                    # JavaScript demo examples
├── 📁 logs/                       # Log files (auto-created)
├── 📁 src/
│   ├── 📁 config/
│   │   ├── database.js            # SQLite database setup
│   │   └── logger.js              # Winston logger configuration
│   ├── 📁 controllers/
│   │   └── urlController.js       # HTTP request handlers
│   ├── 📁 middleware/
│   │   └── index.js               # Custom middleware (rate limiting, security)
│   ├── 📁 routes/
│   │   ├── apiRoutes.js           # API route definitions
│   │   └── redirectRoutes.js      # Redirect route definitions
│   ├── 📁 services/
│   │   └── urlService.js          # Core business logic
│   ├── app.js                     # Express application setup
│   └── index.js                   # Server entry point
├── 📁 test/
│   └── manual-test.js             # Node.js test script
├── .env                           # Environment variables
├── .env.example                   # Environment template
├── .gitignore                     # Git ignore rules
├── database.sqlite                # SQLite database (auto-created)
├── package.json                   # Project dependencies and scripts
├── README.md                      # Complete documentation
└── test-api.ps1                   # PowerShell test script
```

## 🔧 Technical Implementation Details

### Architecture Pattern
- **Layered Architecture**: Clear separation between routes, controllers, services, and data access
- **Dependency Injection**: Services injected into controllers
- **Error Handling**: Comprehensive error handling with proper HTTP status codes
- **Logging**: Structured logging with Winston
- **Configuration**: Environment-based configuration

### Database Design
```sql
-- URLs table (main data)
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

-- Clicks table (analytics)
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

### Key Features Implemented

#### 1. **URL Shortening Service** (`src/services/urlService.js`)
- Generate unique shortcodes using nanoid
- Support custom shortcodes with validation
- URL expiration handling
- Duplicate detection
- Click tracking with analytics

#### 2. **HTTP Controllers** (`src/controllers/urlController.js`)
- RESTful API endpoints
- Input validation
- Error handling with proper HTTP status codes
- Response formatting

#### 3. **Middleware Stack** (`src/middleware/index.js`)
- Request logging
- Rate limiting (100 requests/15 minutes)
- Security headers (XSS, CSRF protection)
- Error handling middleware
- CORS support

#### 4. **Database Layer** (`src/config/database.js`)
- SQLite with proper indexing
- Transaction support
- Connection pooling
- Graceful shutdown

#### 5. **Configuration Management** (`src/config/`)
- Environment-based configuration
- Structured logging with rotation
- Development/production modes

## 🎯 CSE Student Coding Style Features

### 1. **Clean Code Principles**
- Meaningful variable and function names
- Single responsibility principle
- DRY (Don't Repeat Yourself)
- Proper commenting and documentation

### 2. **Error Handling**
```javascript
try {
  const result = await urlService.createShortUrl(params);
  logger.info(`Short URL created: ${result.shortcode}`);
  return res.status(201).json({ success: true, data: result });
} catch (error) {
  logger.error('Error creating short URL:', error);
  return res.status(400).json({ 
    success: false, 
    error: error.message,
    code: 'VALIDATION_ERROR'
  });
}
```

### 3. **Async/Await Pattern**
```javascript
async function createShortUrl({ longUrl, validity, shortcode }) {
  const db = getDatabase();
  
  // Validate input
  if (!validUrl.isUri(longUrl)) {
    throw new Error('Invalid URL provided');
  }
  
  // Generate or validate shortcode
  const finalShortcode = shortcode || await this.generateUniqueShortcode();
  
  // Database transaction
  await db.run('BEGIN TRANSACTION');
  try {
    await db.run('INSERT INTO urls (...) VALUES (...)', [...]);
    await db.run('COMMIT');
    return result;
  } catch (error) {
    await db.run('ROLLBACK');
    throw error;
  }
}
```

### 4. **Configuration Management**
```javascript
class UrlService {
  constructor() {
    this.baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    this.defaultValidityMinutes = parseInt(process.env.DEFAULT_VALIDITY_MINUTES) || 1440;
    this.shortcodeLength = parseInt(process.env.SHORTCODE_LENGTH) || 7;
  }
}
```

### 5. **Comprehensive Logging**
```javascript
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});
```

## 🚀 How to Run

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Server**
   ```bash
   npm start
   ```

3. **Run Tests**
   ```bash
   # Node.js test
   npm test
   
   # PowerShell test
   .\test-api.ps1
   
   # JavaScript demo
   npm run demo
   ```

## 📊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API documentation |
| GET | `/api/v1/health` | Health check |
| POST | `/api/v1/shorten` | Create short URL |
| GET | `/api/v1/stats/:shortcode` | Get URL statistics |
| DELETE | `/api/v1/deactivate/:shortcode` | Deactivate URL |
| GET | `/:shortcode` | Redirect to original URL |

## 🔒 Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: URL format and shortcode format validation
- **SQL Injection Protection**: Parameterized queries
- **XSS Protection**: Security headers
- **Error Information Leakage**: Sanitized error messages
- **CORS Support**: Configurable cross-origin policies

## 📈 Performance Optimizations

- **Database Indexing**: Optimized queries with proper indexes
- **Connection Management**: Efficient SQLite connection handling
- **Memory Management**: Proper cleanup and garbage collection
- **Logging Rotation**: Prevents log files from growing too large

## 🎓 Learning Outcomes

This project demonstrates:
- **Backend Architecture**: Proper layered architecture design
- **Database Design**: Relational database modeling and optimization
- **API Design**: RESTful API principles and best practices
- **Error Handling**: Comprehensive error management
- **Security**: Web application security best practices
- **Testing**: API testing and validation
- **Documentation**: Technical documentation writing
- **Configuration**: Environment-based configuration management

---

**🎯 This implementation showcases the coding style and best practices expected from a 4th year CSE student, with clean architecture, proper error handling, comprehensive documentation, and production-ready features.**
