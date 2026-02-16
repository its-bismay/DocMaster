import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import db from '@/db/db';
import { documentsTable } from '@/db/schema';
import cloudinary from '@/lib/cloudinary/client';
import { inngest } from '@/lib/inngest/client';

export async function POST(request) {
  try {
    // Check authentication
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file');
    const title = formData.get('title');

    if (!file || !title) {
      return NextResponse.json({ error: 'Missing file or title' }, { status: 400 });
    }

    // Validate file type
    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Only PDF files are allowed' }, { status: 400 });
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'raw',
          folder: 'docmaster/pdfs',
          public_id: `${user.id}_${Date.now()}_${file.name.replace('.pdf', '')}`,
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      uploadStream.end(buffer);
    });

    // Create document record in database
    const newDocuments = await db
      .insert(documentsTable)
      .values({
        userId: user.id,
        title: title,
        cloudinaryUrl: uploadResult.secure_url,
        cloudinaryPublicId: uploadResult.public_id,
        status: 'uploading',
        fileSize: file.size,
      })
      .returning();

    const document = newDocuments[0];

    // Trigger Inngest background job
    await inngest.send({
      name: 'pdf/upload.completed',
      data: {
        documentId: document.id,
        cloudinaryUrl: uploadResult.secure_url,
        cloudinaryPublicId: uploadResult.public_id,
        userId: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      document: {
        id: document.id,
        title: document.title,
        status: document.status,
        uploadedAt: document.uploadedAt,
      },
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Upload failed', details: error.message },
      { status: 500 }
    );
  }
}
