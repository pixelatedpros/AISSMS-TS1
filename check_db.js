require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error('MONGODB_URI is missing');
    process.exit(1);
}

async function run() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        // We don't have the models here, so we'll use raw collection access
        const db = mongoose.connection.db;
        const campaigns = await db.collection('campaigns').find().limit(1).toArray();

        if (campaigns.length === 0) {
            console.log('No campaigns found in DB');
        } else {
            const id = campaigns[0]._id.toString();
            console.log(`Found campaign ID: ${id}`);
            console.log('Campaign data:', JSON.stringify(campaigns[0], null, 2));
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err.message);
    }
}

run();
