// In development Vite proxies /api to the local server. Once hosted, set VITE_API_URL
// to the API address (Render) in the hosting dashboard.
const API = import.meta.env.VITE_API_URL ?? "";

export async function listDishes() {
  const response = await fetch(`${API}/api/classes`);
  if (!response.ok) throw new Error("Cannot reach the server.");
  return (await response.json()).classes;
}

export async function listDishDetails() {
  const response = await fetch(`${API}/api/dishes`);
  if (!response.ok) throw new Error("Cannot reach the server.");
  return (await response.json()).dishes;
}

export async function recogniseDish(file) {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(`${API}/api/predict`, { method: "POST", body });
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || "Something went wrong.");
  return data;
}

export async function fileFromUrl(url, name) {
  const blob = await (await fetch(url)).blob();
  return new File([blob], name, { type: blob.type });
}
