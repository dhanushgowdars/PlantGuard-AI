// Turn an axios error into a message that is safe to show to a user.
export function getErrorMessage(err) {
  const status = err?.response?.status;
  const data = err?.response?.data;

  if (data?.code === 'model_unavailable' || status === 503) {
    return 'The prediction model is currently unavailable. Please try again later.';
  }
  // The backend's `code` marks messages written for users.
  if (data?.code && data?.error) return data.error;
  if (status === 413) return 'The file is too large to upload.';
  if (err?.code === 'ECONNABORTED') {
    return 'The server took too long to respond. It may be waking up, so please try again.';
  }
  if (!err?.response) {
    return 'Could not reach the server. Check your connection and try again in a moment.';
  }
  return 'The server could not complete the request. Please try again.';
}
