# Mercado Motor Paraguay

Marketplace educativo de repuestos con una experiencia completa y navegable: búsqueda por vehículo, filtros, fichas de repuesto canónico, comparación de publicaciones por vendedor, carrito persistente, pago ficticio y panel de vendedor.

Proyecto creado por Michael Quintana.

## Ejecutar

```bash
npm install
npm run dev
```

El sitio queda disponible en `http://localhost:3000`.

## Rutas principales

- `/` — inicio y búsqueda por vehículo.
- `/buscar` — catálogo con búsqueda y filtros.
- `/repuestos/pastillas-freno-akebono-hilux` — ficha canónica y ofertas.
- `/carrito` — carrito persistente en el dispositivo.
- `/checkout` — MMP Pay Sandbox, sin cobros reales.
- `/vendedor` — panel de operaciones del vendedor.
- `/mi-cuenta` — resumen del comprador.

## Modelo del producto

La interfaz mantiene la separación esencial entre `Part` (el repuesto técnico canónico) y `Listing` (la oferta comercial de un vendedor). En la ficha se agrupan varias ofertas para comparar precio, stock, garantía, ubicación y reputación sin duplicar la información técnica.

## Estado de datos

Esta versión publicada utiliza un catálogo de demostración y almacenamiento local para el carrito. No recopila datos reales ni procesa pagos. La fase de producción debe conectar los contratos a Supabase PostgreSQL, Supabase Storage, JWT y Redis antes de aceptar usuarios o transacciones reales.

## Verificación

```bash
npm test
```

La prueba compila el sitio y verifica la portada, la ficha con metadata propia, el checkout sandbox y el panel del vendedor.

## Guía del código

- `app/page.tsx` construye la portada y el buscador principal.
- `app/MarketplaceRouter.tsx` contiene las pantallas interactivas y el estado local de la demo.
- `app/api/v1/listings/route.ts` simula la API paginada del catálogo.
- `app/data.ts` y `app/vehicles.ts` concentran los datos de repuestos y vehículos.
- `app/globals.css` organiza el diseño por secciones claramente comentadas.
- `supabase/` conserva el esquema, las políticas de seguridad y los datos iniciales para la futura conexión real.
- `worker/index.ts` adapta la aplicación al entorno de ejecución del despliegue.
