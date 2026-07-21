import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [tenantId, setTenantId] = useState('6a5fb5b47748c7966afedcf7'); // Default to your test tenant
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');
  
  const [query, setQuery] = useState('');
  const [ticketResult, setTicketResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Handle PDF Upload
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please select a PDF file first!');

    const formData = new FormData();
    formData.append('tenantId', tenantId);
    formData.append('file', file);

    try {
      setUploadStatus('Uploading and generating vectors...');
      const res = await axios.post('http://localhost:5000/api/documents/upload', formData);
      setUploadStatus(`Success! ${res.data.message}`);
    } catch (err) {
      setUploadStatus('Upload failed: ' + (err.response?.data?.error || err.message));
    }
  };

  // Handle Ticket Submission / AI Query
  // Handle Ticket Submission / AI Query
  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!query) return alert('Please enter a query!');

    setLoading(true);
    setTicketResult(null);

    try {
      const res = await axios.post('http://localhost:5000/api/tickets', {
        tenantId,
        query,
        customerEmail: 'dhruv@test.com' // <-- Added this to satisfy your database schema
      });
      setTicketResult(res.data);
    } catch (err) {
      alert('Failed to submit ticket: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: '800px', margin: '40px auto', padding: '20px', background: '#f9f9f9', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
      <h1 style={{ color: '#333', textAlign: 'center' }}>MERN AI Helpdesk Dashboard</h1>
      
      {/* Configuration Section */}
      <div style={{ background: '#fff', padding: '20px', borderRadius: '6px', marginBottom: '20px', border: '1px solid #ddd' }}>
        <h3>1. Session Configuration</h3>
        <label style={{ display: 'block', margin: '10px 0 5px', fontWeight: 'bold' }}>Tenant ID:</label>
        <input 
          type="text" 
          value={tenantId} 
          onChange={(e) => setTenantId(e.target.value)} 
          style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
        />
      </div>

      {/* Document Upload Section */}
      <div style={{ background: '#fff', padding: '20px', borderRadius: '6px', marginBottom: '20px', border: '1px solid #ddd' }}>
        <h3>2. Upload Knowledge Base PDF</h3>
        <form onSubmit={handleUpload}>
          <input 
            type="file" 
            accept=".pdf" 
            onChange={(e) => setFile(e.target.files[0])} 
            style={{ margin: '10px 0' }}
          />
          <button type="submit" style={{ display: 'block', background: '#007bff', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer' }}>
            Upload & Vectorize PDF
          </button>
        </form>
        {uploadStatus && <p style={{ marginTop: '10px', fontWeight: 'bold', color: '#555' }}>{uploadStatus}</p>}
      </div>

      {/* Ticket Query Section */}
      <div style={{ background: '#fff', padding: '20px', borderRadius: '6px', border: '1px solid #ddd' }}>
        <h3>3. Ask AI Support (RAG Query)</h3>
        <form onSubmit={handleCreateTicket}>
          <textarea 
            rows="3"
            placeholder="Ask something about your uploaded document (e.g., What is Dhruv's experience?)" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box', margin: '10px 0' }}
          />
          <button type="submit" disabled={loading} style={{ background: '#28a745', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer' }}>
            {loading ? 'AI is thinking (RAG Pipeline running)...' : 'Submit Ticket & Get AI Answer'}
          </button>
        </form>

        {ticketResult && (
          <div style={{ marginTop: '20px', background: '#e9ecef', padding: '15px', borderRadius: '6px' }}>
            <h4>Ticket Response:</h4>
            <p><strong>Status:</strong> {ticketResult.ticket?.status || 'Resolved'}</p>
            <p><strong>AI Answer:</strong></p>
            <div style={{ background: '#fff', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', whiteSpace: 'pre-wrap' }}>
              {ticketResult.ticket?.aiResponse || ticketResult.aiResponse || "AI is synthesizing your answer..."}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

App;
export default App;