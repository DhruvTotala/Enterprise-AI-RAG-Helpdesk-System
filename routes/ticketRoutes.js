// Example inside your ticket creation route
app.post('/api/tickets', async (req, res) => {
  try {
    const { tenantId, query, customerEmail } = req.body;
    
    // 1. Create and save the ticket first
    const ticket = new Ticket({
      tenantId,
      query,
      customerEmail,
      status: 'Open'
    });
    await ticket.save();

    // 2. AWAIT the RAG pipeline so the answer is fully generated before responding
    await triggerAIAgent(ticket._id, query, tenantId);

    // 3. Fetch the updated ticket with the AI answer
    const updatedTicket = await Ticket.findById(ticket._id);

    res.status(201).json({ 
      success: true, 
      ticket: updatedTicket 
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});