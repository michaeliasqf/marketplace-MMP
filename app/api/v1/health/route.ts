/** Endpoint liviano para verificar que el servidor está disponible. */
export async function GET() {
  return Response.json({
    status: "ok",
    service: "mercado-motor-paraguay",
    environment: "demo",
  });
}
