/**
 * URL Shortener Service Demo
 * 
 * This file demonstrates how to use the URL shortener service programmatically.
 * You can run this after starting the server to see it in action.
 */

const axios = require('axios');
const BASE_URL = 'http://localhost:3000';

// Example 1: Create a simple short URL
async function createShortUrl() {
  try {
    const response = await axios.post(`${BASE_URL}/api/v1/shorten`, {
      longUrl: 'https://github.com/microsoft/vscode',
      validity: 120 // 2 hours
    });

    console.log('Short URL created:', response.data.data.shortUrl);
    return response.data.data.shortcode;
  } catch (error) {
    console.error('Error creating short URL:', error.message);
    return null;
  }
}

// Example 2: Create a custom shortcode
async function createCustomShortUrl() {
  try {
    const response = await axios.post(`${BASE_URL}/api/v1/shorten`, {
      longUrl: 'https://nodejs.org/en/docs/',
      shortcode: 'nodejs-docs-demo',
      validity: 1440 // 24 hours
    });

    console.log('Custom short URL created:', response.data.data.shortUrl);
    return response.data.data.shortcode;
  } catch (error) {
    console.error('Error creating custom short URL:', error.message);
    return null;
  }
}

// Example 3: Get URL statistics
async function getUrlStats(shortcode) {
  try {
    const response = await axios.get(`${BASE_URL}/api/v1/stats/${shortcode}`);
    
    console.log('URL Statistics:');
    console.log('- Total clicks:', response.data.data.totalClicks);
    console.log('- Created at:', response.data.data.createdAt);
    console.log('- Expires at:', response.data.data.expiresAt);
    console.log('- Is active:', response.data.data.isActive);
    
    return response.data.data;
  } catch (error) {
    console.error('Error getting statistics:', error.message);
    return null;
  }
}

// Example 4: Complete workflow
async function demoWorkflow() {
  try {
    console.log('🚀 Starting URL Shortener Demo...\n');

    // Create a short URL
    console.log('1. Creating a short URL...');
    const shortcode1 = await createShortUrl();
    
    // Create a custom short URL
    console.log('\n2. Creating a custom short URL...');
    const shortcode2 = await createCustomShortUrl();
    
    // Get statistics for the first URL
    console.log('\n3. Getting statistics...');
    await getUrlStats(shortcode1);
    
    console.log('\n✅ Demo completed successfully!');
    console.log(`\n📝 Try visiting these URLs in your browser:`);
    console.log(`   - ${BASE_URL}/${shortcode1}`);
    console.log(`   - ${BASE_URL}/${shortcode2}`);
    
  } catch (error) {
    console.error('❌ Demo failed:', error.message);
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createShortUrl,
    createCustomShortUrl,
    getUrlStats,
    demoWorkflow
  };
}

// Run demo if this file is executed directly
if (typeof window === 'undefined' && require.main === module) {
  demoWorkflow();
}
