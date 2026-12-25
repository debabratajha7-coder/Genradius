import mongoose from "mongoose";

function getMongoUri(): string {
  return (process.env.MONGODB_URI || "").trim();
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

global.mongooseCache = cached;

export function useMemoryCatalog(): boolean {
  const uri = getMongoUri();
  return process.env.USE_MEMORY_CATALOG === "true" || !uri;
}

export async function connectDB(): Promise<typeof mongoose | null> {
  if (useMemoryCatalog()) return null;

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (mongoose.connection.readyState !== 2) {
    cached.conn = null;
    cached.promise = mongoose.connect(getMongoUri(), {
      bufferCommands: false,
      maxPoolSize: 1,
      serverSelectionTimeoutMS: 10000,
    });
  }

  try {
    cached.conn = await cached.promise!;
    return cached.conn;
  } catch (error) {
    cached.conn = null;
    cached.promise = null;
    throw error;
  }
}
