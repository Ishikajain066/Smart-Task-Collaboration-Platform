const mongoose = require('mongoose');

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB connected:', mongoose.connection.name);
    } catch (err) {
        console.error('❌ MongoDB connection failed:', err.message);
        console.error('   Check MONGO_URI in your .env file — see README for local / Atlas setup.');
        process.exit(1);
    }
}

module.exports = connectDB;
