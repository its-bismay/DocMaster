import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import db from '@/db/db';
import { documentsTable } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET(request) {
  try {
    // Check authentication
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user's documents
    const documents = await db
      .select()
      .from(documentsTable)
      .where(eq(documentsTable.userId, user.id))
      .orderBy(desc(documentsTable.uploadedAt));

    // Format the response
    const formattedDocuments = documents.map(doc => ({
      id: doc.id,
      title: doc.title,
      status: doc.status,
      uploadedAt: new Date(doc.uploadedAt).toLocaleDateString(),
      pages: doc.pageCount || 0,
      size: doc.fileSize ? `${(doc.fileSize / 1024 / 1024).toFixed(2)} MB` : 'N/A',
      chunkCount: doc.chunkCount || 0,
      processedAt: doc.processedAt,
      errorMessage: doc.errorMessage,
    }));

    return NextResponse.json({ documents: formattedDocuments });

  } catch (error) {
    console.error('Fetch documents error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch documents' },
      { status: 500 }
    );
  }
}
