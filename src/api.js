const API_BASE = 'http://127.0.0.1:8000/api';

/**
 * Check backend connection and retrieve live RAG stats.
 */
export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn("Backend API unavailable, operating in fallback mode:", err);
    return null;
  }
}

/**
 * Fetch list of indexed documents and stats.
 */
export async function fetchIndexedDocuments() {
  try {
    const res = await fetch(`${API_BASE}/documents`);
    if (!res.ok) throw new Error("Failed to fetch documents");
    return await res.json();
  } catch (err) {
    console.error("fetchIndexedDocuments error:", err);
    return null;
  }
}

/**
 * Upload real document files (PDF, TXT, MD, CSV, DOCX) to the backend RAG engine.
 */
export async function uploadDocumentFiles(files) {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });

  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Upload failed' }));
    throw new Error(errData.detail || 'Upload failed');
  }

  return await res.json();
}

/**
 * Trigger re-vectorization / document processing.
 */
export async function processRAGDocuments() {
  const res = await fetch(`${API_BASE}/process`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error("Processing failed");
  return await res.json();
}

/**
 * Query the live Python RAG model with conversation history memory.
 */
export async function queryRAGModel(question, topK = 4, history = []) {
  const res = await fetch(`${API_BASE}/query`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      question,
      top_k: topK,
      history,
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Query failed' }));
    throw new Error(errData.detail || 'Query failed');
  }

  return await res.json();
}

/**
 * Delete a specific document from the RAG vector index.
 */
export async function deleteRAGDocument(filename) {
  const res = await fetch(`${API_BASE}/documents/${encodeURIComponent(filename)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error("Failed to delete document");
  return await res.json();
}

/**
 * Clear all vector store documents.
 */
export async function clearRAGStore() {
  const res = await fetch(`${API_BASE}/clear`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error("Failed to clear store");
  return await res.json();
}
