"use client";

/**
 * Enrutador interactivo de la demostración.
 *
 * Este archivo concentra las pantallas que necesitan estado del navegador:
 * carrito, favoritos, sesión de prueba, búsqueda, cuenta y panel del vendedor.
 * Los datos se guardan en localStorage para que la demo funcione sin backend.
 */

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  CarFront,
  Check,
  ChevronDown,
  CircleGauge,
  ClipboardCheck,
  CreditCard,
  Edit3,
  Eye,
  Filter,
  Heart,
  LayoutDashboard,
  LoaderCircle,
  MapPin,
  Menu,
  Minus,
  Package,
  PackageCheck,
  Plus,
  RefreshCw,
  ReceiptText,
  Search,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Truck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { findListing, formatGs, listings, type Listing } from "./data";
import {
  allVehicleYears,
  getEngineOptions,
  getMake,
  getVersionOptions,
  marketNotes,
  vehicleCatalog,
  vehicleModelCount,
} from "./vehicles";

const cartKey = "mmp-cart";
const userKey = "mmp-demo-user";
const vehiclesKey = "mmp-demo-vehicles";
const favoritesKey = "mmp-favorites";

// Modelos mínimos de la sesión y del garaje usados exclusivamente por la demo.
type DemoUser = { name: string; email: string; role: "BUYER" | "SELLER" };
type DemoVehicle = {
  id: string;
  make: string;
  model: string;
  year: string;
  version: string;
  engine: string;
  primary: boolean;
};
// Cada lector protege el renderizado del servidor y tolera datos locales dañados.
const getCart = (): Record<string, number> => {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(cartKey) || "{}");
  } catch {
    return {};
  }
};
const setCartValue = (value: Record<string, number>) =>
  localStorage.setItem(cartKey, JSON.stringify(value));
const getUser = (): DemoUser | null => {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(userKey) || "null");
  } catch {
    return null;
  }
};
const getVehicles = (): DemoVehicle[] => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(vehiclesKey) || "[]");
  } catch {
    return [];
  }
};
const getFavorites = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(favoritesKey) || "[]");
  } catch {
    return [];
  }
};

/** Cabecera compartida con navegación, accesos rápidos y contadores. */
function Header({
  cartCount,
  favoriteCount,
  user,
}: {
  cartCount: number;
  favoriteCount: number;
  user: DemoUser | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="shell header-row">
        <a className="brand" href="/">
          <Image
            src="/mercado-motor-logo-transparent.png"
            alt="Mercado Motor Paraguay"
            width={2172}
            height={724}
          />
        </a>
        <nav className="main-nav">
          <a href="/buscar">Repuestos</a>
          <a href="/buscar?ofertas=1">Ofertas</a>
          <a href="/vendedor">Vendedores</a>
        </nav>
        <div className="header-actions">
          <a
            className="icon-action favorite-action"
            href="/buscar?favoritos=1"
            aria-label={`Favoritos, ${favoriteCount} guardados`}
          >
            <Heart size={21} />
            {favoriteCount > 0 && (
              <span className="nav-count-badge" aria-hidden="true">
                {favoriteCount > 99 ? "99+" : favoriteCount}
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
          <a
            className="account-action"
            href={user ? "/mi-cuenta" : "/auth/login"}
          >
            <UserRound size={20} />
            <span>{user ? user.name.split(" ")[0] : "Ingresar"}</span>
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
  );
}

/** Pie discreto que cierra todas las rutas de la aplicación. */
export function SiteFooter() {
  return (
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
  );
}

/** Representación CSS reutilizable de un repuesto cuando no hay una foto real. */
function PartVisual({ tone }: { tone: Listing["tone"] }) {
  return (
    <div className={`product-visual ${tone}`}>
      <div className="part-shape" />
    </div>
  );
}
/** Tarjeta de catálogo con detalle, favorito y acción de compra. */
function ProductCard({
  item,
  onAdd,
  favorite,
  onToggleFavorite,
}: {
  item: Listing;
  onAdd: (id: string) => void;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
}) {
  return (
    <article className="product-card">
      <a href={`/repuestos/${item.slug}`} aria-label={`Ver ${item.name}`}>
        <div className={`product-visual ${item.tone}`}>
          <span className={item.verified ? "match-badge" : "match-badge demo"}>
            {item.verified ? "Compatible" : "Demo sin verificar"}
          </span>
          <button
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite(item.id);
            }}
            className={favorite ? "favorite-button active" : "favorite-button"}
            aria-label={
              favorite ? "Quitar de favoritos" : "Agregar a favoritos"
            }
            aria-pressed={favorite}
          >
            <Heart size={19} fill={favorite ? "currentColor" : "none"} />
          </button>
          <div className="part-shape" />
        </div>
        <div className="product-content">
          <p className="product-fit">{item.fit}</p>
          <h3>{item.name}</h3>
          <p className="seller">
            <MapPin size={14} />
            {item.seller} · {item.city}
          </p>
          <div className="rating">
            <Star size={13} fill="currentColor" />
            {item.rating} · {item.stock} disponibles
          </div>
        </div>
      </a>
      <div className="price-row card-price">
        <div>
          {item.oldPrice && <del>{formatGs(item.oldPrice)}</del>}
          <strong>{formatGs(item.price)}</strong>
        </div>
        <button
          onClick={() => onAdd(item.id)}
          aria-label={`Agregar ${item.name} al carrito`}
        >
          <ShoppingCart size={18} />
        </button>
      </div>
    </article>
  );
}

/**
 * Distribuye la ruta solicitada y mantiene el estado global de la demo.
 * Al reemplazar localStorage por Supabase, este es el punto natural para
 * conectar autenticación, carrito y favoritos persistentes.
 */
export default function MarketplaceRouter({ route }: { route: string[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [user, setUser] = useState<DemoUser | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  // La hidratación diferida evita diferencias entre HTML del servidor y cliente.
  useEffect(() => {
    const timer = setTimeout(() => {
      setCart(getCart());
      setUser(getUser());
      setFavorites(getFavorites());
    }, 0);
    return () => clearTimeout(timer);
  }, []);
  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];
    setFavorites(next);
    localStorage.setItem(favoritesKey, JSON.stringify(next));
    setToast(
      next.includes(id) ? "Guardado en favoritos" : "Quitado de favoritos",
    );
    setTimeout(() => setToast(""), 1800);
  };
  const update = (id: string, delta: number) => {
    const next = { ...cart, [id]: Math.max(0, (cart[id] || 0) + delta) };
    if (!next[id]) delete next[id];
    setCart(next);
    setCartValue(next);
  };
  const add = (id: string) => {
    update(id, 1);
    setToast("Agregado al carrito");
    setTimeout(() => setToast(""), 1800);
  };
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  // El primer segmento determina qué pantalla debe renderizarse.
  const page = route[0];
  return (
    <>
      <Header
        cartCount={cartCount}
        favoriteCount={favorites.length}
        user={user}
      />
      {page === "buscar" && (
        <SearchPage
          query={params.get("q") || ""}
          initialVehicle={params.get("vehicle") || ""}
          onlyFavorites={params.get("favoritos") === "1"}
          onAdd={add}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
        />
      )}{" "}
      {page === "repuestos" && (
        <DetailPage
          item={findListing(route[1]) || listings[0]}
          onAdd={add}
          favorite={favorites.includes(
            (findListing(route[1]) || listings[0]).id,
          )}
          onToggleFavorite={toggleFavorite}
        />
      )}{" "}
      {page === "carrito" && <CartPage cart={cart} update={update} />}{" "}
      {page === "checkout" && (
        <CheckoutPage
          cart={cart}
          onFinish={() => {
            setCart({});
            setCartValue({});
            router.push("/checkout/resultado");
          }}
          step={route[1]}
        />
      )}{" "}
      {page === "vendedor" && <SellerPage section={route[1] || "resumen"} />}{" "}
      {page === "auth" && (
        <AuthPage
          mode={route[1]}
          onComplete={(next) => {
            localStorage.setItem(userKey, JSON.stringify(next));
            setUser(next);
            router.push(
              next.role === "SELLER"
                ? "/vendedor"
                : "/mi-cuenta/vehiculos?bienvenida=1",
            );
          }}
        />
      )}{" "}
      {page === "mi-cuenta" && route[1] === "vehiculos" && (
        <GaragePage user={user} />
      )}{" "}
      {page === "mi-cuenta" && route[1] && route[1] !== "vehiculos" && (
        <AccountSectionPage section={route[1]} />
      )}{" "}
      {page === "mi-cuenta" && !route[1] && <AccountPage user={user} />}{" "}
      {![
        "buscar",
        "repuestos",
        "carrito",
        "checkout",
        "vendedor",
        "auth",
        "mi-cuenta",
      ].includes(page) && <NotFound />}
      <SiteFooter />
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
    </>
  );
}

/**
 * Catálogo buscable con filtros, ordenamiento, paginación incremental y
 * compatibilidad opcional por vehículo.
 */
function SearchPage({
  query,
  initialVehicle,
  onlyFavorites,
  onAdd,
  favorites,
  onToggleFavorite,
}: {
  query: string;
  initialVehicle: string;
  onlyFavorites: boolean;
  onAdd: (id: string) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}) {
  const router = useRouter();
  const [term, setTerm] = useState(query);
  const [debouncedTerm, setDebouncedTerm] = useState(query);
  const [savedVehicles, setSavedVehicles] = useState<DemoVehicle[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => setSavedVehicles(getVehicles()), 0);
    return () => clearTimeout(timer);
  }, []);
  const vehicleChoices = [
    ...savedVehicles.map((item) => ({
      label: `${item.make} ${item.model} ${item.year}${item.engine ? ` · ${item.engine}` : ""}`,
      compatibility: `${item.make} ${item.model}`,
    })),
    {
      label: "Toyota Hilux 2020 · 2.8 Turbo Diésel",
      compatibility: "Toyota Hilux",
    },
    {
      label: "Toyota Vitz 2010 · 1.3 Nafta",
      compatibility: "Toyota Vitz",
    },
    {
      label: "Hyundai HB20 2025 · 1.0 Turbo Nafta",
      compatibility: "Hyundai HB20",
    },
    {
      label: "Kia Sportage 2024 · 2.0 Nafta",
      compatibility: "Kia Sportage",
    },
    {
      label: "Chevrolet S10 2025 · 2.8 Turbo Diésel",
      compatibility: "Chevrolet S10",
    },
    {
      label: "Volkswagen Amarok 2024 · 3.0 V6 TDI",
      compatibility: "Volkswagen Amarok",
    },
    {
      label: "Nissan Frontier 2024 · 2.3 Bi-Turbo Diésel",
      compatibility: "Nissan Frontier",
    },
  ].filter(
    (choice, index, choices) =>
      choices.findIndex(
        (item) => item.compatibility === choice.compatibility,
      ) === index,
  );
  const [vehicle, setVehicle] = useState(initialVehicle);
  const selectedVehicleLabel = vehicleChoices.find(
    (choice) => choice.compatibility === vehicle,
  )?.label;
  const [results, setResults] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("relevance");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [inStock, setInStock] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [pullDistance, setPullDistance] = useState(0);
  const touchStart = useRef(0);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const favoriteFilter = onlyFavorites ? favorites.join(",") : "";

  // Espera 300 ms desde la última pulsación antes de consultar el catálogo.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedTerm(term.trim()), 300);
    return () => clearTimeout(timer);
  }, [term]);

  // Centraliza la consulta: puede reemplazar resultados o anexar la página siguiente.
  const loadPage = useCallback(
    async (nextPage: number, replace: boolean) => {
      if (onlyFavorites && !favoriteFilter) {
        setResults([]);
        setTotal(0);
        setTotalPages(1);
        setLoading(false);
        return;
      }
      if (replace) setLoading(true);
      else setLoadingMore(true);
      setError("");
      try {
        const params = new URLSearchParams({
          q: debouncedTerm,
          page: String(nextPage),
          pageSize: "9",
          sort,
        });
        if (category) params.set("category", category);
        if (city) params.set("city", city);
        if (inStock) params.set("stock", "1");
        if (vehicle) params.set("vehicle", vehicle);
        if (onlyFavorites) params.set("ids", favoriteFilter);
        const response = await fetch(`/api/v1/listings?${params}`);
        if (!response.ok) throw new Error("No pudimos cargar los repuestos.");
        const payload = await response.json();
        setResults((current) =>
          replace ? payload.data : [...current, ...payload.data],
        );
        setPage(payload.pagination.page);
        setTotal(payload.pagination.total);
        setTotalPages(payload.pagination.totalPages || 1);
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Ocurrió un error al cargar los repuestos.",
        );
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [
      debouncedTerm,
      sort,
      category,
      city,
      inStock,
      onlyFavorites,
      favoriteFilter,
      vehicle,
    ],
  );

  // Reinicia la lista cuando cambia una búsqueda, filtro, vehículo u orden.
  useEffect(() => {
    const timer = setTimeout(() => void loadPage(1, true), 0);
    return () => clearTimeout(timer);
  }, [loadPage, refreshKey]);

  // El centinela anticipa la siguiente página al acercarse al final del listado.
  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || page >= totalPages || loading || loadingMore || error)
      return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && loadPage(page + 1, false),
      { rootMargin: "280px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [page, totalPages, loading, loadingMore, error, loadPage]);

  // Pull-to-refresh y el botón de reintento comparten el mismo disparador.
  const refresh = () => setRefreshKey((value) => value + 1);
  const clearFilters = () => {
    setCategory("");
    setCity("");
    setInStock(false);
  };

  return (
    <main
      className="catalog-page"
      onTouchStart={(event) => {
        if (window.scrollY === 0) touchStart.current = event.touches[0].clientY;
      }}
      onTouchMove={(event) => {
        if (!touchStart.current) return;
        setPullDistance(
          Math.min(
            84,
            Math.max(0, event.touches[0].clientY - touchStart.current),
          ),
        );
      }}
      onTouchEnd={() => {
        if (pullDistance > 58) refresh();
        touchStart.current = 0;
        setPullDistance(0);
      }}
    >
      <div
        className={pullDistance > 0 ? "pull-refresh visible" : "pull-refresh"}
        style={{ transform: `translateY(${Math.min(32, pullDistance / 2)}px)` }}
        aria-hidden="true"
      >
        <RefreshCw size={17} />
        {pullDistance > 58
          ? "Soltá para actualizar"
          : "Deslizá para actualizar"}
      </div>
      <section className="catalog-hero">
        <div className="shell">
          <p className="breadcrumbs">
            <a href="/">Inicio</a> / Repuestos
          </p>
          <h1>Encontrá el repuesto correcto</h1>
          <div className="catalog-search">
            <label>
              <Search size={20} />
              <input
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Nombre, marca o número de pieza"
                aria-label="Buscar repuestos por título"
              />
            </label>
            <button onClick={() => setDebouncedTerm(term.trim())}>
              <Search size={19} />
              Buscar
            </button>
          </div>
        </div>
      </section>
      <div className="shell vehicle-banner">
        <CarFront size={25} />
        <div>
          <small>
            {vehicle ? "Mostrando compatibilidad para" : "Catálogo general"}
          </small>
          <strong>{selectedVehicleLabel || "Todos los vehículos"}</strong>
        </div>
        <label className="vehicle-switch">
          <span className="sr-only">Cambiar vehículo</span>
          <select
            value={vehicle}
            onChange={(event) => {
              if (event.target.value === "__add__") {
                router.push("/mi-cuenta/vehiculos");
                return;
              }
              setVehicle(event.target.value);
            }}
          >
            <option value="">Seleccioná un vehículo (opcional)</option>
            {vehicleChoices.map((choice) => (
              <option key={choice.compatibility} value={choice.compatibility}>
                {choice.label}
              </option>
            ))}
            <option value="__add__">
              + Agregar otro vehículo en mi garaje
            </option>
          </select>
          <ChevronDown size={16} />
        </label>
      </div>
      <div className="shell catalog-layout">
        <aside className="filters">
          <div className="filter-title">
            <strong>Filtros</strong>
            <Filter size={18} />
          </div>
          <fieldset>
            <legend>Categoría</legend>
            {["Filtros", "Frenos", "Encendido", "Suspensión"].map((x) => (
              <label key={x}>
                <input
                  type="radio"
                  name="category"
                  checked={category === x}
                  onChange={() => setCategory(x)}
                />{" "}
                {x}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Ciudad</legend>
            <label>
              <input
                type="radio"
                name="city"
                checked={city === "Asunción"}
                onChange={() => setCity("Asunción")}
              />{" "}
              Asunción
            </label>
            <label>
              <input
                type="radio"
                name="city"
                checked={city === "Central"}
                onChange={() => setCity("Central")}
              />{" "}
              Central
            </label>
          </fieldset>
          <fieldset>
            <legend>Disponibilidad</legend>
            <label>
              <input
                type="checkbox"
                checked={inStock}
                onChange={(event) => setInStock(event.target.checked)}
              />{" "}
              Con stock
            </label>
          </fieldset>
          <button className="clear-filters" onClick={clearFilters}>
            Limpiar filtros
          </button>
        </aside>
        <section className="results">
          <div className="results-head">
            <div>
              <p>{total} publicaciones</p>
              <small>
                {onlyFavorites
                  ? "Tus repuestos guardados"
                  : debouncedTerm
                    ? `Resultados para “${debouncedTerm}”`
                    : "Repuestos disponibles en Paraguay"}
              </small>
            </div>
            <select
              aria-label="Ordenar resultados"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="relevance">Más relevantes</option>
              <option value="price_asc">Menor precio</option>
              <option value="price_desc">Mayor precio</option>
              <option value="rating">Mejor calificados</option>
            </select>
          </div>
          {loading ? (
            <div
              className="product-grid search-products"
              aria-label="Cargando repuestos"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="product-skeleton" key={index}>
                  <span />
                  <i />
                  <i />
                  <i />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="error-state" role="alert">
              <RefreshCw size={34} />
              <h2>No pudimos cargar los repuestos</h2>
              <p>{error}</p>
              <button onClick={refresh}>Reintentar</button>
            </div>
          ) : results.length ? (
            <>
              <div className="product-grid search-products">
                {results.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    onAdd={onAdd}
                    favorite={favorites.includes(item.id)}
                    onToggleFavorite={onToggleFavorite}
                  />
                ))}
              </div>
              <div
                ref={loadMoreRef}
                className="load-more-sentinel"
                aria-live="polite"
              >
                {loadingMore && (
                  <span>
                    <LoaderCircle size={20} /> Cargando más repuestos…
                  </span>
                )}
                {!loadingMore && page >= totalPages && (
                  <small>Ya viste todas las publicaciones disponibles.</small>
                )}
              </div>
            </>
          ) : (
            <div className="empty-state">
              {onlyFavorites ? <Heart size={34} /> : <Search size={34} />}
              <h2>
                {onlyFavorites
                  ? "Todavía no guardaste favoritos"
                  : "No encontramos coincidencias"}
              </h2>
              <p>
                {onlyFavorites
                  ? "Usá el corazón de cada repuesto para guardarlo acá."
                  : "Probá con una marca, categoría o número de pieza diferente."}
              </p>
              <button
                onClick={() =>
                  onlyFavorites ? router.push("/buscar") : setTerm("")
                }
              >
                {onlyFavorites
                  ? "Explorar repuestos"
                  : "Ver todos los repuestos"}
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

/** Ficha completa del repuesto seleccionado y sus acciones comerciales. */
function DetailPage({
  item,
  onAdd,
  favorite,
  onToggleFavorite,
}: {
  item: Listing;
  onAdd: (id: string) => void;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
}) {
  const [activeImage, setActiveImage] = useState(0);
  const offers = [
    item,
    {
      ...item,
      id: item.id + "b",
      seller: "Repuestos Ruta 3 Demo",
      city: "Mariano Roque Alonso",
      price: item.price + 24000,
      stock: 3,
      rating: 4.8,
    },
    {
      ...item,
      id: item.id + "c",
      seller: "MotorStock Paraguay Demo",
      city: "Luque",
      price: item.price - 10000,
      stock: 1,
      rating: 4.6,
    },
  ];
  return (
    <main className="detail-page">
      <div className="shell">
        <p className="breadcrumbs">
          <a href="/">Inicio</a> / <a href="/buscar">{item.category}</a> /{" "}
          {item.brand}
        </p>
        <section className="detail-grid">
          <div className="detail-gallery">
            <div className={`detail-main-visual angle-${activeImage}`}>
              <PartVisual tone={item.tone} />
            </div>
            <div className="thumbnail-row">
              {[0, 1, 2].map((index) => (
                <button
                  className={activeImage === index ? "active" : ""}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Ver imagen ${index + 1}`}
                  key={index}
                >
                  <PartVisual tone={item.tone} />
                </button>
              ))}
            </div>
          </div>
          <div className="detail-copy">
            <p className="brand-line">
              {item.brand} · N.º de pieza {item.partNumber}
            </p>
            <h1>{item.name}</h1>
            <strong className="detail-primary-price">
              {formatGs(item.price)}
            </strong>
            <div className="detail-rating">
              <span>
                <Star size={15} fill="currentColor" /> {item.rating}
              </span>
              <span>128 vendidos</span>
              <span>12 opiniones</span>
            </div>
            <div
              className={item.verified ? "compat-box" : "compat-box warning"}
            >
              <BadgeCheck size={24} />
              <div>
                <strong>
                  {item.verified
                    ? "Compatible con tu vehículo"
                    : "Compatibilidad de demostración"}
                </strong>
                <p>{item.fit}</p>
              </div>
            </div>
            <p className="detail-description">
              Repuesto nuevo de calidad comprobada. La compatibilidad técnica se
              verifica por modelo, generación y motorización antes de confirmar
              el pedido.
            </p>
            <dl className="spec-list">
              <div>
                <dt>Condición</dt>
                <dd>Nuevo</dd>
              </div>
              <div>
                <dt>Garantía</dt>
                <dd>{item.warranty}</dd>
              </div>
              <div>
                <dt>Stock total</dt>
                <dd>{item.stock + 4} unidades</dd>
              </div>
              <div>
                <dt>Entrega</dt>
                <dd>Desde 24 horas</dd>
              </div>
            </dl>
            <div className="detail-actions">
              <a className="quote-button" href="/mi-cuenta/cotizaciones">
                ¿No estás seguro? Solicitá una cotización
              </a>
              <button
                className={
                  favorite ? "detail-favorite active" : "detail-favorite"
                }
                onClick={() => onToggleFavorite(item.id)}
                aria-pressed={favorite}
              >
                <Heart size={19} fill={favorite ? "currentColor" : "none"} />
                {favorite ? "Quitar de favoritos" : "Agregar a favoritos"}
              </button>
            </div>
          </div>
        </section>
        <section className="offers-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Compará antes de comprar</p>
              <h2>{offers.length} vendedores ofrecen este repuesto</h2>
            </div>
          </div>
          <div className="offer-list">
            {offers.map((offer, index) => (
              <article
                className={index === 0 ? "offer-card best" : "offer-card"}
                key={offer.id}
              >
                {index === 0 && (
                  <span className="best-label">Mejor opción</span>
                )}
                <div className="offer-seller">
                  <span className="seller-avatar">
                    <Store size={22} />
                  </span>
                  <div>
                    <strong>{offer.seller}</strong>
                    <p>
                      <Star size={13} fill="currentColor" /> {offer.rating} ·{" "}
                      <MapPin size={13} />
                      {offer.city}
                    </p>
                  </div>
                </div>
                <div>
                  <small>Garantía</small>
                  <strong>{offer.warranty}</strong>
                </div>
                <div>
                  <small>Disponibilidad</small>
                  <strong className="stock">{offer.stock} en stock</strong>
                </div>
                <div className="offer-price">
                  <strong>{formatGs(offer.price)}</strong>
                  <small>IVA incluido</small>
                </div>
                <button onClick={() => onAdd(item.id)}>
                  Agregar al carrito
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

/** Resumen editable del carrito almacenado en el navegador. */
function CartPage({
  cart,
  update,
}: {
  cart: Record<string, number>;
  update: (id: string, d: number) => void;
}) {
  const items = listings.filter((i) => cart[i.id]);
  const subtotal = items.reduce((s, i) => s + i.price * cart[i.id], 0);
  return (
    <main className="cart-page">
      <div className="shell">
        <p className="breadcrumbs">
          <a href="/">Inicio</a> / Carrito
        </p>
        <h1>Tu carrito</h1>
        {!items.length ? (
          <div className="empty-state">
            <ShoppingCart size={38} />
            <h2>Tu carrito está vacío</h2>
            <p>Encontrá repuestos compatibles y agregalos para continuar.</p>
            <a href="/buscar">Buscar repuestos</a>
          </div>
        ) : (
          <div className="cart-layout">
            <section className="cart-items">
              <div className="cart-seller">
                <Store size={17} />
                <strong>
                  Compra en {new Set(items.map((i) => i.seller)).size}{" "}
                  vendedor(es)
                </strong>
              </div>
              {items.map((item) => (
                <article className="cart-item" key={item.id}>
                  <PartVisual tone={item.tone} />
                  <div>
                    <small>{item.brand}</small>
                    <h2>{item.name}</h2>
                    <p>{item.fit}</p>
                    <button
                      className="remove"
                      onClick={() => update(item.id, -99)}
                    >
                      Eliminar
                    </button>
                  </div>
                  <div className="cart-item-end">
                    <strong>{formatGs(item.price * cart[item.id])}</strong>
                    <div className="qty">
                      <button
                        onClick={() => update(item.id, -1)}
                        aria-label="Quitar uno"
                      >
                        <Minus size={15} />
                      </button>
                      <span>{cart[item.id]}</span>
                      <button
                        onClick={() => update(item.id, 1)}
                        aria-label="Agregar uno"
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
            <aside className="cart-summary">
              <h2>Resumen</h2>
              <p>
                <span>Productos</span>
                <strong>{formatGs(subtotal)}</strong>
              </p>
              <p>
                <span>Envío</span>
                <strong>A calcular</strong>
              </p>
              <div className="summary-total">
                <span>Total</span>
                <strong>{formatGs(subtotal)}</strong>
              </div>
              <a href="/checkout">Continuar al checkout</a>
              <small>
                <ShieldCheck size={14} /> Precios y stock se validan antes del
                pago
              </small>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

/** Flujo de compra demostrativo; no procesa cobros ni órdenes reales. */
function CheckoutPage({
  cart,
  onFinish,
  step,
}: {
  cart: Record<string, number>;
  onFinish: () => void;
  step?: string;
}) {
  const [method, setMethod] = useState("card");
  const total = listings
    .filter((i) => cart[i.id])
    .reduce((s, i) => s + i.price * cart[i.id], 0);
  if (step === "resultado")
    return (
      <main className="result-page">
        <div className="result-card">
          <span>
            <PackageCheck size={42} />
          </span>
          <p className="section-kicker">MMP Pay Sandbox</p>
          <h1>¡Pago de prueba aprobado!</h1>
          <p>
            Tu orden <strong>#MMP-260819-042</strong> fue creada correctamente.
            Los vendedores ya recibieron la notificación.
          </p>
          <div className="result-details">
            <p>
              <span>Estado</span>
              <strong>Pago confirmado</strong>
            </p>
            <p>
              <span>Entrega estimada</span>
              <strong>21–22 de agosto</strong>
            </p>
          </div>
          <a href="/mi-cuenta">Ver mis órdenes</a>
          <a className="secondary" href="/">
            Volver al inicio
          </a>
        </div>
      </main>
    );
  return (
    <main className="checkout-page">
      <div className="shell">
        <p className="breadcrumbs">
          <a href="/carrito">Carrito</a> / Checkout
        </p>
        <div className="sandbox-banner">
          <ShieldCheck size={20} />
          <p>
            <strong>MMP Pay Sandbox</strong>
            <span>Entorno de prueba. No ingreses datos bancarios reales.</span>
          </p>
        </div>
        <h1>Finalizar compra</h1>
        <div className="checkout-layout">
          <section className="checkout-form">
            <div className="checkout-block">
              <div className="block-title">
                <span>1</span>
                <div>
                  <h2>Entrega</h2>
                  <p>Datos ficticios para esta demostración</p>
                </div>
              </div>
              <div className="form-grid">
                <label>
                  Nombre y apellido
                  <input defaultValue="María González Demo" />
                </label>
                <label>
                  Ciudad
                  <select defaultValue="Asunción">
                    <option>Asunción</option>
                    <option>San Lorenzo</option>
                    <option>Luque</option>
                  </select>
                </label>
                <label className="full">
                  Dirección de entrega
                  <input defaultValue="Av. Demostración 123, Barrio Demo" />
                </label>
              </div>
            </div>
            <div className="checkout-block">
              <div className="block-title">
                <span>2</span>
                <div>
                  <h2>Método de pago</h2>
                  <p>Elegí una simulación segura</p>
                </div>
              </div>
              <div className="payment-options">
                {[
                  [
                    "card",
                    CreditCard,
                    "Tarjeta de prueba",
                    "Aprobación instantánea",
                  ],
                  [
                    "qr",
                    CircleGauge,
                    "QR/SPI simulado",
                    "Expira en 10 minutos",
                  ],
                  [
                    "delivery",
                    Truck,
                    "Pago contraentrega",
                    "Disponible en Asunción",
                  ],
                ].map(([id, Icon, title, copy]) => (
                  <button
                    type="button"
                    className={method === id ? "selected" : ""}
                    onClick={() => setMethod(id as string)}
                    key={id as string}
                  >
                    <Icon size={22} />
                    <span>
                      <strong>{title as string}</strong>
                      <small>{copy as string}</small>
                    </span>
                    {method === id && <Check size={17} />}
                  </button>
                ))}
              </div>
              {method === "card" && (
                <div className="test-card">
                  <p>Tarjeta de prueba seleccionada</p>
                  <strong>•••• •••• •••• 4242</strong>
                  <span>Resultado: Aprobado · Cuotas: 1</span>
                </div>
              )}
            </div>
          </section>
          <aside className="cart-summary checkout-summary">
            <h2>Tu orden</h2>
            <p>
              <span>Productos</span>
              <strong>{formatGs(total)}</strong>
            </p>
            <p>
              <span>Envío</span>
              <strong>{formatGs(25000)}</strong>
            </p>
            <div className="summary-total">
              <span>Total</span>
              <strong>{formatGs(total + 25000)}</strong>
            </div>
            <button onClick={onFinish} disabled={!total}>
              Pagar en entorno de prueba
            </button>
            <small>
              <ShieldCheck size={14} /> No se procesará dinero real
            </small>
          </aside>
        </div>
      </div>
    </main>
  );
}

/** Navegación lateral compartida por las áreas del vendedor. */
function SellerSidebar({ active }: { active: string }) {
  const links = [
    ["resumen", "/vendedor", "Resumen", LayoutDashboard],
    ["publicaciones", "/vendedor/publicaciones", "Publicaciones", PackageCheck],
    ["inventario", "/vendedor/inventario", "Inventario", ClipboardCheck],
    ["ordenes", "/vendedor/ordenes", "Órdenes", ShoppingCart],
  ] as const;
  return (
    <aside className="dashboard-nav">
      <a className="dashboard-brand" href="/">
        <Image
          src="/mercado-motor-logo-transparent.png"
          alt="Mercado Motor"
          width={2172}
          height={724}
        />
      </a>
      <nav>
        {links.map(([key, href, label, Icon]) => (
          <a className={active === key ? "active" : ""} href={href} key={key}>
            <Icon size={18} />
            {label}
          </a>
        ))}
      </nav>
    </aside>
  );
}

/** Punto de entrada del panel del vendedor. */
function SellerPage({ section }: { section: string }) {
  if (section === "resumen") return <SellerOverview />;
  return <SellerWorkspace section={section} />;
}

/**
 * Espacio de trabajo para crear publicaciones, administrar inventario y
 * actualizar el estado de pedidos dentro de la demostración local.
 */
function SellerWorkspace({ section }: { section: string }) {
  const params = useSearchParams();
  const [showForm, setShowForm] = useState(params.get("nueva") === "1");
  const [sellerTerm, setSellerTerm] = useState("");
  const [rows, setRows] = useState(() =>
    listings.slice(0, 10).map((item, index) => ({
      ...item,
      status: index === 7 ? "Pausada" : "Activa",
    })),
  );
  const [stock, setStock] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      listings.slice(0, 10).map((item) => [item.id, item.stock]),
    ),
  );
  const [orderStatuses, setOrderStatuses] = useState<Record<string, string>>({
    "#MMP-0402": "Pagada",
    "#MMP-0401": "Procesando",
    "#MMP-0398": "Lista para retiro",
    "#MMP-0397": "Enviada",
  });
  const [draft, setDraft] = useState({
    name: "",
    partNumber: "",
    price: "",
    stock: "",
  });
  const orders = [
    [
      "#MMP-0402",
      "María González",
      "Pastillas Akebono Hilux",
      "Gs. 453.000",
      "Hoy, 10:42",
    ],
    [
      "#MMP-0401",
      "Carlos Benítez",
      "Amortiguador KYB Corolla",
      "Gs. 820.000",
      "Hoy, 09:18",
    ],
    [
      "#MMP-0398",
      "Ana López",
      "Bobina NGK Premio",
      "Gs. 295.000",
      "Ayer, 17:31",
    ],
    [
      "#MMP-0397",
      "Diego Ferreira",
      "Filtro Denso Toyota",
      "Gs. 136.000",
      "Ayer, 14:08",
    ],
  ];
  const titles: Record<string, [string, string]> = {
    publicaciones: [
      "Publicaciones",
      "Creá y administrá los repuestos visibles en el marketplace.",
    ],
    inventario: [
      "Inventario",
      "Actualizá el stock y detectá productos que requieren reposición.",
    ],
    ordenes: [
      "Órdenes",
      "Prepará, despachá y seguí cada venta desde un solo lugar.",
    ],
  };
  const [title, description] = titles[section] || [
    "Panel del vendedor",
    "Sección no disponible.",
  ];

  const createListing = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.name || !draft.price || !draft.stock) return;
    const next = {
      ...listings[0],
      id: `local-${Date.now()}`,
      slug: `local-${Date.now()}`,
      name: draft.name,
      partNumber: draft.partNumber || "Sin código",
      price: Number(draft.price),
      stock: Number(draft.stock),
      status: "Activa",
      verified: false,
    };
    setRows((current) => [next, ...current]);
    setStock((current) => ({ ...current, [next.id]: next.stock }));
    setDraft({ name: "", partNumber: "", price: "", stock: "" });
    setShowForm(false);
  };

  return (
    <main className="dashboard-page">
      <div className="dashboard-shell">
        <SellerSidebar active={section} />
        <section className="dashboard-content seller-workspace">
          <div className="dashboard-top">
            <div>
              <p className="section-kicker">Panel del vendedor</p>
              <h1>{title}</h1>
              <p>{description}</p>
            </div>
            {section === "publicaciones" && (
              <button onClick={() => setShowForm((value) => !value)}>
                <Plus size={17} /> Nueva publicación
              </button>
            )}
          </div>

          {section === "publicaciones" && (
            <>
              {showForm && (
                <form className="seller-create-form" onSubmit={createListing}>
                  <div>
                    <strong>Nueva publicación</strong>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      aria-label="Cerrar formulario"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <label>
                    Nombre del repuesto
                    <input
                      value={draft.name}
                      onChange={(e) =>
                        setDraft({ ...draft, name: e.target.value })
                      }
                      required
                    />
                  </label>
                  <label>
                    Número de pieza
                    <input
                      value={draft.partNumber}
                      onChange={(e) =>
                        setDraft({ ...draft, partNumber: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Precio en guaraníes
                    <input
                      type="number"
                      min="0"
                      value={draft.price}
                      onChange={(e) =>
                        setDraft({ ...draft, price: e.target.value })
                      }
                      required
                    />
                  </label>
                  <label>
                    Stock inicial
                    <input
                      type="number"
                      min="0"
                      value={draft.stock}
                      onChange={(e) =>
                        setDraft({ ...draft, stock: e.target.value })
                      }
                      required
                    />
                  </label>
                  <button type="submit">Publicar repuesto</button>
                </form>
              )}
              <div className="seller-toolbar">
                <strong>{rows.length} publicaciones</strong>
                <label>
                  <Search size={16} />
                  <input
                    placeholder="Buscar por título o código"
                    value={sellerTerm}
                    onChange={(event) => setSellerTerm(event.target.value)}
                  />
                </label>
              </div>
              <div className="seller-listings">
                {rows
                  .filter((item) =>
                    `${item.name} ${item.partNumber}`
                      .toLowerCase()
                      .includes(sellerTerm.toLowerCase()),
                  )
                  .map((item) => (
                    <article key={item.id}>
                      <PartVisual tone={item.tone} />
                      <div>
                        <small>{item.partNumber}</small>
                        <strong>{item.name}</strong>
                        <span>
                          {formatGs(item.price)} ·{" "}
                          {stock[item.id] ?? item.stock} unidades
                        </span>
                      </div>
                      <span
                        className={
                          item.status === "Activa"
                            ? "seller-status active"
                            : "seller-status"
                        }
                      >
                        {item.status}
                      </span>
                      <div className="row-actions">
                        <a
                          href={`/repuestos/${item.slug}`}
                          aria-label={`Ver ${item.name}`}
                        >
                          <Eye size={17} />
                        </a>
                        <button
                          aria-label={`${item.status === "Activa" ? "Pausar" : "Reactivar"} ${item.name}`}
                          onClick={() =>
                            setRows((current) =>
                              current.map((row) =>
                                row.id === item.id
                                  ? {
                                      ...row,
                                      status:
                                        row.status === "Activa"
                                          ? "Pausada"
                                          : "Activa",
                                    }
                                  : row,
                              ),
                            )
                          }
                        >
                          <Edit3 size={17} />
                        </button>
                        <button
                          aria-label={`Eliminar ${item.name}`}
                          onClick={() =>
                            setRows((current) =>
                              current.filter((row) => row.id !== item.id),
                            )
                          }
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </article>
                  ))}
              </div>
            </>
          )}

          {section === "inventario" && (
            <div className="inventory-panel">
              <div className="inventory-summary">
                <article>
                  <Package size={22} />
                  <div>
                    <strong>
                      {Object.values(stock).reduce(
                        (sum, value) => sum + value,
                        0,
                      )}
                    </strong>
                    <span>unidades totales</span>
                  </div>
                </article>
                <article>
                  <RefreshCw size={22} />
                  <div>
                    <strong>
                      {
                        Object.values(stock).filter((value) => value <= 5)
                          .length
                      }
                    </strong>
                    <span>productos con stock bajo</span>
                  </div>
                </article>
              </div>
              <div className="inventory-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Código</th>
                      <th>Stock</th>
                      <th>Estado</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((item) => {
                      const amount = stock[item.id] ?? item.stock;
                      return (
                        <tr key={item.id}>
                          <td>{item.name}</td>
                          <td>{item.partNumber}</td>
                          <td>
                            <input
                              aria-label={`Stock de ${item.name}`}
                              type="number"
                              min="0"
                              value={amount}
                              onChange={(e) =>
                                setStock({
                                  ...stock,
                                  [item.id]: Number(e.target.value),
                                })
                              }
                            />
                          </td>
                          <td>
                            <span
                              className={
                                amount <= 5 ? "stock-pill low" : "stock-pill"
                              }
                            >
                              {amount === 0
                                ? "Sin stock"
                                : amount <= 5
                                  ? "Stock bajo"
                                  : "Disponible"}
                            </span>
                          </td>
                          <td>
                            <button
                              onClick={() =>
                                setStock({ ...stock, [item.id]: amount + 10 })
                              }
                            >
                              +10 unidades
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === "ordenes" && (
            <div className="seller-orders">
              <div className="seller-toolbar">
                <strong>{orders.length} órdenes recientes</strong>
                <span>Actualizado ahora</span>
              </div>
              {orders.map((order) => (
                <article key={order[0]}>
                  <span className="order-icon">
                    <ReceiptText size={20} />
                  </span>
                  <div>
                    <strong>{order[0]}</strong>
                    <small>
                      {order[1]} · {order[2]}
                    </small>
                  </div>
                  <strong>{order[3]}</strong>
                  <select
                    value={orderStatuses[order[0]]}
                    onChange={(e) =>
                      setOrderStatuses({
                        ...orderStatuses,
                        [order[0]]: e.target.value,
                      })
                    }
                    aria-label={`Estado de ${order[0]}`}
                  >
                    <option>Pagada</option>
                    <option>Procesando</option>
                    <option>Lista para retiro</option>
                    <option>Enviada</option>
                    <option>Entregada</option>
                  </select>
                  <small>{order[4]}</small>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

/** Indicadores y actividad reciente que forman el resumen del vendedor. */
function SellerOverview() {
  return (
    <main className="dashboard-page">
      <div className="dashboard-shell">
        <aside className="dashboard-nav">
          <a className="dashboard-brand" href="/">
            <Image
              src="/mercado-motor-logo-transparent.png"
              alt="Mercado Motor"
              width={2172}
              height={724}
            />
          </a>
          <nav>
            <a className="active" href="/vendedor">
              <LayoutDashboard size={18} />
              Resumen
            </a>
            <a href="/vendedor/publicaciones">
              <PackageCheck size={18} />
              Publicaciones
            </a>
            <a href="/vendedor/inventario">
              <ClipboardCheck size={18} />
              Inventario
            </a>
            <a href="/vendedor/ordenes">
              <ShoppingCart size={18} />
              Órdenes
            </a>
          </nav>
        </aside>
        <section className="dashboard-content">
          <div className="dashboard-top">
            <div>
              <p className="section-kicker">Panel del vendedor</p>
              <h1>Buen día, Autopartes Central</h1>
            </div>
            <a href="/vendedor/publicaciones?nueva=1">+ Nueva publicación</a>
          </div>
          <div className="metric-grid">
            {[
              ["Ventas este mes", "Gs. 24.580.000", "+12,5%"],
              ["Órdenes pendientes", "18", "5 requieren acción"],
              ["Publicaciones activas", "84", "7 con stock bajo"],
              ["Calificación", "4,9 / 5", "186 opiniones"],
            ].map((x) => (
              <article key={x[0]}>
                <small>{x[0]}</small>
                <strong>{x[1]}</strong>
                <span>{x[2]}</span>
              </article>
            ))}
          </div>
          <div className="dashboard-grid">
            <article className="chart-card">
              <div>
                <h2>Ingresos</h2>
                <select>
                  <option>Últimos 7 días</option>
                </select>
              </div>
              <div
                className="chart"
                aria-label="Gráfico de ingresos de los últimos 7 días"
              >
                {[42, 63, 55, 80, 68, 92, 74].map((h, i) => (
                  <span style={{ height: `${h}%` }} key={i} />
                ))}
              </div>
              <div className="chart-labels">
                <span>Lun</span>
                <span>Mar</span>
                <span>Mié</span>
                <span>Jue</span>
                <span>Vie</span>
                <span>Sáb</span>
                <span>Dom</span>
              </div>
            </article>
            <article className="action-card">
              <h2>Requieren atención</h2>
              <a href="/vendedor/ordenes">
                <span className="action-icon red">
                  <ShoppingCart size={18} />
                </span>
                <p>
                  <strong>5 órdenes por preparar</strong>
                  <small>La más antigua hace 3 h</small>
                </p>
                <span>→</span>
              </a>
              <a href="/vendedor/inventario">
                <span className="action-icon yellow">
                  <ClipboardCheck size={18} />
                </span>
                <p>
                  <strong>7 productos con stock bajo</strong>
                  <small>2 están sin stock</small>
                </p>
                <span>→</span>
              </a>
              <a href="/vendedor/publicaciones">
                <span className="action-icon blue">
                  <Store size={18} />
                </span>
                <p>
                  <strong>4 cotizaciones nuevas</strong>
                  <small>Responder antes de 24 h</small>
                </p>
                <span>→</span>
              </a>
            </article>
          </div>
          <article className="orders-table">
            <div>
              <h2>Órdenes recientes</h2>
              <a href="/vendedor/ordenes">Ver todas</a>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Orden</th>
                  <th>Comprador</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [
                    "#MMP-0402",
                    "María González",
                    "Gs. 453.000",
                    "Pagada",
                    "Hoy, 10:42",
                  ],
                  [
                    "#MMP-0401",
                    "Carlos Benítez",
                    "Gs. 820.000",
                    "Procesando",
                    "Hoy, 09:18",
                  ],
                  [
                    "#MMP-0398",
                    "Ana López",
                    "Gs. 295.000",
                    "Lista para retiro",
                    "Ayer, 17:31",
                  ],
                ].map((row) => (
                  <tr key={row[0]}>
                    {row.map((c, i) => (
                      <td key={c}>
                        {i === 3 ? <span className="status">{c}</span> : c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        </section>
      </div>
    </main>
  );
}
/** Registro e ingreso simulado con elección animada del tipo de cuenta. */
function AuthPage({
  mode,
  onComplete,
}: {
  mode?: string;
  onComplete: (user: DemoUser) => void;
}) {
  const register = mode !== "login";
  const [accountRole, setAccountRole] = useState<"BUYER" | "SELLER">(
    mode === "registro-vendedor" ? "SELLER" : "BUYER",
  );
  const seller = accountRole === "SELLER";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const validate = (field: string) => {
    const next = { ...errors };
    if (field === "name" && register && name.trim().length < 3)
      next.name = "Ingresá tu nombre completo.";
    else if (field === "name") delete next.name;
    if (field === "email" && !/^\S+@\S+\.\S+$/.test(email))
      next.email = "Ingresá un correo válido.";
    else if (field === "email") delete next.email;
    if (field === "password" && password.length < 6)
      next.password = "Usá al menos 6 caracteres para la demostración.";
    else if (field === "password") delete next.password;
    setErrors(next);
    return next;
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    validate("name");
    validate("email");
    validate("password");
    if (
      (register && name.trim().length < 3) ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      password.length < 6
    )
      return;
    onComplete({
      name: register ? name.trim() : email.split("@")[0].replace(/[._-]/g, " "),
      email,
      role: seller ? "SELLER" : "BUYER",
    });
  };
  return (
    <main className="auth-page">
      <div className="auth-layout">
        <section className="auth-aside">
          <a href="/" className="auth-logo">
            <Image
              src="/mercado-motor-logo-transparent.png"
              alt="Mercado Motor Paraguay"
              width={2172}
              height={724}
            />
          </a>
          <div>
            <p className="section-kicker">Tu vehículo primero</p>
            <h1>
              {seller
                ? "Convertí tu inventario en oportunidades."
                : "Encontrá repuestos que realmente correspondan."}
            </h1>
            <p>
              {seller
                ? "Publicá, gestioná stock y respondé cotizaciones desde un solo lugar."
                : "Creá tu cuenta, registrá tu vehículo y usá la compatibilidad como punto de partida."}
            </p>
            <ul>
              <li>
                <Check size={17} />
                Guardá más de un vehículo
              </li>
              <li>
                <Check size={17} />
                Recibí resultados compatibles
              </li>
              <li>
                <Check size={17} />
                Conservá favoritos y órdenes
              </li>
            </ul>
          </div>
        </section>
        <section className="auth-form-wrap">
          <div className="auth-form-head">
            <p>
              {register ? "¿Ya tenés cuenta?" : "¿Todavía no tenés cuenta?"}
            </p>
            <a href={register ? "/auth/login" : "/auth/registro"}>
              {register ? "Iniciar sesión" : "Crear cuenta"}
            </a>
          </div>
          {register && (
            <div className="account-type-picker" aria-label="Tipo de cuenta">
              <p>Primero elegí cómo querés usar Mercado Motor</p>
              <div
                className={seller ? "role-switch seller" : "role-switch buyer"}
              >
                <span className="role-indicator" aria-hidden="true" />
                <button
                  type="button"
                  className={!seller ? "active" : ""}
                  onClick={() => setAccountRole("BUYER")}
                  aria-pressed={!seller}
                >
                  <UserRound size={20} />
                  <span>
                    <strong>Comprador</strong>
                    <small>Busco repuestos para mis vehículos</small>
                  </span>
                </button>
                <button
                  type="button"
                  className={seller ? "active" : ""}
                  onClick={() => setAccountRole("SELLER")}
                  aria-pressed={seller}
                >
                  <Store size={20} />
                  <span>
                    <strong>Vendedor</strong>
                    <small>Publico productos y gestiono ventas</small>
                  </span>
                </button>
              </div>
            </div>
          )}
          <form className="auth-form" onSubmit={submit} noValidate>
            <span className="auth-icon">
              <UserRound size={25} />
            </span>
            <p className="section-kicker">
              {seller
                ? "Registro de vendedor"
                : register
                  ? "Registro de comprador"
                  : "Bienvenido de nuevo"}
            </p>
            <h2>
              {seller
                ? "Creá tu comercio demo"
                : register
                  ? "Creá tu cuenta"
                  : "Iniciá sesión"}
            </h2>
            <p>
              {register
                ? "Después agregaremos tu primer vehículo."
                : "Ingresá a tu garaje y tus compras guardadas."}
            </p>
            {register && (
              <label>
                Nombre y apellido
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => validate("name")}
                  autoComplete="name"
                  aria-invalid={!!errors.name}
                />
                {errors.name && <small role="alert">{errors.name}</small>}
              </label>
            )}
            <label>
              Correo electrónico
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => validate("email")}
                autoComplete="email"
                inputMode="email"
                aria-invalid={!!errors.email}
              />
              {errors.email && <small role="alert">{errors.email}</small>}
            </label>
            <label>
              Contraseña
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => validate("password")}
                autoComplete={register ? "new-password" : "current-password"}
                aria-invalid={!!errors.password}
              />
              {errors.password && <small role="alert">{errors.password}</small>}
            </label>
            <div className="demo-notice">
              <ShieldCheck size={18} />
              <span>
                <strong>Modo demostración</strong>No uses una contraseña real.
                Los datos quedan solamente en este navegador.
              </span>
            </div>
            <button type="submit">
              {seller
                ? "Crear cuenta de vendedor"
                : register
                  ? "Crear cuenta y agregar vehículo"
                  : "Ingresar"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

/** Garaje donde se crean vehículos y se elige el vehículo principal. */
function GaragePage({ user }: { user: DemoUser | null }) {
  const [vehicles, setVehicles] = useState<DemoVehicle[]>([]);
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [version, setVersion] = useState("");
  const [engine, setEngine] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setVehicles(getVehicles()), 0);
    return () => clearTimeout(timer);
  }, []);
  const saveVehicle = (event: React.FormEvent) => {
    event.preventDefault();
    if (!make || !model || !year) {
      setError("Completá marca, modelo y año para guardar el vehículo.");
      return;
    }
    const next = [
      ...vehicles,
      {
        id: `v-${Date.now()}`,
        make,
        model,
        year,
        version,
        engine,
        primary: vehicles.length === 0,
      },
    ];
    localStorage.setItem(vehiclesKey, JSON.stringify(next));
    setVehicles(next);
    setError("");
    setMake("");
    setModel("");
    setYear("");
    setVersion("");
    setEngine("");
  };
  const selectedMake = getMake(make);
  return (
    <main className="garage-page">
      <div className="shell">
        <p className="breadcrumbs">
          <a href="/">Inicio</a> / <a href="/mi-cuenta">Mi cuenta</a> / Mis
          vehículos
        </p>
        <div className="garage-heading">
          <div>
            <p className="section-kicker">Mi garaje</p>
            <h1>
              {vehicles.length ? "Tus vehículos" : "Agregá tu primer vehículo"}
            </h1>
            <p>
              {user
                ? `${user.name}, usaremos estos datos para priorizar repuestos compatibles.`
                : "Registrá un vehículo para personalizar los resultados."}
            </p>
          </div>
          <span>
            <CarFront size={32} />
          </span>
        </div>
        <section className="market-overview">
          <div>
            <strong>{vehicleCatalog.length}</strong>
            <span>marcas</span>
          </div>
          <div>
            <strong>{vehicleModelCount}</strong>
            <span>modelos actuales y usados</span>
          </div>
          <p>
            Catálogo orientado al mercado paraguayo, con líneas de
            representación, pickups, utilitarios y usados japoneses frecuentes.
          </p>
        </section>
        <div className="garage-layout">
          <section className="vehicle-form-card">
            <div className="step-line">
              <span>1</span>
              <div>
                <strong>Identificá el vehículo</strong>
                <small>La versión y el motor mejoran la precisión.</small>
              </div>
            </div>
            <form className="vehicle-form" onSubmit={saveVehicle}>
              <label>
                Marca
                <select
                  value={make}
                  onChange={(e) => {
                    setMake(e.target.value);
                    setModel("");
                    setVersion("");
                    setEngine("");
                  }}
                >
                  <option value="">Seleccioná una marca</option>
                  {vehicleCatalog.map((group) => (
                    <option key={group.name} value={group.name}>
                      {group.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Modelo
                <select
                  value={model}
                  onChange={(e) => {
                    setModel(e.target.value);
                    setVersion("");
                    setEngine("");
                  }}
                  disabled={!make}
                >
                  <option value="">Seleccioná un modelo</option>
                  {selectedMake && (
                    <>
                      <optgroup label="Línea actual / reciente">
                        {selectedMake.current.map((x) => (
                          <option key={`current-${x}`}>{x}</option>
                        ))}
                      </optgroup>
                      {selectedMake.used.length > 0 && (
                        <optgroup label="Parque usado y versiones anteriores">
                          {selectedMake.used.map((x) => (
                            <option key={`used-${x}`}>{x}</option>
                          ))}
                        </optgroup>
                      )}
                    </>
                  )}
                </select>
              </label>
              <label>
                Año
                <select value={year} onChange={(e) => setYear(e.target.value)}>
                  <option value="">Seleccioná el año</option>
                  {allVehicleYears.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label>
                Versión
                <select
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  disabled={!model}
                >
                  <option value="">Seleccioná o indicá que no sabés</option>
                  {model &&
                    getVersionOptions(model).map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                </select>
              </label>
              <label className="full">
                Motor
                <select
                  value={engine}
                  onChange={(e) => setEngine(e.target.value)}
                  disabled={!model}
                >
                  <option value="">Seleccioná el motor</option>
                  {model &&
                    getEngineOptions(model).map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                </select>
              </label>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button type="submit">
                <Plus size={18} />
                Guardar vehículo
              </button>
            </form>
            <p className="catalog-warning">
              <ShieldCheck size={16} />
              El catálogo ayuda a identificar el vehículo; una compatibilidad de
              repuesto solamente se marca como verificada cuando existe respaldo
              técnico específico.
            </p>
          </section>
          <aside className="garage-list">
            <div className="garage-list-head">
              <strong>Vehículos guardados</strong>
              <span>{vehicles.length}</span>
            </div>
            {vehicles.length ? (
              vehicles.map((vehicle) => (
                <article className="saved-vehicle" key={vehicle.id}>
                  <span>
                    <CarFront size={25} />
                  </span>
                  <div>
                    <strong>
                      {vehicle.make} {vehicle.model} {vehicle.year}
                    </strong>
                    <p>
                      {[vehicle.version, vehicle.engine]
                        .filter(Boolean)
                        .join(" · ") || "Versión pendiente"}
                    </p>
                    {vehicle.primary && (
                      <small>
                        <Check size={12} />
                        Predeterminado
                      </small>
                    )}
                  </div>
                  <a href={`/buscar?q=${vehicle.make}+${vehicle.model}`}>
                    Buscar repuestos
                  </a>
                </article>
              ))
            ) : (
              <div className="garage-empty">
                <CarFront size={32} />
                <p>Tu garaje está vacío.</p>
                <small>Completá el formulario para empezar.</small>
              </div>
            )}
            <div className="market-notes">
              <strong>Lectura del mercado</strong>
              {marketNotes.map((note) => (
                <p key={note}>
                  <Check size={13} />
                  {note}
                </p>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

/** Portada de la cuenta con accesos a pedidos, datos, seguridad y garaje. */
function AccountPage({ user }: { user: DemoUser | null }) {
  const [vehicles, setVehicles] = useState<DemoVehicle[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => setVehicles(getVehicles()), 0);
    return () => clearTimeout(timer);
  }, []);
  return (
    <main className="account-page">
      <div className="shell">
        <p className="breadcrumbs">
          <a href="/">Inicio</a> / Mi cuenta
        </p>
        <div className="account-welcome">
          <div>
            <p className="section-kicker">Mi cuenta</p>
            <h1>Hola, {user?.name.split(" ")[0] || "visitante"}</h1>
            <p>Administrá tus vehículos, pedidos y preferencias.</p>
          </div>
          <span>
            <UserRound size={29} />
          </span>
        </div>
        <div className="account-grid">
          <a href="/mi-cuenta/vehiculos">
            <CarFront />
            <strong>Mis vehículos</strong>
            <span>
              {vehicles.length
                ? `${vehicles.length} vehículo(s) guardado(s)`
                : "Agregá tu primer vehículo"}
            </span>
          </a>
          <a href="/mi-cuenta/ordenes">
            <ShoppingCart />
            <strong>Mis órdenes</strong>
            <span>2 compras en curso</span>
          </a>
          <a href="/buscar?favoritos=1">
            <Heart />
            <strong>Favoritos</strong>
            <span>6 repuestos guardados</span>
          </a>
          <a href="/mi-cuenta/cotizaciones">
            <BadgeCheck />
            <strong>Cotizaciones</strong>
            <span>1 oferta nueva</span>
          </a>
        </div>
      </div>
    </main>
  );
}

/** Contenido demostrativo de las subsecciones de la cuenta. */
function AccountSectionPage({ section }: { section: string }) {
  const orders = [
    ["#MMP-0402", "Kit de pastillas Akebono", "Preparando", "Gs. 453.000"],
    ["#MMP-0388", "Filtro de aceite Denso", "Entregada", "Gs. 68.000"],
  ];
  if (section === "ordenes") {
    return (
      <main className="account-page">
        <div className="shell">
          <p className="breadcrumbs">
            <a href="/">Inicio</a> / <a href="/mi-cuenta">Mi cuenta</a> /
            Órdenes
          </p>
          <div className="account-section-head">
            <div>
              <p className="section-kicker">Mi cuenta</p>
              <h1>Mis órdenes</h1>
              <p>Seguimiento de tus compras de demostración.</p>
            </div>
            <ShoppingCart size={30} />
          </div>
          <div className="account-order-list">
            {orders.map((order) => (
              <article key={order[0]}>
                <ReceiptText size={20} />
                <div>
                  <strong>
                    {order[0]} · {order[1]}
                  </strong>
                  <span>{order[2]}</span>
                </div>
                <strong>{order[3]}</strong>
              </article>
            ))}
          </div>
        </div>
      </main>
    );
  }
  if (section === "cotizaciones") {
    return (
      <main className="account-page">
        <div className="shell">
          <p className="breadcrumbs">
            <a href="/">Inicio</a> / <a href="/mi-cuenta">Mi cuenta</a> /
            Cotizaciones
          </p>
          <div className="account-section-head">
            <div>
              <p className="section-kicker">Mi cuenta</p>
              <h1>Cotizaciones</h1>
              <p>Compará respuestas de vendedores antes de comprar.</p>
            </div>
            <BadgeCheck size={30} />
          </div>
          <div className="empty-state">
            <BadgeCheck size={34} />
            <h2>No hay cotizaciones pendientes</h2>
            <p>Solicitá una desde el detalle de cualquier repuesto.</p>
            <a href="/buscar">Explorar repuestos</a>
          </div>
        </div>
      </main>
    );
  }
  return <NotFound />;
}

/** Estado de ruta inexistente con regreso seguro al inicio. */
function NotFound() {
  return (
    <main className="result-page">
      <div className="result-card">
        <X size={40} />
        <h1>Página no encontrada</h1>
        <p>La sección que buscás no está disponible.</p>
        <a href="/">Volver al inicio</a>
      </div>
    </main>
  );
}
