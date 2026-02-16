import { inngest } from './client';
import db from '@/db/db';
import { documentsTable } from '@/db/schema';
import { eq } from 'drizzle-orm';
import qdrantClient from '@/lib/qdrant/client';
import { chunkText, generateEmbeddings } from '@/lib/utils/embeddings';
import pdfParse from 'pdf-parse-fork';
import cloudinary from '@/lib/cloudinary/client';

export const processPdfFunction = inngest.createFunction(
  { id: 'process-pdf', name: 'Process PDF Document' },
  { event: 'pdf/upload.completed' },
  async ({ event, step }) => {
    const { documentId, cloudinaryUrl, cloudinaryPublicId, userId } = event.data;

    try {
      // Step 1: Update status to processing
      await step.run('update-status-processing', async () => {
        await db
          .update(documentsTable)
          .set({ status: 'processing' })
          .where(eq(documentsTable.id, documentId));
        
        return { status: 'processing' };
      });

      // Step 2: Download and parse PDF
      const pdfData = await step.run('parse-pdf', async () => {
        try {
          // Download PDF from Cloudinary
          const response = await fetch(cloudinaryUrl);
          if (!response.ok) {
            throw new Error(`Failed to download PDF: ${response.statusText}`);
          }
          
          const arrayBuffer = await response.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          
          // Parse PDF
          const data = await pdfParse(buffer);
          
          if (!data.text || data.text.trim().length === 0) {
            throw new Error('PDF contains no extractable text');
          }
          
          return {
            text: data.text,
            pageCount: data.numpages,
          };
        } catch (error) {
          throw new Error(`PDF parsing failed: ${error.message}`);
        }
      });

      // Step 3: Chunk the text
      const chunks = await step.run('chunk-text', async () => {
        const textChunks = chunkText(pdfData.text, 1000, 200);
        if (textChunks.length === 0) {
          throw new Error('Text chunking produced no results');
        }
        return textChunks;
      });

      // Step 4: Generate embeddings using Jina AI
      const embeddings = await step.run('generate-embeddings', async () => {
        try {
          const texts = chunks.map(chunk => chunk.text);
          const vectors = await generateEmbeddings(texts);
          
          if (!vectors || vectors.length !== texts.length) {
            throw new Error('Embedding generation returned invalid results');
          }
          
          return vectors;
        } catch (error) {
          throw new Error(`Embedding generation failed: ${error.message}`);
        }
      });

      // Step 5: Store in Qdrant
      await step.run('store-in-qdrant', async () => {
        try {
          const collectionName = 'docmaster';
          
          // Create collection if it doesn't exist
          try {
            await qdrantClient.getCollection(collectionName);
          } catch (error) {
            await qdrantClient.createCollection(collectionName, {
              vectors: {
                size: 1024,
                distance: 'Cosine',
              },
            });
          }

          // Prepare points for Qdrant - use integer IDs
          const points = chunks.map((chunk, index) => ({
            id: documentId * 100000 + index,
            vector: embeddings[index],
            payload: {
              userId,
              documentId,
              chunkIndex: chunk.index,
              text: chunk.text,
              startChar: chunk.startChar,
              endChar: chunk.endChar,
            },
          }));

          // Upsert points in batches
          const batchSize = 100;
          for (let i = 0; i < points.length; i += batchSize) {
            const batch = points.slice(i, i + batchSize);
            await qdrantClient.upsert(collectionName, {
              wait: true,
              points: batch,
            });
          }

          return { 
            collectionName,
            pointsCount: points.length 
          };
        } catch (error) {
          throw new Error(`Qdrant storage failed: ${error.message}`);
        }
      });

      // Step 6: Update document status to ready
      await step.run('update-status-ready', async () => {
        await db
          .update(documentsTable)
          .set({
            status: 'ready',
            pageCount: pdfData.pageCount,
            chunkCount: chunks.length,
            processedAt: new Date(),
          })
          .where(eq(documentsTable.id, documentId));
        
        return { status: 'ready' };
      });

      return { 
        success: true, 
        documentId,
        chunks: chunks.length,
        pageCount: pdfData.pageCount,
      };

    } catch (error) {
      console.error('PDF processing error:', error);
      
      // Cleanup on failure
      await step.run('cleanup-on-failure', async () => {
        try {
          // Delete from Cloudinary
          if (cloudinaryPublicId) {
            await cloudinary.uploader.destroy(cloudinaryPublicId, { resource_type: 'raw' });
          }
          
          // Delete from database
          await db
            .delete(documentsTable)
            .where(eq(documentsTable.id, documentId));
          
          return { cleaned: true };
        } catch (cleanupError) {
          console.error('Cleanup failed:', cleanupError);
          // Still update status to failed even if cleanup fails
          await db
            .update(documentsTable)
            .set({
              status: 'failed',
              errorMessage: error.message,
            })
            .where(eq(documentsTable.id, documentId));
          
          return { cleaned: false };
        }
      });

      throw error;
    }
  }
);
