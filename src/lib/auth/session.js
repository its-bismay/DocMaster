import { eq } from 'drizzle-orm';
import db from '@/db/db';
import { sessionsTable, usersTable } from '@/db/schema';
import { cookies } from 'next/headers';

const SESSION_COOKIE_NAME = 'session_token';
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

/**
 * Create a new session for a user
 * Returns session token
 */
export async function createSession(userId) {
  // Generate random session token
  const sessionToken = crypto.randomUUID();
  
  // Calculate expiration date
  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  // Insert session into database
  await db.insert(sessionsTable).values({
    userId,
    sessionToken,
    expiresAt,
  });

  return sessionToken;
}

/**
 * Get user from session cookie
 * Returns user object or null
 */
export async function getSession() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionToken) {
    return null;
  }

  // Find session in database
  const sessions = await db
    .select({
      user: usersTable,
      session: sessionsTable,
    })
    .from(sessionsTable)
    .innerJoin(usersTable, eq(sessionsTable.userId, usersTable.id))
    .where(eq(sessionsTable.sessionToken, sessionToken))
    .limit(1);

  if (sessions.length === 0) {
    return null;
  }

  const { user, session } = sessions[0];

  // Check if session is expired
  if (new Date(session.expiresAt) < new Date()) {
    // Delete expired session
    await db.delete(sessionsTable).where(eq(sessionsTable.sessionToken, sessionToken));
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    isVerified: user.isVerified,
  };
}

/**
 * Delete a session (logout)
 */
export async function deleteSession(sessionToken) {
  await db.delete(sessionsTable).where(eq(sessionsTable.sessionToken, sessionToken));
}

/**
 * Set session cookie
 */
export async function setSessionCookie(sessionToken) {
  const cookieStore = await cookies();
  
  cookieStore.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_DURATION / 1000, // in seconds
    path: '/',
  });
}

/**
 * Clear session cookie
 */
export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
