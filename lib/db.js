const { MongoClient } = require('mongodb');
let connection;

async function db() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        const error = new Error('Missing MONGODB_URI');
        error.code = 'DB_CONFIG';
        throw error;
    }
    if (!connection) {
        const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000, connectTimeoutMS: 8000 });
        connection = client.connect().catch(async error => {
            connection = null;
            await client.close().catch(() => {});
            throw error;
        });
    }
    return (await connection).db('jchristmas').collection('sessions');
}

db.report = function (error, res) {
    console.error('JChristmas database failure', { name: error.name, code: error.code });
    let message = 'Database request failed. Check Vercel function logs.';
    if (error.code === 'DB_CONFIG') message = 'MONGODB_URI is missing in Vercel environment variables.';
    else if (error.name === 'MongoParseError') message = 'Invalid MongoDB connection URI.';
    else if (error.code === 18 || error.code === 8000) message = 'MongoDB authentication failed. Check database credentials.';
    else if (error.name === 'MongoServerSelectionError' || error.name === 'MongoNetworkError') message = 'Cannot reach MongoDB. Check Atlas network access and cluster status.';
    else if (error.code === 13) message = 'MongoDB user lacks database permissions.';
    return res.status(500).json({ error: message });
};
module.exports = db;