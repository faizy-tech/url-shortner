// Simple test script to demonstrate URL shortener functionality
// Run with: node test/manual-test.js

require('dotenv').config();
const axios = require('axios');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function runTests() {
  console.log('🧪 Testing URL Shortener Service...\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing health check...');
    const healthResponse = await axios.get(`${BASE_URL}/api/v1/health`);
    console.log('✅ Health check passed:', healthResponse.data.message);

    // Test 2: Create Short URL
    console.log('\n2. Creating short URL...');
    const createResponse = await axios.post(`${BASE_URL}/api/v1/shorten`, {
      longUrl: 'https://github.com/microsoft/vscode',
      validity: 60 // 1 hour
    });
    
    const shortUrl = createResponse.data.data.shortUrl;
    const shortcode = createResponse.data.data.shortcode;
    console.log('✅ Short URL created:', shortUrl);

    // Test 3: Create Custom Shortcode
    console.log('\n3. Creating custom shortcode...');
    const customResponse = await axios.post(`${BASE_URL}/api/v1/shorten`, {
      longUrl: 'https://nodejs.org',
      shortcode: 'nodejs-official'
    });
    console.log('✅ Custom shortcode created:', customResponse.data.data.shortUrl);

    // Wait a moment before testing redirect
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Test 4: Test Redirect (this will increment click count)
    console.log('\n4. Testing redirect...');
    try {
      await axios.get(`${BASE_URL}/${shortcode}`, { maxRedirects: 0 });
    } catch (error) {
      if (error.response && error.response.status === 302) {
        console.log('✅ Redirect working correctly');
      }
    }

    // Test 5: Get Statistics
    console.log('\n5. Getting statistics...');
    const statsResponse = await axios.get(`${BASE_URL}/api/v1/stats/${shortcode}`);
    console.log('✅ Statistics retrieved:');
    console.log(`   - Total clicks: ${statsResponse.data.data.totalClicks}`);
    console.log(`   - Created at: ${statsResponse.data.data.createdAt}`);
    console.log(`   - Expires at: ${statsResponse.data.data.expiresAt}`);

    console.log('\n🎉 All tests passed! URL Shortener is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Only run if server is running
axios.get(`${BASE_URL}/api/v1/health`)
  .then(() => runTests())
  .catch(() => {
    console.log('❌ Server is not running. Please start the server first with: npm start');
  });
