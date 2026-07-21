const Groq = require('groq-sdk');
const Ticket = require('../models/Ticket');
const KnowledgeDoc = require('../models/KnowledgeDoc');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const triggerAIAgent = async (ticketId, query, tenantId) => {
  try {
    console.log(`Starting RAG AI processing for ticket: ${ticketId}`);

    // 1. Embed the user's query using the exact same model
    const { pipeline } = await import('@xenova/transformers');
    const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    const queryOutput = await extractor(query, { pooling: 'mean', normalize: true });
    const queryEmbedding = Array.from(queryOutput.data);

    // 2. Perform Vector Search in MongoDB Atlas using your exact index name
    const similarDocs = await KnowledgeDoc.aggregate([
      {
        $vectorSearch: {
          index: 'autoembed_index', 
          path: 'embedding',
          queryVector: queryEmbedding,
          numCandidates: 10,
          limit: 3, // Get the top 3 most relevant chunks
          filter: { tenantId: tenantId } // Security: Only search this company's docs
        }
      }
    ]);

    // 3. Build the Context String from retrieved documents
    const context = similarDocs.map(doc => doc.contentChunk).join('\n\n');

    // 4. Construct the strictly-bound RAG prompt
    const systemPrompt = `You are a highly accurate technical support agent.
    Answer the user's question based strictly on the following context.
    If the answer is not explicitly contained in the context, reply exactly with: "I cannot answer this based on the provided documentation." Do not guess or use outside knowledge.

    CONTEXT:
    ${context}`;

    // 5. Send to Groq LPU
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: query }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.1, // Very low temperature for factual retrieval
    });

    const aiAnswer = chatCompletion.choices[0].message.content;

    // 6. Update the database with the generated answer
    await Ticket.findByIdAndUpdate(ticketId, {
      aiResponse: aiAnswer,
      status: 'Resolved'
    });

    console.log(`Successfully processed ticket: ${ticketId} using Groq RAG.`);

  } catch (error) {
    console.error(`RAG Processing Error for ticket ${ticketId}:`, error);
    await Ticket.findByIdAndUpdate(ticketId, { status: 'Human_Escalation' });
  }
};

module.exports = { triggerAIAgent };