import assert from "node:assert/strict";
import test from "node:test";

/** Renderiza una ruta directamente contra el Worker compilado. */
async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${path}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request(`http://localhost${path}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
    },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

// La portada debe incluir marca, propuesta, navegación y metadatos esenciales.
test("renders the Mercado Motor homepage", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Mercado Motor Paraguay/i);
  assert.match(html, /El repuesto correcto/i);
  assert.match(html, /Toyota Hilux 2020/i);
  assert.match(html, /Seleccioná tu vehículo/i);
  assert.match(html, /Repuestos destacados/i);
  assert.match(html, /favicon-white-v2\.png/i);
  assert.match(html, /Entorno local de prueba/i);
  assert.doesNotMatch(html, /Envíos a todo Paraguay/i);
  assert.doesNotMatch(html, /Starter Project|Building your site/i);
});

// Cada repuesto debe poder compartirse con título y contenido propios.
test("renders independently shareable product metadata", async () => {
  const response = await render("/repuestos/pastillas-freno-akebono-hilux");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Kit de pastillas de freno delanteras/i);
  assert.match(html, /Toyota Hilux 2016/i);
  assert.match(html, /Compará antes de comprar/i);
  assert.doesNotMatch(html, /og\.png/i);
});

// Las rutas operativas principales deben responder de forma independiente.
test("renders seller and checkout routes", async () => {
  const [seller, publications, inventory, orders, checkout] = await Promise.all(
    [
      render("/vendedor"),
      render("/vendedor/publicaciones"),
      render("/vendedor/inventario"),
      render("/vendedor/ordenes"),
      render("/checkout"),
    ],
  );
  assert.equal(seller.status, 200);
  assert.equal(publications.status, 200);
  assert.equal(inventory.status, 200);
  assert.equal(orders.status, 200);
  assert.equal(checkout.status, 200);
  assert.match(await seller.text(), /Panel del vendedor/i);
  assert.match(await publications.text(), /Nueva publicación/i);
  assert.match(await inventory.text(), /productos con stock bajo/i);
  assert.match(await orders.text(), /órdenes recientes/i);
  assert.match(await checkout.text(), /MMP Pay Sandbox/i);
});

// El contrato HTTP respeta tamaño de página y orden descendente por precio.
test("paginates and sorts marketplace listings", async () => {
  const response = await render(
    "/api/v1/listings?page=1&pageSize=9&sort=price_desc",
  );
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.data.length, 9);
  assert.ok(payload.pagination.total > payload.data.length);
  assert.ok(payload.data[0].price >= payload.data[1].price);
});

// Elegir un vehículo limita los resultados a aplicaciones compatibles.
test("filters listings by selected vehicle compatibility", async () => {
  const response = await render(
    "/api/v1/listings?page=1&pageSize=9&vehicle=Toyota%20Vitz",
  );
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.pagination.total, 3);
  assert.ok(payload.data.every((item) => /Toyota Vitz/i.test(item.fit)));
});
