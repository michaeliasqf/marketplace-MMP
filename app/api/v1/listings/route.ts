import { listings } from "../../../data";

// La pequeña espera permite demostrar skeletons y estados de carga en local.
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * API de catálogo de demostración.
 * Acepta búsqueda, compatibilidad, filtros, orden y paginación.
 */
export async function GET(request: Request) {
  // Normalización de parámetros recibidos desde la pantalla de búsqueda.
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") || "").trim().toLowerCase();
  const category = url.searchParams.get("category") || "";
  const city = url.searchParams.get("city") || "";
  const vehicle = (url.searchParams.get("vehicle") || "").trim().toLowerCase();
  const ids = (url.searchParams.get("ids") || "").split(",").filter(Boolean);
  const inStock = url.searchParams.get("stock") === "1";
  const sort = url.searchParams.get("sort") || "relevance";
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = Math.min(
    24,
    Math.max(1, Number(url.searchParams.get("pageSize") || 9)),
  );

  if (url.searchParams.get("simulateError") === "1") {
    // Parámetro reservado para probar el estado de error y el reintento.
    return Response.json(
      { message: "No pudimos cargar las publicaciones." },
      { status: 503 },
    );
  }

  // Todos los filtros se combinan: cada registro debe cumplir las condiciones.
  const filtered = listings.filter((item) => {
    const searchable =
      `${item.name} ${item.brand} ${item.fit} ${item.category} ${item.partNumber}`.toLowerCase();
    const cityMatches =
      !city ||
      (city === "Central" ? item.city !== "Asunción" : item.city === city);
    const vehicleTokens = vehicle
      .split(/\s+/)
      .filter((token) => token.length > 1);
    const fit = item.fit.toLowerCase();
    const vehicleMatches =
      !vehicleTokens.length ||
      vehicleTokens.every((token) => fit.includes(token));
    return (
      (!query || searchable.includes(query)) &&
      (!ids.length || ids.includes(item.id)) &&
      (!category || item.category === category) &&
      cityMatches &&
      vehicleMatches &&
      (!inStock || item.stock > 0)
    );
  });

  // La relevancia prioriza publicaciones verificadas y mejor reputación.
  filtered.sort((a, b) => {
    if (sort === "price_asc") return a.price - b.price;
    if (sort === "price_desc") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    return Number(b.verified) - Number(a.verified) || b.rating - a.rating;
  });

  await wait(320);
  // `slice` simula la ventana que normalmente devolvería una consulta SQL.
  const data = filtered.slice((page - 1) * pageSize, page * pageSize);
  return Response.json({
    data,
    pagination: {
      page,
      pageSize,
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / pageSize),
    },
  });
}
