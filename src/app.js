const express = require('express');
const apiRoutes = require('./routes/apiRoutes');
const redirectRoutes = require('./routes/redirectRoutes');
const { 
  requestLogger, 
  errorHandler, 
  notFoundHandler, 
  rateLimit, 
  securityHeaders 
} = require('./middleware');
const logger = require('./config/logger');

// Create Express application
const app = express();

// Trust proxy for accurate IP addresses
app.set('trust proxy', true);

// Security headers
app.use(securityHeaders);

// CORS configuration (basic implementation)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
});

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use(requestLogger);

// Rate limiting (100 requests per 15 minutes)
app.use(rateLimit(100, 15 * 60 * 1000));

// Root endpoint
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>URL Shortener Service</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                line-height: 1.6; 
                color: #333; 
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .container { 
                max-width: 800px; 
                margin: 20px;
                background: white;
                border-radius: 15px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                overflow: hidden;
            }
            .header { 
                background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
                color: white; 
                text-align: center; 
                padding: 40px 20px;
            }
            .header h1 { font-size: 2.5em; margin-bottom: 10px; }
            .header p { font-size: 1.2em; opacity: 0.9; }
            .content { padding: 40px; }
            .section { margin-bottom: 30px; }
            .section h2 { 
                color: #2c3e50; 
                margin-bottom: 15px; 
                font-size: 1.5em;
                border-bottom: 2px solid #3498db;
                padding-bottom: 5px;
            }
            .endpoint { 
                background: #f8f9fa; 
                border-left: 4px solid #3498db;
                padding: 15px; 
                margin: 10px 0; 
                border-radius: 5px;
            }
            .method { 
                font-weight: bold; 
                color: #e74c3c; 
                font-family: monospace;
                background: #ecf0f1;
                padding: 2px 8px;
                border-radius: 3px;
                margin-right: 10px;
            }
            .method.get { color: #27ae60; }
            .method.post { color: #e74c3c; }
            .method.delete { color: #e67e22; }
            .url { font-family: monospace; color: #2c3e50; }
            .description { color: #7f8c8d; margin-top: 5px; }
            .demo-section {
                background: #e8f5e8;
                padding: 20px;
                border-radius: 8px;
                border: 1px solid #d4edda;
            }
            .demo-url {
                background: #fff;
                padding: 10px;
                border-radius: 5px;
                border: 1px solid #ddd;
                margin: 5px 0;
                font-family: monospace;
            }
            .demo-url a {
                color: #3498db;
                text-decoration: none;
            }
            .demo-url a:hover {
                text-decoration: underline;
            }
            .status { 
                display: inline-block;
                background: #27ae60;
                color: white;
                padding: 5px 15px;
                border-radius: 20px;
                font-size: 0.9em;
                font-weight: bold;
            }
            .footer {
                text-align: center;
                padding: 20px;
                background: #34495e;
                color: white;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🔗 URL Shortener Service</h1>
                <p>A robust Node.js microservice for URL shortening</p>
                <span class="status">✅ ONLINE</span>
            </div>
            
            <div class="content">
                <div class="section">
                    <h2>📊 Service Information</h2>
                    <p><strong>Version:</strong> 1.0.0</p>
                    <p><strong>Base URL:</strong> http://localhost:3000</p>
                    <p><strong>Status:</strong> Running & Ready</p>
                </div>

                <div class="section">
                    <h2>🚀 API Endpoints</h2>
                    
                    <div class="endpoint">
                        <span class="method post">POST</span>
                        <span class="url">/api/v1/shorten</span>
                        <div class="description">Create a new short URL</div>
                    </div>
                    
                    <div class="endpoint">
                        <span class="method get">GET</span>
                        <span class="url">/api/v1/stats/:shortcode</span>
                        <div class="description">Get URL statistics and analytics</div>
                    </div>
                    
                    <div class="endpoint">
                        <span class="method delete">DELETE</span>
                        <span class="url">/api/v1/deactivate/:shortcode</span>
                        <div class="description">Deactivate a URL</div>
                    </div>
                    
                    <div class="endpoint">
                        <span class="method get">GET</span>
                        <span class="url">/api/v1/health</span>
                        <div class="description">Health check endpoint</div>
                    </div>
                    
                    <div class="endpoint">
                        <span class="method get">GET</span>
                        <span class="url">/:shortcode</span>
                        <div class="description">Redirect to original URL</div>
                    </div>
                </div>

                <div class="section">
                    <h2>🧪 Quick Test</h2>
                    <div class="demo-section">
                        <p><strong>Try these endpoints:</strong></p>
                        <div class="demo-url">
                            <a href="/api/v1/health" target="_blank">Health Check →</a>
                        </div>
                        <div class="demo-url">
                            <a href="/google-search" target="_blank">Demo Short URL (Google) →</a>
                        </div>
                        <div class="demo-url">
                            <a href="/nodejs-docs" target="_blank">Demo Short URL (Node.js) →</a>
                        </div>
                    </div>
                </div>

                <div class="section">
                    <h2>📖 Usage Example</h2>
                    <div style="background: #2c3e50; color: #ecf0f1; padding: 15px; border-radius: 5px; font-family: monospace; overflow-x: auto;">
curl -X POST http://localhost:3000/api/v1/shorten \\<br>
&nbsp;&nbsp;-H "Content-Type: application/json" \\<br>
&nbsp;&nbsp;-d '{"longUrl":"https://example.com","validity":60}'
                    </div>
                </div>
            </div>

            <div class="footer">
                <p>Built with ❤️ by CSE Students | Node.js + Express + SQLite</p>
            </div>
        </div>
    </body>
    </html>
  `);
});

// API routes
app.use('/api/v1', apiRoutes);

// Redirect routes (must be last)
app.use('/', redirectRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

module.exports = app;
