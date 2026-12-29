const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || !uri.trim()) {
    throw new Error(
      'MONGODB_URI is not set. Please add your MongoDB Atlas connection string to backend/.env'
    );
  }

  const conn = await mongoose.connect(uri.trim(), {
    dbName: 'CampusLostFoundDB',
  });

  console.log(
    `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
  );
  return conn;
};

module.exports = connectDB;
