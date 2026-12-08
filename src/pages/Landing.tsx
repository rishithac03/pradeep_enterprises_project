import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Search,
  ShoppingCart,
  ShieldCheck,
  Truck,
  PackageCheck,
  Pill,
  FlaskConical,
  Syringe,
  HeartPulse,
  Stethoscope,
  Eye,
  Droplets,
  Baby,
  HandHeart,
  Microscope,
  Plus,
  ArrowUpRight,
  LogOut,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { api } from "../services/api";
import { Product } from "../types";
import { useApp } from "../context/AppContext";
import { contactInfo } from "../constants/contactInfo";
const categories = [
  ["Pharmaceutical Tablets", Pill],
  ["Syrups", FlaskConical],
  ["Injections", Syringe],
  ["JMS PVC Infusion Set", Syringe],
  ["Antibiotics", Microscope],
  ["Vitamins", HeartPulse],
  ["Dermatology", Droplets],
  ["Ophthalmic Items", Eye],
  ["Binomag Loupe", Search],
  ["Intraocular lens", Eye],
  ["Eye Drops", Droplets],
  ["Dental Care", Stethoscope],
  ["Baby Care", Baby],
  ["Surgical", Stethoscope],
  ["Medical Devices", Plus],
  ["Personal Care", HandHeart],
  ["Hand Rub and Disinfectant", HandHeart],
  ["Hospital Staff Disposables", ShieldCheck],
] as const;
export default function Landing() {
  const [items, setItems] = useState<Product[]>([]),
    [q, setQ] = useState(""),
    [category, setCategory] = useState("All"),
    [manufacturer, setManufacturer] = useState("All"),
    [form, setForm] = useState("All"),
    [availability, setAvailability] = useState("All"),
    [currentPage, setCurrentPage] = useState(1);
  const { user, addToCart, logout, notify } = useApp();
  const nav = useNavigate();
  const productsPerPage = 15;
  useEffect(() => {
    api
      .get("/products")
      .then((r) => setItems(r.data))
      .catch(() => setItems([]));
  }, []);
  const manufacturers = [
    "All",
    ...Array.from(new Set(items.map((p) => p.manufacturer))),
  ];
  const forms = ["All", ...Array.from(new Set(items.map((p) => p.form)))];
  const filtered = useMemo(() => {
    return items.filter((product) => {
      const stock = product.batches.reduce(
        (total, batch) => total + batch.quantity,
        0,
      );
      const matchesAvailability =
        availability === "All" ||
        (availability === "In stock"
          ? stock > 0
          : availability === "Low stock"
            ? stock > 0 && stock <= product.reorderLevel
            : stock === 0);

      return (
        `${product.name} ${product.brand} ${product.composition} ${product.manufacturer}`
          .toLowerCase()
          .includes(q.toLowerCase()) &&
        (category === "All" || product.category === category) &&
        (manufacturer === "All" || product.manufacturer === manufacturer) &&
        (form === "All" || product.form === form) &&
        matchesAvailability
      );
    });
  }, [
    items,
    q,
    category,
    manufacturer,
    form,
    availability,
  ]);
  const totalPages = Math.ceil(filtered.length / productsPerPage);
  const paginatedProducts = filtered.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [q, category, manufacturer, form, availability]);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  function add(p: Product) {
    if (!user) {
      nav("/login", { state: { addProductId: p.id, addQuantity: 1 } });
      return;
    }
    addToCart(p);
    notify("Added to cart successfully.");
  }
  function selectCatalogueCategory(nextCategory: string) {
    setCategory(nextCategory);
    document
      .getElementById("catalogue")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="min-h-screen bg-white text-ink">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-100">
        <div className="page-gutter flex min-h-16 items-center justify-between gap-4">
          <Link to="/" className="shrink-0 font-extrabold text-xl tracking-tight">
            <span className="text-teal">＋</span> Pradeep
            <span className="text-teal">Enterprises</span>
          </Link>
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a href="#categories" className="hover:text-teal">Categories</a>
            <a href="#catalogue" className="hover:text-teal">Catalogue</a>
            <a href="#why-us" className="hover:text-teal">About</a>
            <Link to="/contact" className="hover:text-teal">Contact</Link>
          </nav>
          <div className="flex items-center gap-2">
            {user?.role === "customer" ? (
              <>
                <Link
                  to="/my-orders"
                  className="hidden md:inline text-sm font-semibold text-slate-600"
                >
                  My orders
                </Link>
                <Link to="/cart" className="secondary !px-3 !py-2">
                  <ShoppingCart size={16} /> Cart
                </Link>
              </>
            ) : null}
            <Link
              to={
                user
                  ? user.role === "admin"
                    ? "/admin"
                    : "/catalogue"
                  : "/login"
              }
              className="primary !px-3 !py-2"
            >
              {user
                ? user.role === "admin"
                  ? "Dashboard"
                  : "Catalogue"
                : "Sign in"}
              <ArrowUpRight size={16} />
            </Link>
            {user && (
              <button
                onClick={() => {
                  logout();
                  nav("/");
                }}
                className="hidden sm:flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-teal"
              >
                <LogOut size={16} /> Logout
              </button>
            )}
          </div>
        </div>
      </header>
      <div className="home-contact-strip">
        <div className="page-gutter">
          <a href={`tel:${contactInfo.phoneLink}`}>
            <Phone size={13} />
            {contactInfo.phone}
          </a>
          <a href={`mailto:${contactInfo.email}`}>
            <Mail size={13} />
            {contactInfo.email}
          </a>
          <span>
            <MapPin size={13} />
            {contactInfo.address}
          </span>
        </div>
      </div>
      <section className="hero-wrap">
        <div className="page-gutter py-10 md:py-16 grid lg:grid-cols-[1.05fr_.95fr] gap-8 items-center">
          <div>
            {/* <div className="inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal/5 px-4 py-2 text-xs font-bold tracking-widest text-teal">
              <span className="w-2 h-2 rounded-full bg-teal" /> PHARMACEUTICAL
              DISTRIBUTION NETWORK
            </div> */}
            <h1 className="mt-6 text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-ink">
              Medicine sourcing,
              <br />
              <span className="text-teal">made simpler.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Explore a broad pharmaceutical catalogue, compare product
              information and place your wholesale orders through one dependable
              platform.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#catalogue" className="primary !px-6 !py-3">
                Explore catalogue <ArrowRight size={17} />
              </a>
              <Link to="/contact" className="secondary !px-6 !py-3">
                Contact us <ArrowUpRight size={17} />
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <ShieldCheck size={17} className="text-teal" /> Detailed product
                information
              </span>
              <span className="flex items-center gap-2">
                <PackageCheck size={17} className="text-teal" /> Batch-aware
                inventory
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-scene">
              <div className="hero-scene-halo" />
              <div className="hero-scene-orbit hero-scene-orbit-one" />
              <div className="hero-scene-orbit hero-scene-orbit-two" />
              <div className="hero-scene-spark hero-scene-spark-one" />
              <div className="hero-scene-spark hero-scene-spark-two" />
              <a
                href="#catalogue"
                className="hero-feature-card"
                aria-label="Browse pharmaceutical products"
              >
                <img
                  src="/images/pharmacy-essentials-shopping-cart.png"
                  alt="Shopping cart filled with pharmacy essentials"
                />
                <span className="hero-feature-shade" />
                <span className="hero-feature-topline">
                  {/* <span className="hero-live-dot" /> CURATED PHARMACY SUPPLY */}
                </span>
                <span className="hero-feature-caption">
                  <span>Trusted products<br />Dependable supply</span>
                  <span className="hero-feature-link">Explore catalogue <ArrowUpRight size={16} /></span>
                </span>
              </a>

              <div className="hero-info-card hero-stock-card">
                <span className="hero-info-icon"><ShieldCheck size={17} /></span>
                <span className="hero-info-copy">
                  <b>Verified batches</b>
                  <small>Clear expiry details</small>
                </span>
                <span className="hero-check-mark">✓</span>
              </div>

              <div className="hero-info-card hero-delivery-card">
                <span className="hero-delivery-icon"><PackageCheck size={19} /></span>
                <span className="hero-info-copy">
                  <small>ORDER WITH CONFIDENCE</small>
                  <b>Supply that stays in motion</b>
                </span>
                <ArrowRight className="hero-delivery-arrow" size={16} />
              </div>

              <div className="hero-medallion hero-medallion-pill" aria-hidden="true">
                <Pill size={24} />
              </div>
              <div className="hero-medallion hero-medallion-shield" aria-hidden="true">
                <ShieldCheck size={21} />
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="categories" className="page-gutter py-8">
        <div className="flex justify-between items-end gap-4 mb-7">
          <div>
            <p className="eyebrow">BROWSE BY NEED</p>
            <h2 className="text-3xl font-extrabold tracking-tight mt-2">
              Explore categories
            </h2>
            <p className="muted">
              Find the right product group and discover the catalogue.
            </p>
          </div>
          <a
            href="#catalogue"
            className="hidden sm:flex text-sm font-bold text-teal items-center gap-2"
          >
            View all products <ArrowRight size={16} />
          </a>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {categories.map(([name, Icon]) => (
            <button
              key={name}
              onClick={() => {
                setCategory(name);
                document
                  .getElementById("catalogue")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className={`category-tile ${category === name ? "category-active" : ""}`}
            >
              <span>
                <Icon size={23} />
              </span>
              <b>{name}</b>
              <small>
                Explore range <ArrowUpRight size={12} />
              </small>
            </button>
          ))}
        </div>
      </section>
      <section id="catalogue" className="bg-mist/70 border-y border-slate-100">
        <div className="page-gutter py-8">
          <div className="flex flex-wrap justify-between gap-3 items-end mb-4">
            <div>
              <p className="eyebrow">THE PRODUCT DIRECTORY</p>
              <h2 className="text-3xl font-extrabold tracking-tight mt-2">
                Browse the catalogue
              </h2>
              <p className="muted">
                Explore products freely. Sign in when you're ready to order.
              </p>
            </div>
            <span className="pill">{filtered.length} products</span>
          </div>
          <div className="catalog-layout">
            <aside className="filter-panel">
              <div className="flex justify-between items-center mb-3">
                <b>Categories</b>
                <button
                  onClick={() => {
                    setCategory("All");
                    setManufacturer("All");
                    setForm("All");
                    setAvailability("All");
                    setQ("");
                  }}
                  className="text-xs font-bold text-teal"
                >
                  Clear
                </button>
              </div>
              <div className="filter-options">
                <button
                  onClick={() => selectCatalogueCategory("All")}
                  className={category === "All" ? "filter-selected" : ""}
                >
                  All categories <span>{items.length}</span>
                </button>
                {Array.from(new Set(items.map((p) => p.category))).map((c) => (
                  <button
                    key={c}
                    onClick={() => selectCatalogueCategory(c)}
                    className={category === c ? "filter-selected" : ""}
                  >
                    {c}
                    <span>{items.filter((p) => p.category === c).length}</span>
                  </button>
                ))}
              </div>
            </aside>
            <div>
              <div className="catalog-toolbar">
                <div className="catalog-search">
                  <Search
                    className="absolute left-3 top-2.5 text-slate-400"
                    size={17}
                  />
                  <input
                    aria-label="Search products"
                    className="field !pl-10 !mb-0"
                    placeholder="Search name, brand, salt..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </div>
                <select
                  aria-label="Filter by manufacturer"
                  className="field !mb-0"
                  value={manufacturer}
                  onChange={(e) => setManufacturer(e.target.value)}
                >
                  {manufacturers.map((x) => (
                    <option key={x} value={x}>
                      {x === "All" ? "All manufacturers" : x}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by dosage form"
                  className="field !mb-0"
                  value={form}
                  onChange={(e) => setForm(e.target.value)}
                >
                  {forms.map((x) => (
                    <option key={x} value={x}>
                      {x === "All" ? "All dosage forms" : x}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by stock availability"
                  className="field !mb-0"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                >
                  <option value="All">Any availability</option>
                  <option value="In stock">In stock</option>
                  <option value="Low stock">Low stock</option>
                  <option value="Out of stock">Out of stock</option>
                </select>
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-slate-500">
                  Showing <b className="text-ink">{filtered.length}</b> products
                </span>
                <span className="text-xs text-slate-500">
                  Distributor catalogue
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 items-stretch">
                {paginatedProducts.map((p) => (
                  <article className="product-card catalogue-product-card" key={p.id}>
                    <Link to={`/product/${p.id}`}>
                      <img
                        src={p.image}
                        alt={`Illustrative product image for ${p.name}`}
                        className="product-image"
                      />
                      <div className="p-3 catalogue-product-content">
                        <div className="catalogue-product-meta flex justify-between gap-2">
                          <span className="eyebrow truncate">{p.category}</span>
                          {p.prescriptionRequired && (
                            <span className="text-[10px] text-amber-700">
                              Rx
                            </span>
                          )}
                        </div>
                        <h3 className="catalogue-product-name font-bold text-base text-ink mt-2">
                          {p.name}
                        </h3>
                        <p className="catalogue-product-brand text-xs text-slate-500 mt-1">
                          {p.brand} · {p.manufacturer}
                        </p>
                        <p className="catalogue-product-description text-xs text-slate-500 mt-2 line-clamp-2">
                          {p.composition} · {p.strength} · {p.packSize}
                        </p>
                        <div className="catalogue-product-price mt-3 flex items-end justify-between gap-2">
                          <div className="whitespace-nowrap">
                            <b className="text-lg text-ink">₹{p.price}</b>
                            <span className="line-through text-xs text-slate-400 ml-1">
                              ₹{p.mrp}
                            </span>
                          </div>
                          <span className="text-[11px] text-teal font-bold">
                            Details →
                          </span>
                        </div>
                      </div>
                    </Link>
                    <div className="catalogue-product-actions px-3 pb-3">
                      <button
                        className="secondary w-full"
                        onClick={() => add(p)}
                      >
                        <ShoppingCart size={15} /> Add to cart
                      </button>
                    </div>
                  </article>
                ))}
              </div>
              {totalPages > 1 && (
                <nav
                  className="flex flex-wrap justify-center items-center gap-2 mt-6"
                  aria-label="Home catalogue pages"
                >
                  <button
                    type="button"
                    className="secondary"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((page) => page - 1)}
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                    (page) => (
                      <button
                        key={page}
                        type="button"
                        className={page === currentPage ? "primary" : "secondary"}
                        aria-current={page === currentPage ? "page" : undefined}
                        aria-label={`Page ${page}`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ),
                  )}
                  <button
                    type="button"
                    className="secondary"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((page) => page + 1)}
                  >
                    Next
                  </button>
                </nav>
              )}
              {!filtered.length && (
                <div className="empty">
                  No products match these filters. Try changing your search.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <section id="why-us" className="page-gutter py-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="eyebrow">BUILT FOR BETTER PROCUREMENT</p>
          <h2 className="text-3xl font-extrabold tracking-tight mt-2">
            A more organised way to source medicines.
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4 mt-9">
          {[
            [
              ShieldCheck,
              "Clear product information",
              "Find composition, manufacturer, pack size and pricing in one consistent view.",
            ],
            [
              PackageCheck,
              "Batch-aware inventory",
              "Product availability is supported by batch-level stock and expiry information.",
            ],
            [
              Truck,
              "Simplified ordering",
              "Build a cart and submit orders through a straightforward customer workflow.",
            ],
          ].map(([I, t, d]: any) => (
            <div className="benefit-card">
              <I size={24} className="text-teal" />
              <h3 className="font-bold text-lg mt-4">{t}</h3>
              <p className="text-sm text-slate-500 leading-6 mt-2">{d}</p>
            </div>
          ))}
        </div>
      </section>
      <footer className="site-footer">
        <div className="page-gutter footer-grid">
          <div className="footer-brand">
            <Link to="/" className="text-xl font-extrabold tracking-tight">
              <span className="text-teal">＋</span> Pradeep
              <span className="text-teal">Enterprises</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-6 text-white/65">
              A pharmacy distribution demo catalogue for browsing products and
              placing wholesale orders.
            </p>
          </div>
          <div>
            <h3 className="footer-title">Explore</h3>
            <a href="#categories">Product categories</a>
            <a href="#catalogue">Medicine catalogue</a>
            <Link to="/login">Customer / admin login</Link>
          </div>
          <div>
            <h3 className="footer-title">Get in touch</h3>
            <Link to="/contact">Contact details and enquiries</Link>
          </div>
          <div>
            <h3 className="footer-title">Need assistance?</h3>
            <p className="text-sm leading-6 text-white/65">
              Contact us for product and order enquiries.
            </p>
            <Link className="footer-contact-link" to="/contact">
              Contact our team <ArrowRight size={15} />
            </Link>
          </div>
        </div>
        <div className="page-gutter footer-bottom">
          <span>© {new Date().getFullYear()} Pradeep Enterprises</span>
          <span>Pharmacy distribution catalogue</span>
        </div>
      </footer>
    </div>
  );
}
