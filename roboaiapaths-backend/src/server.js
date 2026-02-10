const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

const app = require('./app');

// Database Connection
const DB = process.env.MONGODB_URI.replace(
    '<PASSWORD>',
    process.env.DATABASE_PASSWORD
);

// Uncomment when ready to connect
mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log('DB connection successful!'))
    .catch((err) => console.error('DB connection error:', err));

const port = process.env.PORT || 5000;
const server = app.listen(port, () => {
    console.log(`App running on port ${port}...`);
});

// Handle unhandled rejections
process.on('unhandledRejection', (err) => {
    console.log('UNHANDLED REJECTION! 💥 Shutting down...');
    console.log(err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});
