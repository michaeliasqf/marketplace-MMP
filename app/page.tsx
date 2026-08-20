"use client";

/**
 * Portada de Mercado Motor Paraguay.
 * Reúne navegación, búsqueda inicial, selección opcional de vehículo,
 * categorías y publicaciones destacadas.
 */

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CarFront,
  ChevronDown,
  Heart,
  MapPin,
  Menu,
  Search,
  ShoppingCart,
  Store,
  UserRound,
} from "lucide-react";
import { formatGs, listings } from "./data";

/** Categorías principales que sirven como accesos rápidos al catálogo. */
const categories = [
  "Filtros",
  "Frenos",
  "Motor",
  "Suspensión",
  "Electricidad",
  "Iluminación",
];
/** Vehículos sugeridos cuando el visitante todavía no guardó uno propio. */
const commonVehicles = [
  { label: "Toyota Hilux 2020 · 2.8 Turbo Diésel", value: "Toyota Hilux" },
  { label: "Toyota Vitz 2010 · 1.3 Nafta", value: "Toyota Vitz" },
  { label: "Hyundai HB20 2025 · 1.0 Turbo Nafta", value: "Hyundai HB20" },
  { label: "Kia Sportage 2024 · 2.0 Nafta", value: "Kia Sportage" },
  {
    label: "Nissan Frontier 2024 · 2.3 Bi-Turbo Diésel",
    value: "Nissan Frontier",
  },
];

export default function Home() {
  const router = useRouter();

  // Estado interactivo exclusivo de la portada.
  const [query, setQuery] = useState("");
  const [vehicles, setVehicles] = useState(commonVehicles);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [vehicle, setVehicle] = useState("");
  // Recupera datos de la demostración después de hidratar el componente.
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("mmp-demo-vehicles") || "[]",
        ) as Array<{
          make: string;
          model: string;
          year: string;
          engine?: string;
        }>;
        const savedOptions = saved.map((item) => ({
          label: `${item.make} ${item.model} ${item.year}${item.engine ? ` · ${item.engine}` : ""}`,
          value: `${item.make} ${item.model}`,
        }));
        setVehicles(
          [...savedOptions, ...commonVehicles].filter(
            (option, index, options) =>
              options.findIndex((item) => item.value === option.value) ===
              index,
          ),
        );
        const favoriteIds = JSON.parse(
          localStorage.getItem("mmp-favorites") || "[]",
        ) as string[];
        setFavorites(favoriteIds);
        const cart = JSON.parse(
          localStorage.getItem("mmp-cart") || "{}",
        ) as Record<string, number>;
        setCartCount(
          Object.values(cart).reduce((sum, amount) => sum + amount, 0),
        );
      } catch {
        setVehicles(commonVehicles);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);
  /** Agrega o quita una publicación y sincroniza el contador del encabezado. */
  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];
    setFavorites(next);
    localStorage.setItem("mmp-favorites", JSON.stringify(next));
  };
  /** Traslada texto y vehículo elegido a la ruta de búsqueda. */
  const search = () => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (vehicle) params.set("vehicle", vehicle);
    router.push(`/buscar${params.size ? `?${params}` : ""}`);
  };
  // Derivaciones que no necesitan estado independiente.
  const selectedVehicle = vehicles.find((option) => option.value === vehicle);
  const compatibleFeatured = vehicle
    ? listings
        .filter((product) =>
          product.fit.toLowerCase().includes(vehicle.toLowerCase()),
        )
        .slice(0, 3)
    : listings.slice(0, 3);
  return (
    <main>
      {/* Encabezado principal y accesos rápidos del visitante. */}
      <header className="site-header">
        <div className="shell header-row">
          <a
            className="brand"
            href="#inicio"
            aria-label="Mercado Motor Paraguay, inicio"
          >
            <Image
              src="/mercado-motor-logo-transparent.png"
              alt="Mercado Motor Paraguay"
              width={2172}
              height={724}
              priority
            />
          </a>
          <nav className="main-nav" aria-label="Navegación principal">
            <a href="/buscar">Repuestos</a>
            <a href="/buscar?ofertas=1">Ofertas</a>
            <a href="/vendedor">Vendedores</a>
          </nav>
          <div className="header-actions">
            <a
              className="icon-action favorite-action"
              href="/buscar?favoritos=1"
              aria-label={`Favoritos, ${favorites.length} guardados`}
            >
              <Heart size={21} />
              {favorites.length > 0 && (
                <span className="nav-count-badge" aria-hidden="true">
                  {favorites.length > 99 ? "99+" : favorites.length}
                </span>
              )}
            </a>
            <a
              className="icon-action seller-shortcut"
              href="/vendedor"
              aria-label="Panel del vendedor"
              title="Panel del vendedor"
            >
              <Store size={21} />
            </a>
            <a
              className="icon-action cart-action"
              href="/carrito"
              aria-label={`Carrito, ${cartCount} artículos`}
            >
              <ShoppingCart size={21} />
              {cartCount > 0 && <span>{cartCount}</span>}
            </a>
            <a className="account-action" href="/auth/login">
              <UserRound size={20} />
              <span>Ingresar</span>
            </a>
            <button
              className="menu-action"
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((value) => !value)}
            >
              <Menu size={23} />
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav className="mobile-nav" aria-label="Navegación móvil">
            <a href="/buscar">Repuestos</a>
            <a href="/buscar?ofertas=1">Ofertas</a>
            <a href="/vendedor">Panel del vendedor</a>
            <a href="/mi-cuenta/vehiculos">Mi garaje</a>
          </nav>
        )}
      </header>
      {/* Hero con video, propuesta de valor y buscador principal. */}
      <section className="hero" id="inicio">
        <video
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src="/hero-rally-paraguay-h264.mp4?v=1" type="video/mp4" />
        </video>
        <div className="hero-video-shade" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="shell hero-content">
          <p className="eyebrow">
            <span /> Compatibilidad que da confianza
          </p>
          <h1>
            El repuesto correcto.
            <br />
            <em>Para tu vehículo.</em>
          </h1>
          <p className="hero-copy">
            Encontrá repuestos compatibles, compará vendedores de todo Paraguay
            y comprá con seguridad.
          </p>
          <div
            className="finder"
            role="search"
            aria-label="Buscador de repuestos"
          >
            <label className="vehicle-select home-vehicle-select">
              <span className="vehicle-icon">
                <CarFront size={24} />
              </span>
              <span>
                <small>
                  {vehicle ? "Vehículo seleccionado" : "Filtro opcional"}
                </small>
                <strong>
                  {selectedVehicle?.label || "Seleccioná tu vehículo"}
                </strong>
              </span>
              <select
                value={vehicle}
                aria-label="Cambiar vehículo seleccionado"
                onChange={(event) => {
                  if (event.target.value === "__add__") {
                    router.push("/mi-cuenta/vehiculos");
                    return;
                  }
                  setVehicle(event.target.value);
                }}
              >
                <option value="">Todos los vehículos</option>
                {vehicles.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
                <option value="__add__">+ Agregar otro vehículo</option>
              </select>
              <ChevronDown size={19} aria-hidden="true" />
            </label>
            <label className="search-field">
              <span className="sr-only">¿Qué repuesto buscás?</span>
              <Search size={21} />
              <input
                placeholder="¿Qué repuesto buscás?"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && search()}
              />
            </label>
            <button className="search-button" onClick={search}>
              Buscar repuestos
            </button>
          </div>
          <div className="popular-searches">
            <span>Búsquedas populares:</span>
            <button onClick={() => router.push("/buscar?q=Pastillas+Hilux")}>
              Pastillas Hilux
            </button>
            <button onClick={() => router.push("/buscar?q=Filtro+Vitz")}>
              Filtro Vitz
            </button>
            <button
              onClick={() => router.push("/buscar?q=Amortiguador+Corolla")}
            >
              Amortiguador Corolla
            </button>
          </div>
        </div>
      </section>
      {/* Beneficios resumidos para reforzar confianza antes del catálogo. */}
      <section className="trust-strip" aria-label="Ventajas de Mercado Motor">
        <div className="shell trust-items">
          <p>
            <strong>Compatibilidad verificada</strong>
            <span>Buscá por marca, modelo y motor</span>
          </p>
          <p>
            <strong>Precios en guaraníes</strong>
            <span>Compará ofertas sin sorpresas</span>
          </p>
          <p>
            <strong>Vendedores del país</strong>
            <span>Elegí por ubicación y reputación</span>
          </p>
        </div>
      </section>
      {/* Navegación visual por familias de repuestos. */}
      <section className="section shell" id="categorias">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Explorá por categoría</p>
            <h2>Todo para mantenerte en marcha</h2>
          </div>
          <a href="/buscar">
            Ver todas las categorías <span>→</span>
          </a>
        </div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <a
              className="category-card"
              href={`/buscar?q=${category}`}
              key={category}
            >
              <span className={`category-visual visual-${index + 1}`}>
                <span />
              </span>
              <strong>{category}</strong>
              <small>Explorar repuestos</small>
            </a>
          ))}
        </div>
      </section>
      {/* Destacados generales o compatibles con el vehículo seleccionado. */}
      <section className="section shell" id="ofertas">
        <div className="section-heading">
          <div>
            <p className="section-kicker">
              {vehicle
                ? `Elegidos para ${selectedVehicle?.label || vehicle}`
                : "Lo más buscado en Mercado Motor"}
            </p>
            <h2>
              {vehicle ? "Repuestos compatibles" : "Repuestos destacados"}
            </h2>
          </div>
          <a
            href={
              vehicle
                ? `/buscar?vehicle=${encodeURIComponent(vehicle)}`
                : "/buscar"
            }
          >
            Ver todos <span>→</span>
          </a>
        </div>
        <div className="product-grid">
          {compatibleFeatured.map((product) => (
            <article className="product-card" key={product.name}>
              <a href={`/repuestos/${product.slug}`}>
                <div className={`product-visual ${product.tone}`}>
                  <span
                    className={vehicle ? "match-badge" : "match-badge demo"}
                  >
                    {vehicle ? "Compatible" : "Destacado"}
                  </span>
                  <button
                    aria-label={`Agregar ${product.name} a favoritos`}
                    className={
                      favorites.includes(product.id)
                        ? "favorite-button active"
                        : "favorite-button"
                    }
                    aria-pressed={favorites.includes(product.id)}
                    onClick={(event) => {
                      event.preventDefault();
                      toggleFavorite(product.id);
                    }}
                  >
                    <Heart
                      size={19}
                      fill={
                        favorites.includes(product.id) ? "currentColor" : "none"
                      }
                    />
                  </button>
                  <div className="part-shape" />
                </div>
                <div className="product-content">
                  <p className="product-fit">{product.fit}</p>
                  <h3>{product.name}</h3>
                  <p className="seller">
                    <MapPin size={14} />
                    {product.seller}
                  </p>
                </div>
              </a>
              <div className="price-row">
                <strong>{formatGs(product.price)}</strong>
                <a
                  className="home-cart-button"
                  href="/carrito"
                  aria-label={`Comprar ${product.name}`}
                >
                  <ShoppingCart size={18} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
      {/* Pie discreto con rutas secundarias y aviso de entorno de prueba. */}
      <footer className="site-footer">
        <div className="shell footer-row">
          <a href="/" className="footer-brand">
            Mercado Motor Paraguay
          </a>
          <nav aria-label="Navegación del pie">
            <a href="/buscar">Repuestos</a>
            <a href="/vendedor">Vender</a>
            <a href="/mi-cuenta/vehiculos">Mi garaje</a>
            <a href="/auth/registro">Crear cuenta</a>
          </nav>
          <small>Entorno local de prueba · Sin pagos reales</small>
        </div>
      </footer>
    </main>
  );
}
