const Ticket = require('../models/Ticket');

// @desc    Create a new support ticket
// @route   POST /api/tickets
// @access  Public (for customers)
const createTicket = async (req, res) => {
  try {
    const { tenantId, customerEmail, query } = req.body;

    // 1. Save the initial ticket
    const ticket = await Ticket.create({
      tenantId,
      customerEmail,
      query,
      status: 'AI_Processing' // Flag that AI needs to look at this
    });

    // 2. Respond immediately to prevent timeouts
    res.status(202).json({
      success: true,
      message: 'Ticket received. AI is processing the response.',
      ticketId: ticket._id
    });

    // 3. Trigger the asynchronous AI background job here
    // triggerAIAgent(ticket._id, query); 

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get ticket status (Used by frontend polling loop)
// @route   GET /api/tickets/:id
// @access  Public
const getTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, error: 'Ticket not found' });
    }
    res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { createTicket, getTicket };