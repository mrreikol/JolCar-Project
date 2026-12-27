// Native fetch() REST client for JolCar /api/bookings

const API_BASE = '/api/bookings';

export class ApiError extends Error {
  constructor(status, message, method, endpoint) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.method = method;
    this.endpoint = endpoint;
  }
}

async function parseErrorPayload(response) {
  try {
    const rawText = await response.text();
    if (!rawText) {
      return `Request failed with status ${response.status}`;
    }
    const parsed = JSON.parse(rawText);
    if (parsed && typeof parsed.message === 'string' && parsed.message.trim()) {
      return parsed.message;
    }
    if (parsed && typeof parsed.error === 'string' && parsed.error.trim()) {
      return parsed.error;
    }
    return rawText;
  } catch {
    return response.statusText || `Request failed with status ${response.status}`;
  }
}

async function requestJson(endpoint, options = {}) {
  const method = options.method || 'GET';
  let response;

  try {
    response = await fetch(endpoint, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {})
      }
    });
  } catch {
    throw new ApiError(
      503,
      'Unable to reach the JolCar API server. Ensure the Express backend is running and /api/bookings is mounted.',
      method,
      endpoint
    );
  }

  if (!response.ok) {
    const serverMessage = await parseErrorPayload(response);
    throw new ApiError(response.status, serverMessage, method, endpoint);
  }

  // Never call response.json() on an empty 204 No Content response body
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function fetchBookings(statusFilter = 'all') {
  const hasFilter = statusFilter && statusFilter !== 'all';
  const endpoint = hasFilter
    ? `${API_BASE}?status=${encodeURIComponent(statusFilter)}`
    : API_BASE;

  const bookings = await requestJson(endpoint, { method: 'GET' });
  return {
    bookings: Array.isArray(bookings) ? bookings : [],
    endpoint
  };
}

export async function fetchBookingById(rawId) {
  const trimmed = String(rawId ?? '').trim();
  // Preserve /:id routing even when input is blank so validateId returns HTTP 400
  const encodedSegment = trimmed === '' ? '%20' : encodeURIComponent(trimmed);
  const endpoint = `${API_BASE}/${encodedSegment}`;

  const booking = await requestJson(endpoint, { method: 'GET' });
  return { booking, endpoint };
}

export async function createBooking(payload) {
  const endpoint = API_BASE;
  const booking = await requestJson(endpoint, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return { booking, endpoint };
}

export async function updateBooking(id, payload) {
  const encodedSegment = encodeURIComponent(String(id ?? '').trim());
  const endpoint = `${API_BASE}/${encodedSegment}`;
  const booking = await requestJson(endpoint, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
  return { booking, endpoint };
}

export async function deleteBooking(id) {
  const encodedSegment = encodeURIComponent(String(id ?? '').trim());
  const endpoint = `${API_BASE}/${encodedSegment}`;
  await requestJson(endpoint, { method: 'DELETE' });
  return { deleted: true, endpoint };
}
