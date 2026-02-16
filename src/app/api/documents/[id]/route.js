import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import db from '@/db/db';
import { documentsTable } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(request, { params }) {
  try {
    // Check authentication
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // In Next.js 15, params is a Promise
    const { id } = await params;
    const documentId = parseInt(id);

    // Fetch document
    const documents = await db
      .select()
      .from(documentsTable)
      .where(
        and(
          eq(documentsTable.id, documentId),
          eq(documentsTable.userId, user.id)
        )
      );

    if (documents.length === 0) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const doc = documents[0];

    // Use Google PDF Viewer to display PDFs inline
    const cloudinaryUrl = doc.cloudinaryUrl;
    const pdfViewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(cloudinaryUrl)}&embedded=true`;

    // Format the response
    const formattedDocument = {
      id: doc.id,
      title: doc.title,
      status: doc.status,
      uploadedAt: new Date(doc.uploadedAt).toLocaleDateString(),
      pages: doc.pageCount || 0,
      chunkCount: doc.chunkCount || 0,
      cloudinaryUrl: cloudinaryUrl,
      pdfViewerUrl: pdfViewerUrl,
    };

    return NextResponse.json({ document: formattedDocument });

  } catch (error) {
    console.error('Fetch document error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch document' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    // Check authentication
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get document ID from params
    const { id } = await params;
    const documentId = parseInt(id);

    // Fetch document to get cloudinaryPublicId
    const documents = await db
      .select()
      .from(documentsTable)
      .where(
        and(
          eq(documentsTable.id, documentId),
          eq(documentsTable.userId, user.id)
        )
      );

    if (documents.length === 0) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const document = documents[0];

    // Step 1: Delete from Qdrant (delete all vectors for this document)
    try {
      const qdrantClient = (await import('@/lib/qdrant/client')).default;
      await qdrantClient.delete('docmaster', {
        filter: {
          must: [
            { key: 'documentId', match: { value: documentId } }
          ]
        }
      });
      console.log(`Deleted vectors for document ${documentId} from Qdrant`);
    } catch (qdrantError) {
      console.error('Qdrant deletion error:', qdrantError);
      // Continue with deletion even if Qdrant fails
    }

    // Step 2: Delete from Cloudinary
    if (document.cloudinaryPublicId) {
      try {
        const cloudinary = (await import('@/lib/cloudinary/client')).default;
        await cloudinary.uploader.destroy(document.cloudinaryPublicId, {
          resource_type: 'raw'
        });
        console.log(`Deleted PDF ${document.cloudinaryPublicId} from Cloudinary`);
      } catch (cloudinaryError) {
        console.error('Cloudinary deletion error:', cloudinaryError);
        // Continue with deletion even if Cloudinary fails
      }
    }

    // Step 3: Delete from database
    await db
      .delete(documentsTable)
      .where(eq(documentsTable.id, documentId));

    console.log(`Deleted document ${documentId} from database`);

    return NextResponse.json({ 
      success: true,
      message: 'Document deleted successfully'
    });

  } catch (error) {
    console.error('Delete document error:', error);
    return NextResponse.json(
      { error: 'Failed to delete document', details: error.message },
      { status: 500 }
    );
  }
}
