const mongoose = require('mongoose');

const knowledgeDocSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  sourceFileName: { type: String, required: true },
  contentChunk: { type: String, required: true },
  embedding: { type: [Number], required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('KnowledgeDoc', knowledgeDocSchema);