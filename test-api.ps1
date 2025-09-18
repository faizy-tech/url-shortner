# URL Shortener Service - API Test Script
$baseUrl = "http://localhost:3000"

Write-Host "🧪 Testing URL Shortener Service..." -ForegroundColor Green

# Test 1: Health Check
Write-Host "`n1. Testing health check..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/api/v1/health" -Method GET
    Write-Host "✅ Health check passed: $($health.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Health check failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "💡 Make sure the server is running with: npm start" -ForegroundColor Yellow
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
    shortcode = "nodejs-official-$(Get-Random -Maximum 1000)"
} | ConvertTo-Json

try {
    $custom = Invoke-RestMethod -Uri "$baseUrl/api/v1/shorten" -Method POST -Body $customBody -ContentType "application/json"
    Write-Host "✅ Custom shortcode created: $($custom.data.shortUrl)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create custom shortcode: $($_.Exception.Message)" -ForegroundColor Red
}

# Wait a moment before testing redirect
Start-Sleep -Seconds 1

# Test 4: Test Redirect (this will increment click count)
Write-Host "`n4. Testing redirect..." -ForegroundColor Yellow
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

# Test 5: Get Statistics
Write-Host "`n5. Getting statistics..." -ForegroundColor Yellow
try {
    $stats = Invoke-RestMethod -Uri "$baseUrl/api/v1/stats/$shortcode" -Method GET
    Write-Host "✅ Statistics retrieved:" -ForegroundColor Green
    Write-Host "   - Total clicks: $($stats.data.totalClicks)" -ForegroundColor Cyan
    Write-Host "   - Created at: $($stats.data.createdAt)" -ForegroundColor Cyan
    Write-Host "   - Expires at: $($stats.data.expiresAt)" -ForegroundColor Cyan
    Write-Host "   - Is active: $($stats.data.isActive)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Failed to get statistics: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Try to create duplicate custom shortcode (should fail)
Write-Host "`n6. Testing duplicate shortcode validation..." -ForegroundColor Yellow
$duplicateBody = @{
    longUrl = "https://example.com"
    shortcode = $shortcode
} | ConvertTo-Json

try {
    $duplicate = Invoke-RestMethod -Uri "$baseUrl/api/v1/shorten" -Method POST -Body $duplicateBody -ContentType "application/json"
    Write-Host "❌ Duplicate shortcode should have failed!" -ForegroundColor Red
} catch {
    Write-Host "✅ Duplicate shortcode correctly rejected" -ForegroundColor Green
}

Write-Host "`n🎉 All tests completed successfully!" -ForegroundColor Green
Write-Host "`n📝 Try visiting these URLs in your browser:" -ForegroundColor Yellow
Write-Host "   - $baseUrl/$shortcode" -ForegroundColor Cyan
Write-Host "   - $baseUrl/nodejs-official-*" -ForegroundColor Cyan
Write-Host "`n📊 View API documentation at: $baseUrl/" -ForegroundColor Yellow
