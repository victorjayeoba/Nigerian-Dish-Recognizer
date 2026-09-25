export async function listDishes() {
  const response = await fetch("/api/classes");
  if (!response.ok) throw new Error("Cannot reach the server.");
  return (await response.json()).classes;
}

export async function recogniseDish(file) {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/predict", { method: "POST", body });
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || "Something went wrong.");
  return data;
}

export async function fileFromUrl(url, name) {
  const blob = await (await fetch(url)).blob();
  return new File([blob], name, { type: blob.type });
}
