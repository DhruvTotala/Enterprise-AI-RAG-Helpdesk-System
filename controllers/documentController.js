const pdfParse = require('pdf-parse');
const KnowledgeDoc = require('../models/KnowledgeDoc');

const chunkText = (text, chunkSize = 500, overlap = 50) => {
  const words = text.split(/\s+/);
  const chunks = [];
  for (let i = 0; i < words.length; i += (chunkSize - overlap)) {
    const chunk = words.slice(i, i + chunkSize).join(' ');
    if (chunk.trim().length > 0) chunks.push(chunk);
  }
  return chunks;
};

const uploadDocument = async (req, res) => {
  try {
    const { tenantId } = req.body;
    if (!tenantId || !req.file) {
      return res.status(400).json({ success: false, error: 'tenantId and a PDF file are required' });
    }

    console.log("File received, starting PDF extraction...");
    
    // 1. Extract text from PDF
    const pdfData = await pdfParse(req.file.buffer);
    const textChunks = chunkText(pdfData.text, 300, 50);

    console.log(`Extracted text. Chunked into ${textChunks.length} pieces. Starting AI embedding...`);

    // 2. Dynamically import Transformers & load the model
    const { pipeline } = await import('@xenova/transformers');
    const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

    // 3. Generate embeddings and save to Database
    const docsToInsert = [];
    for (const chunk of textChunks) {
      const output = await extractor(chunk, { pooling: 'mean', normalize: true });
      const embeddingArray = Array.from(output.data); 
      
      docsToInsert.push({
        tenantId,
        sourceFileName: req.file.originalname,
        contentChunk: chunk,
        embedding: embeddingArray
      });
    }

    await KnowledgeDoc.insertMany(docsToInsert);
    console.log("Successfully saved chunks and embeddings to MongoDB Atlas!");

    res.status(201).json({
      success: true,
      message: `Document processed! Created ${textChunks.length} chunks with vector embeddings.`,
      fileName: req.file.originalname
    });

  } catch (error) {
    console.error('Document Upload Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { uploadDocument };