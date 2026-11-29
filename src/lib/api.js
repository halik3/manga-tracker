const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    let detail = "";
    try {
      const json = await res.json();
      detail = json.detail || JSON.stringify(json);
    } catch {
      detail = await res.text().catch(() => "");
    }
    throw new Error(detail || `Request gagal (${res.status})`);
  }

  if (res.status === 204) return null;
  return res.json();
}

export function getManga() {
  return request("/manga");
}

export function createManga(data) {
  return request("/manga", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateManga(id, data) {
  return request(`/manga/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteManga(id) {
  return request(`/manga/${id}`, { method: "DELETE" });
}

export async function importXlsx(file) {
    const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${API_URL}/import-xlsx`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    let detail = "";
    try {
      const json = await res.json();
      detail = json.detail || JSON.stringify(json);
    } catch {
      detail = await res.text().catch(() => "");
    }
    throw new Error(detail || `Import gagal (${res.status})`);
  }

  return res.json();
}