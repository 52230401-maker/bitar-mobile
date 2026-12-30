async function api(path, body) {
  const response = await fetch(`/api${path}`, body && {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({ error: "The server is not responding" }));

  if (!response.ok) {
    throw new Error(data.error);
  }

  return data;
}

export default api;
