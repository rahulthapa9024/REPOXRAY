import mongoose from 'mongoose';

export async function connectDatabase() {
    const connectionString = process.env.DB_CONNECT_STRING;

    if (!connectionString) {
        throw new Error('DB_CONNECT_STRING is not configured.');
    }

    await mongoose.connect(connectionString);
    console.log('MongoDB connected');
}
