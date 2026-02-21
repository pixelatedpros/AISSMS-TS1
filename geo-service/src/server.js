const app = require('./app');
// const mongoose = require('mongoose'); // Disabled for stateless MVP

const PORT = process.env.PORT || 5000;

// MVP Fast Boot without MongoDB
app.listen(PORT, () => {
    console.log(`🚀 Geo Analysis Service running statelessly on port ${PORT}`);
});
