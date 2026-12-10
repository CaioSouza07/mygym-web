// Normaliza texto para busca/comparação: sem acentos, minúsculo e sem espaços nas pontas.
export function normalizeText(value = "") {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

// Mesmo critério da API para nomes únicos: sem diferenciar maiúsculas e ignorando espaços nas pontas.
export function sameName(a = "", b = "") {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}
