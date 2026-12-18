const BASE = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(
  /\/$/,
  "",
);

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.message;
    throw new Error(
      Array.isArray(msg) ? msg.join(". ") : msg || `Error ${res.status}`,
    );
  }
  return data;
}

const crud = (resource) => ({
  list: (query = "") => request(`/${resource}${query}`),
  create: (body) => request(`/${resource}`, { method: "POST", body }),
  update: (id, body) =>
    request(`/${resource}/${id}`, { method: "PATCH", body }),
  remove: (id) => request(`/${resource}/${id}`, { method: "DELETE" }),
});

export const vendedoresApi = crud("vendedores");
export const ventasApi = crud("ventas");
export const reglasApi = crud("reglas");
export const comisionesApi = {
  calcular: ({ desde, hasta, vendedorId }) => {
    const p = new URLSearchParams({ desde, hasta });
    if (vendedorId) p.set("vendedorId", vendedorId);
    return request(`/comisiones?${p}`);
  },
};

export const money = (n) =>
  new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(
    n ?? 0,
  );
