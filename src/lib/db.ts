import mongoose from "mongoose";

function getMongoUri(): string {
  return (process.env.MONGODB_URI || "").trim();
}

const CF_CONTEXT_SYMBOL = Symbol.for("__cloudflare-context__");

function getCloudflareRequestContext(): object | null {
  const ctx = (globalThis as Record<symbol, unknown>)[CF_CONTEXT_SYMBOL];
  return ctx && typeof ctx === "object" ? ctx : null;
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  cfContext: object | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
  cfContext: null,
};

global.mongooseCache = cached;

export function useMemoryCatalog(): boolean {
  const uri = getMongoUri();
  return process.env.USE_MEMORY_CATALOG === "true" || !uri;
}

async function resetMongooseForNewRequest(): Promise<void> {
  const conn = mongoose.connection as unknown as {
    readyState: number;
    $wasForceClosed?: boolean;
    client?: { removeAllListeners?: () => void } | null;
    $initialConnection?: Promise<unknown> | null;
    close: (opts: { force: boolean; skipCloseClient: boolean }) => Promise<void>;
  };

  try {
    conn.client?.removeAllListeners?.();
  } catch {
    // Ignore errors from a previous request's torn-down IoContext.
  }

  conn.$wasForceClosed = false;

  if (conn.readyState === 0) return;

  // If a prior request was aborted while connecting (2) or disconnecting (3),
  // reset readyState first so close() never awaits events on a dead IoContext.
  if (conn.readyState === 2 || conn.readyState === 3) {
    conn.readyState = 0;
    conn.$initialConnection = null;
  }

  try {
    // force: false prevents Mongoose from permanently flagging $wasForceClosed;
    // skipCloseClient avoids I/O on TCP sockets owned by a finished request.
    await conn.close({ force: false, skipCloseClient: true });
  } catch {
    conn.readyState = 0;
  } finally {
    conn.$wasForceClosed = false;
  }
}

export async function connectDB(): Promise<typeof mongoose | null> {
  if (useMemoryCatalog()) return null;

  const cfContext = getCloudflareRequestContext();

  // Cloudflare Workers disallow reusing TCP sockets across requests.
  // Share one fresh connection across concurrent queries within the same
  // request, and reset/reconnect when a new request context arrives.
  if (cfContext) {
    if (cached.cfContext === cfContext) {
      if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
      }
      if (cached.promise) {
        return cached.promise;
      }
    }

    cached.cfContext = cfContext;
    cached.conn = null;
    cached.promise = (async () => {
      await resetMongooseForNewRequest();
      const conn = await mongoose.connect(getMongoUri(), {
        bufferCommands: false,
        maxPoolSize: 1,
        minPoolSize: 0,
        autoIndex: false,
        autoCreate: false,
        serverSelectionTimeoutMS: 8000,
        connectTimeoutMS: 8000,
        socketTimeoutMS: 10000,
        heartbeatFrequencyMS: 60000,
        maxIdleTimeMS: 5000,
      });
      cached.conn = conn;
      return conn;
    })().catch((error) => {
      console.error("[db] connectDB (workers) failed:", error instanceof Error ? error.message : error);
      if (cached.cfContext === cfContext) {
        cached.conn = null;
        cached.promise = null;
        cached.cfContext = null;
      }
      throw error;
    });

    return cached.promise;
  }

  // Standard Node.js (local dev / scripts): reuse one persistent connection.
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise || mongoose.connection.readyState === 0) {
    cached.conn = null;
    cached.promise = mongoose.connect(getMongoUri(), {
      bufferCommands: false,
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 10000,
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.conn = null;
    cached.promise = null;
    throw error;
  }
}
