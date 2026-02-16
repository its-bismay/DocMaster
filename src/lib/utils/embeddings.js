/**
 * Chunk text into smaller segments for embedding
 * @param {string} text - The text to chunk
 * @param {number} chunkSize - Maximum characters per chunk
 * @param {number} overlap - Number of characters to overlap between chunks
 * @returns {Array<{text: string, index: number}>} Array of text chunks with indices
 */
export function chunkText(text, chunkSize = 1000, overlap = 200) {
  const chunks = [];
  let startIndex = 0;
  let chunkIndex = 0;

  while (startIndex < text.length) {
    const endIndex = Math.min(startIndex + chunkSize, text.length);
    const chunk = text.slice(startIndex, endIndex);
    
    chunks.push({
      text: chunk.trim(),
      index: chunkIndex,
      startChar: startIndex,
      endChar: endIndex,
    });

    chunkIndex++;
    startIndex += chunkSize - overlap;
  }

  return chunks;
}

/**
 * Generate embeddings using Jina AI API
 * @param {Array<string>} texts - Array of text strings to embed
 * @returns {Promise<Array<Array<number>>>} Array of embedding vectors
 */
export async function generateEmbeddings(texts) {
  const response = await fetch('https://api.jina.ai/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.JINA_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'jina-embeddings-v3',
      task: 'retrieval.passage',
      dimensions: 1024,
      late_chunking: false,
      embedding_type: 'float',
      input: texts,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Jina API error: ${error.message || response.statusText}`);
  }

  const data = await response.json();
  return data.data.map(item => item.embedding);
}
