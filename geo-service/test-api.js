const axios = require('axios');

async function testAnalysis() {
    try {
        console.log('Sending analysis request...');
        const response = await axios.post('http://localhost:5000/api/geo/analyze', {
            location: "Navale Bridge, Pune, Maharashtra"
        });
        console.log('Analysis Result:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
        console.log('\nNOTE: Make sure the server is running (npm run dev) and MongoDB is active.');
    }
}

testAnalysis();
