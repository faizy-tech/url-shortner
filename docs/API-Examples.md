# URL Shortener Service - API Examples

This document provides practical examples of how to use the URL Shortener API.

## PowerShell Examples

### 1. Health Check
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/health" -Method GET
```

### 2. Create Short URL
```powershell
$body = @{
    longUrl = "https://github.com/microsoft/vscode"
    validity = 120
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/v1/shorten" -Method POST -Body $body -ContentType "application/json"
```

### 3. Create Custom Short URL
```powershell
$body = @{
    longUrl = "https://nodejs.org"
    shortcode = "nodejs-org"
    validity = 1440
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/v1/shorten" -Method POST -Body $body -ContentType "application/json"
```

### 4. Get URL Statistics
```powershell
# Replace 'abc123' with your actual shortcode
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/stats/abc123" -Method GET
```

### 5. Test Redirect
```powershell
# This will show the redirect response
Invoke-WebRequest -Uri "http://localhost:3000/abc123" -MaximumRedirection 0
```

### 6. Deactivate URL
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/deactivate/abc123" -Method DELETE
```

## cURL Examples (for Windows)

### 1. Health Check
```bash
curl http://localhost:3000/api/v1/health
```

### 2. Create Short URL
```bash
curl -X POST http://localhost:3000/api/v1/shorten ^
-H "Content-Type: application/json" ^
-d "{\"longUrl\":\"https://github.com/microsoft/vscode\",\"validity\":120}"
```

### 3. Create Custom Short URL
```bash
curl -X POST http://localhost:3000/api/v1/shorten ^
-H "Content-Type: application/json" ^
-d "{\"longUrl\":\"https://nodejs.org\",\"shortcode\":\"nodejs-org\"}"
```

### 4. Get Statistics
```bash
curl http://localhost:3000/api/v1/stats/nodejs-org
```

### 5. Test Redirect
```bash
curl -L http://localhost:3000/nodejs-org
```

## Complete PowerShell Test Script

```powershell
# URL Shortener API Test Script
$baseUrl = "http://localhost:3000"

Write-Host "🧪 Testing URL Shortener Service..." -ForegroundColor Green

# Test 1: Health Check
Write-Host "`n1. Testing health check..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/api/v1/health" -Method GET
    Write-Host "✅ Health check passed: $($health.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Health check failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 2: Create Short URL
Write-Host "`n2. Creating short URL..." -ForegroundColor Yellow
$createBody = @{
    longUrl = "https://github.com/microsoft/vscode"
    validity = 60
} | ConvertTo-Json

try {
    $created = Invoke-RestMethod -Uri "$baseUrl/api/v1/shorten" -Method POST -Body $createBody -ContentType "application/json"
    $shortcode = $created.data.shortcode
    Write-Host "✅ Short URL created: $($created.data.shortUrl)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create short URL: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 3: Create Custom Shortcode
Write-Host "`n3. Creating custom shortcode..." -ForegroundColor Yellow
$customBody = @{
    longUrl = "https://nodejs.org"
    shortcode = "nodejs-official"
} | ConvertTo-Json

try {
    $custom = Invoke-RestMethod -Uri "$baseUrl/api/v1/shorten" -Method POST -Body $customBody -ContentType "application/json"
    Write-Host "✅ Custom shortcode created: $($custom.data.shortUrl)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create custom shortcode: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Get Statistics
Write-Host "`n4. Getting statistics..." -ForegroundColor Yellow
try {
    $stats = Invoke-RestMethod -Uri "$baseUrl/api/v1/stats/$shortcode" -Method GET
    Write-Host "✅ Statistics retrieved:" -ForegroundColor Green
    Write-Host "   - Total clicks: $($stats.data.totalClicks)" -ForegroundColor Cyan
    Write-Host "   - Created at: $($stats.data.createdAt)" -ForegroundColor Cyan
    Write-Host "   - Expires at: $($stats.data.expiresAt)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Failed to get statistics: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Test Redirect
Write-Host "`n5. Testing redirect..." -ForegroundColor Yellow
try {
    $redirect = Invoke-WebRequest -Uri "$baseUrl/$shortcode" -MaximumRedirection 0 -ErrorAction SilentlyContinue
    if ($redirect.StatusCode -eq 302) {
        Write-Host "✅ Redirect working correctly" -ForegroundColor Green
    }
} catch {
    if ($_.Exception.Response.StatusCode -eq 302) {
        Write-Host "✅ Redirect working correctly" -ForegroundColor Green
    } else {
        Write-Host "❌ Redirect test failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n🎉 All tests completed!" -ForegroundColor Green
Write-Host "`n📝 Try visiting these URLs in your browser:" -ForegroundColor Yellow
Write-Host "   - $baseUrl/$shortcode" -ForegroundColor Cyan
Write-Host "   - $baseUrl/nodejs-official" -ForegroundColor Cyan
```

Save this script as `test-api.ps1` and run it with:
```powershell
.\test-api.ps1
```
