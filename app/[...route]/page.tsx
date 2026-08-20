import type { Metadata } from "next";
import MarketplaceRouter from "../MarketplaceRouter";
import { findListing } from "../data";

type RoutedPageProps = {
  params: Promise<{ route: string[] }>;
};

/**
 * Genera títulos y descripciones propios para cada ficha de repuesto.
 * Las demás rutas utilizan metadata general del marketplace.
 */
export async function generateMetadata({
  params,
}: RoutedPageProps): Promise<Metadata> {
  const { route } = await params;

  if (route[0] === "repuestos") {
    const item = findListing(route[1]);
    if (item) {
      const title = `${item.name} ${item.brand}`;
      const description = `Ofertas verificadas para ${item.fit}`;

      return {
        title: `${title} | Mercado Motor Paraguay`,
        description: `Compará ofertas para ${item.name}. Compatible con ${item.fit}. Precios en guaraníes.`,
        openGraph: { title, description, images: [] },
        twitter: { title, description, images: [] },
      };
    }
  }

  return {
    title: "Mercado Motor Paraguay",
    description:
      "Repuestos compatibles para tu vehículo, ofrecidos por vendedores de Paraguay.",
  };
}

/** Entrega la ruta dinámica al enrutador visual del cliente. */
export default async function RoutedPage({ params }: RoutedPageProps) {
  const { route } = await params;
  return <MarketplaceRouter route={route} />;
}
