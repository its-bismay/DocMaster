import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import qdrantClient from '@/lib/qdrant/client';
import { generateEmbeddings } from '@/lib/utils/embeddings';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(request) {
  try {
    // Check authentication
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, query } = await request.json();

    if (!documentId || !query) {
      return NextResponse.json({ error: 'Missing documentId or query' }, { status: 400 });
    }

    // Step 1: Convert query to embedding using Jina AI
    const queryEmbeddings = await generateEmbeddings([query]);
    const queryVector = queryEmbeddings[0];

    // Step 2: Search Qdrant for similar chunks
    let relevantChunks = [];
    
    try {
      console.log('Query vector length:', queryVector.length);
      console.log('Document ID:', documentId);
      
      const searchResults = await qdrantClient.search('docmaster', {
        vector: queryVector,
        limit: 5,
        with_payload: true,
      });
      
      console.log('Search results count:', searchResults.length);
      
      // Filter results by documentId in JavaScript instead
      const filteredResults = searchResults.filter(
        result => result.payload.documentId === parseInt(documentId)
      );
      
      console.log('Filtered results count:', filteredResults.length);

      // Step 3: Extract text from search results
      relevantChunks = filteredResults.map(result => ({
        text: result.payload.text,
        score: result.score,
        chunkIndex: result.payload.chunkIndex,
      }));
      
    } catch (qdrantError) {
      console.error('Qdrant search error:', qdrantError);
      throw new Error(`Qdrant search failed: ${qdrantError.message}`);
    }

    if (relevantChunks.length === 0) {
      return NextResponse.json({
        answer: "I couldn't find any relevant information in the document to answer your question.",
        sources: [],
      });
    }

    // Step 4: Build context from relevant chunks
    const context = relevantChunks
      .map((chunk, idx) => `[Chunk ${idx + 1}]: ${chunk.text}`)
      .join('\n\n');

    // Step 5: Generate response using Gemini AI
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are a helpful AI assistant that answers questions based on the provided document context.

Context from the document:
${context}

User Question: ${query}

Instructions:
- Answer the question based ONLY on the provided context
- If the context doesn't contain enough information to answer the question, say so
- Be concise and accurate
- Use natural language
- Do not make up information not present in the context

Answer:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const answer = response.text();

    // Step 6: Return response with sources
    return NextResponse.json({
      answer: answer,
      sources: relevantChunks.map((chunk, idx) => ({
        chunkIndex: chunk.chunkIndex,
        text: chunk.text.substring(0, 200) + '...', // Preview
        score: chunk.score,
      })),
    });

  } catch (error) {
    console.error('Chat error:', error);
    console.error('Error details:', error.data);
    return NextResponse.json(
      { error: 'Failed to process query', details: error.message },
      { status: 500 }
    );
  }
}
