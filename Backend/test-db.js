const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

const uri = process.env.DATABASE_URL;
console.log('Attempting to connect to:', uri.replace(/:([^@]+)@/, ':****@'));

async function test() {
    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log('SUCCESS: Connected to MongoDB');
        await mongoose.connection.close();
        process.exit(0);
    } catch (err) {
        console.error('FAILURE: Could not connect to MongoDB');
        console.error(err);
        process.exit(1);
    }
}

test();
