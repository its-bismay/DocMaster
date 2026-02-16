import { integer, pgTable, varchar, text, timestamp, serial, boolean } from "drizzle-orm/pg-core";

// Users table - stores user accounts
export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(), // bcrypt hashed password
  name: varchar("name", { length: 255 }),
  isVerified: boolean("is_verified").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Sessions table - stores user login sessions
export const sessionsTable = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  sessionToken: varchar("session_token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Documents table - stores PDF metadata
// Note: Text chunks and embeddings are stored in Qdrant Cloud with payloads
export const documentsTable = pgTable("documents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }), // Link to user
  title: varchar("title", { length: 255 }).notNull(),
  cloudinaryUrl: text("cloudinary_url").notNull(),
  cloudinaryPublicId: varchar("cloudinary_public_id", { length: 255 }),
  status: varchar("status", { length: 50 }).notNull().default("uploading"), // uploading, processing, ready, failed
  pageCount: integer("page_count"),
  chunkCount: integer("chunk_count"), // total number of chunks processed
  fileSize: integer("file_size"), // in bytes
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
  processedAt: timestamp("processed_at"),
  errorMessage: text("error_message"),
});