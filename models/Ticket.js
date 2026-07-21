const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  customerEmail: { type: String, required: true },
  query: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Open', 'AI_Processing', 'Resolved', 'Human_Escalation'], 
    default: 'Open' 
  },
  aiResponse: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Ticket', ticketSchema);