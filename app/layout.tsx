import type { Metadata } from "next";
import "./globals.css";

/** Metadata compartida por la portada y las páginas generales. */
export const metadata: Metadata = {
  metadataBase: new URL(process.env.WEB_URL || "http://localhost:3000"),
  title: "Mercado Motor Paraguay | El repuesto correcto",
  description:
    "Encontrá repuestos compatibles con tu vehículo y compará vendedores de todo Paraguay.",
  openGraph: {
    title: "Mercado Motor Paraguay",
    description: "El repuesto correcto para tu vehículo.",
    images: [{ url: "/og.png", width: 1733, height: 907 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mercado Motor Paraguay",
    description: "El repuesto correcto para tu vehículo.",
    images: ["/og.png"],
  },
  icons: {
    icon: [
      { url: "/favicon-white-v2.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon-white-v2.png",
    apple: [
      { url: "/favicon-white-v2.png", sizes: "512x512", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // `es-PY` ayuda a buscadores y lectores de pantalla a interpretar el idioma.
  return (
    <html lang="es-PY">
      <body>{children}</body>
    </html>
  );
}
