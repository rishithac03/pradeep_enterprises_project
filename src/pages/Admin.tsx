import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { Printer, RotateCcw, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { api } from "../services/api";
import { Product, Order } from "../types";
import { contactInfo } from "../constants/contactInfo";

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function OrderPrintDocument({ order }: { order: Order }) {
  return createPortal(
    <section className="print-document" aria-label="Print document">
      <header className="print-document-header">
        <div>
          <h1>Pradeep Enterprises</h1>
          <p>{contactInfo.address}</p>
          <p>{contactInfo.phone} · {contactInfo.email}</p>
        </div>
        <div className="print-document-title">
          <span>{order.type === "quotation" ? "QUOTATION REQUEST" : "PRO FORMA INVOICE"}</span>
          <b>{order.id}</b>
        </div>
      </header>

      <div className="print-document-meta">
        <div>
          <span>{order.type === "quotation" ? "Requested on" : "Order date"}</span>
          <b>
            {new Date(order.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </b>
        </div>
        <div>
          <span>Status</span>
          <b>{order.status}</b>
        </div>
        {order.type !== "quotation" && order.paymentMethod && (
          <div>
            <span>Payment method</span>
            <b>{order.paymentMethod}</b>
          </div>
        )}
      </div>

      <section className="print-document-customer">
        <div>
          <h2>{order.type === "quotation" ? "Requested by" : "Billed to"}</h2>
          <b>{order.businessName || order.customerName}</b>
          <p>{order.customerName}</p>
          {order.customerEmail && <p>{order.customerEmail}</p>}
          {order.customerPhone && <p>{order.customerPhone}</p>}
        </div>
        <div>
          <h2>{order.type === "quotation" ? "Requested delivery address" : "Ship to"}</h2>
          <p>{order.deliveryAddress}</p>
        </div>
      </section>

      <table className="print-document-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Description</th>
            <th>Quantity</th>
            <th>Unit price</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, index) => (
            <tr key={`${order.id}-${item.productId}-${index}`}>
              <td>{index + 1}</td>
              <td>{item.name}</td>
              <td>{item.quantity}</td>
              <td>{formatCurrency(item.price)}</td>
              <td>{formatCurrency(item.price * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="print-document-total">
        <span>{order.type === "quotation" ? "Estimated subtotal" : "Subtotal"}</span>
        <b>{formatCurrency(order.total)}</b>
      </div>
      <p className="print-document-note">
        {order.type === "quotation"
          ? "This is a quotation request, not a confirmed offer. Final prices, applicable taxes and delivery charges, if any, are subject to distributor confirmation."
          : "This pro forma invoice is not a GST tax invoice. Applicable taxes and delivery charges, if any, will be confirmed by the distributor."}
      </p>
      <footer className="print-document-footer">
        Thank you for your business. Please contact us if you have any questions.
      </footer>
    </section>,
    document.body,
  );
}

export function AdminDashboard() {
  const [p, S] = useState<Product[]>([]),
    [o, O] = useState<Order[]>([]);
  useEffect(() => {
    api.get("/products").then((r) => S(r.data));
    api.get("/orders").then((r) => O(r.data));
  }, []);
  const units = p.reduce(
      (s, x) => s + x.batches.reduce((a, b) => a + b.quantity, 0),
      0,
    ),
    revenue = o
      .filter((x) => x.status !== "Cancelled" && x.type !== "quotation")
      .reduce((s, x) => s + x.total, 0),
    low = p.filter(
      (x) => x.batches.reduce((a, b) => a + b.quantity, 0) <= x.reorderLevel,
    ).length,
    near = p
      .flatMap((x) =>
        x.batches.map((b) => ({
          b,
          days: Math.ceil(
            (new Date(b.expiryDate).getTime() - Date.now()) / 86400000,
          ),
        })),
      )
      .filter((x) => x.days <= 90).length;
  return (
    <>
      <p className="eyebrow">OVERVIEW / OPERATIONS</p>
      <h1 className="heading">Admin dashboard</h1>
      <p className="muted">
        Monitor orders, catalogue performance and batch-level inventory.
      </p>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
        {[
          ["Total products", p.length],
          ["Stock units", units],
          ["Orders", o.filter((order) => order.type !== "quotation").length],
          ["Quotations", o.filter((order) => order.type === "quotation").length],
          ["Order value", `₹${revenue.toLocaleString("en-IN")}`],
        ].map(([k, v]) => (
          <div className="stat">
            <p>{k}</p>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-4 gap-4 mt-4">
        <Link to="/admin/orders" className="quick">
          <span className="text-xs text-slate-400 block mb-2">
            ORDER MANAGEMENT
          </span>
          Review {o.filter((order) => order.type !== "quotation").length} orders →
        </Link>
        <Link to="/admin/quotations" className="quick">
          <span className="text-xs text-slate-400 block mb-2">
            QUOTATION MANAGEMENT
          </span>
          Review {o.filter((order) => order.type === "quotation").length} quotations →
        </Link>
        <Link to="/admin/notifications" className="quick">
          <span className="text-xs text-slate-400 block mb-2">
            INVENTORY ALERTS
          </span>
          {low} low-stock · {near} near-expiry →
        </Link>
        <Link to="/admin/products" className="quick">
          <span className="text-xs text-slate-400 block mb-2">
            CATALOGUE HEALTH
          </span>
          {p.length} active product records · Manage catalogue →
        </Link>
      </div>
      <section className="bg-white border border-slate-100 rounded-2xl p-5 mt-7">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="eyebrow">LATEST ACTIVITY</p>
            <h2 className="font-bold text-xl mt-1">Recent orders</h2>
          </div>
          <Link to="/admin/orders" className="text-sm text-teal font-bold">
            All orders →
          </Link>
        </div>
        {o.filter((order) => order.type !== "quotation").slice(0, 5).length ? (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {o.filter((order) => order.type !== "quotation").slice(0, 5).map((x) => (
                  <tr key={x.id}>
                    <td>{x.id}</td>
                    <td>{x.customerName}</td>
                    <td>{new Date(x.createdAt).toLocaleDateString()}</td>
                    <td>₹{x.total}</td>
                    <td>{x.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500 py-5">
            New customer orders will appear here.
          </p>
        )}
      </section>
    </>
  );
}
export function AdminProducts() {
  const [items, setItems] = useState<Product[]>([]),
    [editing, setEditing] = useState<Product | null>(null),
    [formOpen, setFormOpen] = useState(false),
    [description, setDescription] = useState(""),
    [image, setImage] = useState(""),
    [imagePreviewError, setImagePreviewError] = useState(false),
    [prescriptionRequired, setPrescriptionRequired] = useState(false),
    [name, setName] = useState(""),
    [brand, setBrand] = useState(""),
    [composition, setComposition] = useState(""),
    [category, setCategory] = useState("General"),
    [manufacturer, setManufacturer] = useState(""),
    [form, setForm] = useState("Tablet"),
    [strength, setStrength] = useState(""),
    [packSize, setPackSize] = useState("10 tablets / strip"),
    [mrp, setMrp] = useState("50"),
    [price, setPrice] = useState("35"),
    [stock, setStock] = useState("100"),
    [reorder, setReorder] = useState("30"),
    [batchNo, setBatchNo] = useState(""),
    [mfgDate, setMfgDate] = useState(new Date().toISOString().slice(0, 10)),
    [expiry, setExpiry] = useState("2027-12-31"),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false);
  async function load() {
    try {
      setItems((await api.get<Product[]>("/products")).data);
      setError("");
    } catch {
      setError("Could not load products. Please try again.");
    }
  }
  useEffect(() => {
    load();
  }, []);
  function reset() {
    setEditing(null);
    setFormOpen(false);
    setDescription("");
    setImage("");
    setImagePreviewError(false);
    setPrescriptionRequired(false);
    setName("");
    setBrand("");
    setComposition("");
    setCategory("General");
    setManufacturer("");
    setForm("Tablet");
    setStrength("");
    setPackSize("10 tablets / strip");
    setMrp("50");
    setPrice("35");
    setStock("100");
    setReorder("30");
    setBatchNo("");
    setMfgDate(new Date().toISOString().slice(0, 10));
    setExpiry("2027-12-31");
  }
  function edit(p: Product) {
    setEditing(p);
    setFormOpen(true);
    setDescription(p.description);
    setImage(p.image);
    setImagePreviewError(false);
    setPrescriptionRequired(p.prescriptionRequired);
    setName(p.name);
    setBrand(p.brand);
    setComposition(p.composition);
    setCategory(p.category);
    setManufacturer(p.manufacturer);
    setForm(p.form);
    setStrength(p.strength);
    setPackSize(p.packSize);
    setMrp(String(p.mrp));
    setPrice(String(p.price));
    setStock(String(p.batches[0]?.quantity || 0));
    setReorder(String(p.reorderLevel));
    setBatchNo(p.batches[0]?.batchNo || "");
    setMfgDate(p.batches[0]?.mfgDate || "");
    setExpiry(p.batches[0]?.expiryDate || "2027-12-31");
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const data: Product = {
      id: editing?.id || `P${Date.now()}`,
      name,
      brand,
      composition,
      category,
      manufacturer,
      form,
      strength,
      packSize,
      mrp: +mrp,
      price: +price,
      description,
      prescriptionRequired,
      image,
      reorderLevel: +reorder,
      batches: editing?.batches?.length
        ? editing.batches.map((b, i) =>
            i === 0
              ? {
                  ...b,
                  batchNo,
                  mfgDate,
                  expiryDate: expiry,
                  quantity: +stock,
                }
              : b,
          )
        : [
            {
              batchNo: batchNo || `B${Date.now()}`,
              mfgDate,
              expiryDate: expiry,
              quantity: +stock,
            },
          ],
    };
    try {
      if (editing) await api.put(`/products/${editing.id}`, data);
      else await api.post("/products", data);
      reset();
      await load();
    } catch {
      setError("Could not save product. Please check the details and try again.");
    } finally {
      setSaving(false);
    }
  }
  async function del(id: string) {
    if (confirm("Delete this product?")) {
      try {
        await api.delete(`/products/${id}`);
        await load();
      } catch {
        setError("Could not delete product. Please try again.");
      }
    }
  }
  return (
    <>
      <p className="eyebrow">CATALOGUE CONTROL</p>
      <div className="flex items-center justify-between gap-3">
        <h1 className="heading">Product management</h1>
        {!formOpen && (
          <button
            type="button"
            className="primary shrink-0"
            onClick={() => {
              reset();
              setFormOpen(true);
            }}
          >
            Add product
          </button>
        )}
      </div>
      <p className="muted mb-5">
        Add, edit, update and remove medicines, including product images and batch records.
      </p>
      {error && <p className="text-sm text-red-600 mb-4" role="alert">{error}</p>}
      {formOpen && (
      <div
        className="admin-product-modal-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-product-form-title"
      >
      <form onSubmit={save} className="admin-product-form bg-white rounded-2xl p-4">
        <div className="flex items-start justify-between gap-4 mb-1">
          <h2 id="admin-product-form-title" className="font-bold text-lg">
            {editing ? "Edit product" : "Add new product"}
          </h2>
          <button
            type="button"
            className="secondary !p-2"
            aria-label="Close product form"
            onClick={reset}
          >
            <X size={17} />
          </button>
        </div>
        <p className="text-sm text-slate-500 mb-5">Enter complete product information and the first inventory batch.</p>
        <div className="admin-product-form-grid">

          <label className="admin-product-field">
            Product name
            <input required className="field mt-1" value={name} onChange={e => setName(e.target.value)} />
          </label>
          <label className="admin-product-field">
            Brand
            <input required className="field mt-1" value={brand} onChange={e => setBrand(e.target.value)} />
          </label>
          <label className="admin-product-field">
            Category
            <input required className="field mt-1" value={category} onChange={e => setCategory(e.target.value)} />
          </label>
          <label className="admin-product-field">
            Composition
            <input required className="field mt-1" value={composition} onChange={e => setComposition(e.target.value)} />
          </label>
          <label className="admin-product-field">
            Manufacturer
            <input required className="field mt-1" value={manufacturer} onChange={e => setManufacturer(e.target.value)} />
          </label>
          <label className="admin-product-field">
            Dosage form
            <input required className="field mt-1" value={form} onChange={e => setForm(e.target.value)} />
          </label>
          <label className="admin-product-field">
            Strength
            <input required className="field mt-1" value={strength} onChange={e => setStrength(e.target.value)} />
          </label>
          <label className="admin-product-field">
            Pack size
            <input required className="field mt-1" value={packSize} onChange={e => setPackSize(e.target.value)} />
          </label>
          <label className="admin-product-field">
            MRP (₹)
            <input required type="number" min="0" step="0.01" className="field mt-1" value={mrp} onChange={e => setMrp(e.target.value)} />
          </label>
          <label className="admin-product-field">
            Selling price (₹)
            <input required type="number" min="0" step="0.01" className="field mt-1" value={price} onChange={e => setPrice(e.target.value)} />
          </label>
          <label className="admin-product-field">
            Batch number
            <input className="field mt-1" value={batchNo} onChange={e => setBatchNo(e.target.value)} placeholder="Generated if left blank" />
          </label>
          <label className="admin-product-field">
            Manufacturing date
            <input required type="date" className="field mt-1" value={mfgDate} onChange={e => setMfgDate(e.target.value)} />
          </label>
          <label className="admin-product-field">
            Batch expiry
            <input required type="date" className="field mt-1" value={expiry} onChange={e => setExpiry(e.target.value)} />
          </label>
          <label className="admin-product-field">
            First batch quantity
            <input required type="number" min="0" step="1" className="field mt-1" value={stock} onChange={e => setStock(e.target.value)} />
          </label>
          <label className="admin-product-field">
            Reorder level
            <input required type="number" min="0" step="1" className="field mt-1" value={reorder} onChange={e => setReorder(e.target.value)} />
          </label>
          <label className="admin-product-field admin-product-description-field">
            Product description
            <textarea required className="field mt-1" rows={2} value={description} onChange={e => setDescription(e.target.value)} />
          </label>
          <label className="admin-product-prescription">
            <input type="checkbox" checked={prescriptionRequired} onChange={e => setPrescriptionRequired(e.target.checked)} />
            Prescription required
          </label>
           <div className="admin-product-image-preview">
            <span>Product image</span>
            {imagePreviewError
              ? <span className="text-xs text-slate-400">Image could not be loaded.</span>
              : <img src={image} alt={name ? `Preview of ${name}` : "Product image preview"} onError={() => setImagePreviewError(true)} />}
          </div>
          <label className="admin-product-field admin-product-image-field">
            Product image URL
            <input required type="url" className="field mt-1" value={image} onChange={e => { setImage(e.target.value); setImagePreviewError(false); }} placeholder="https://example.com/product-image.jpg" />
          </label>
        </div>
        <div className="flex gap-2 mt-4">
          <button className="primary" disabled={saving}>
            {saving ? "Saving…" : editing ? "Update product" : "Add product"}
          </button>
          <button type="button" className="secondary" onClick={reset}>
            Cancel
          </button>
        </div>
      </form>
      </div>
      )}
      <div className="bg-white rounded-2xl p-5 overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Product</th>
              <th>Brand</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <>
                <tr key={p.id}>
                  <td><img className="admin-product-table-image" src={p.image} alt={`Product image for ${p.name}`} /></td>
                  <td>
                    <b>{p.name}</b>
                    <div className="text-xs text-slate-400">{p.category} · {p.form} · {p.strength}</div>
                    <div className="text-xs text-slate-500">{p.composition}</div>
                    <div className="text-xs text-slate-400">{p.description}</div>
                    {p.prescriptionRequired && <span className="text-xs text-amber-700">Prescription required</span>}
                  </td>
                  <td>
                    {p.brand}
                    <div className="text-xs text-slate-400">
                      {p.manufacturer}
                    </div>
                  </td>
                  <td>
                    ₹{p.price}
                    <div className="text-xs text-slate-400">MRP ₹{p.mrp}</div>
                  </td>
                  <td>{p.batches.reduce((s, b) => s + b.quantity, 0)}</td>
                  <td>
                    <button className="text-teal mr-3" onClick={() => edit(p)}>
                      Edit
                    </button>
                    <button className="text-red-600" onClick={() => del(p.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
                <tr key={`${p.id}-batches`}>
                  <td colSpan={6} className="!py-3 !bg-slate-50">
                    <div className="text-xs font-bold text-slate-600 mb-2">
                      BATCH DETAILS · {p.batches.length} RECORD(S)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {p.batches.map((b) => (
                        <div
                          key={b.batchNo}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                        >
                          <b>{b.batchNo}</b>
                          <span className="mx-2 text-slate-300">|</span>Mfg{" "}
                          {b.mfgDate}
                          <span className="mx-2 text-slate-300">
                            |
                          </span>Expiry {b.expiryDate}
                          <span className="mx-2 text-slate-300">|</span>
                          {b.quantity} units
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              </>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export function Notifications() {
  const [items, setItems] = useState<Product[]>([]);
  useEffect(() => {
    api.get("/products").then((r) => setItems(r.data));
  }, []);
  const now = new Date();
  const batches = items.flatMap((p) =>
    p.batches.map((b) => ({
      p,
      b,
      days: Math.ceil(
        (new Date(b.expiryDate).getTime() - now.getTime()) / 86400000,
      ),
    })),
  );
  const exp = batches
      .filter((x) => x.days <= 90)
      .sort((a, b) => a.days - b.days),
    low = items.filter(
      (p) => p.batches.reduce((s, b) => s + b.quantity, 0) <= p.reorderLevel,
    );
  return (
    <>
      <h1 className="heading mb-6">Inventory notifications</h1>
      <div className="grid md:grid-cols-2 gap-5">
        <section className="bg-white rounded-2xl p-5">
          <h2 className="font-bold text-lg mb-1">Near-expiry batches</h2>
          <p className="text-sm text-slate-500 mb-4">
            Expiry within 90 days, including already expired batches.
          </p>
          {exp.length ? (
            exp.map((x) => (
              <div className="alert-row">
                <b>{x.p.name}</b>
                <p className="text-xs text-slate-500">
                  Batch {x.b.batchNo} · {x.b.expiryDate} · {x.b.quantity} units
                </p>
                <span
                  className={x.days < 0 ? "text-red-600" : "text-amber-700"}
                >
                  {x.days < 0
                    ? `Expired ${Math.abs(x.days)} days ago`
                    : `${x.days} days remaining`}
                </span>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">No near-expiry batches.</p>
          )}
        </section>
        <section className="bg-white rounded-2xl p-5">
          <h2 className="font-bold text-lg mb-1">Low-stock alerts</h2>
          <p className="text-sm text-slate-500 mb-4">
            Products at or below their reorder level.
          </p>
          {low.length ? (
            low.map((p) => (
              <div className="alert-row">
                <b>{p.name}</b>
                <p className="text-xs text-slate-500">
                  Available: {p.batches.reduce((s, b) => s + b.quantity, 0)} ·
                  Reorder level: {p.reorderLevel}
                </p>
                <span className="text-red-600">Restock required</span>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">No low-stock products.</p>
          )}
        </section>
      </div>
    </>
  );
}
function AdminSales({ quotationsOnly }: { quotationsOnly: boolean }) {
  const [orders, setOrders] = useState<Order[]>([]),
    [expanded, setExpanded] = useState<string | null>(null),
    [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  const visibleOrders = orders.filter((order) =>
    quotationsOnly ? order.type === "quotation" : order.type !== "quotation",
  );
  async function load() {
    setOrders((await api.get("/orders")).data);
  }
  useEffect(() => {
    load();
  }, []);
  async function update(o: Order, status: string) {
    await api.patch(`/orders/${o.id}`, { status });
    load();
  }
  useEffect(() => {
    if (!printingOrder) return;

    const timer = window.setTimeout(() => window.print(), 100);
    const clearPrintingOrder = () => setPrintingOrder(null);
    window.addEventListener("afterprint", clearPrintingOrder);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", clearPrintingOrder);
    };
  }, [printingOrder]);
  return (
    <>
      <p className="eyebrow">{quotationsOnly ? "SALES / QUOTATIONS" : "SALES / FULFILMENT"}</p>
      <h1 className="heading mb-2">{quotationsOnly ? "Customer quotations" : "Customer orders"}</h1>
      <p className="muted mb-6">
        {quotationsOnly
          ? "Review quotation requests, customer details and requested estimates."
          : "Review order items, customer details, delivery address and fulfilment status."}
      </p>
      <div className="bg-white rounded-2xl p-5 overflow-x-auto border border-slate-100">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update</th>
              <th>Details</th>
              <th>Print</th>
            </tr>
          </thead>
          <tbody>
            {visibleOrders.map((o) => (
              <>
                <tr key={o.id}>
                  <td>
                    <b>{o.id}</b>
                  </td>
                  <td>{o.customerName}</td>
                  <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>₹{o.total}</td>
                  <td>
                    <span className="pill">{o.status}</span>
                  </td>
                  <td>
                    <select
                      className="field !mb-0"
                      value={o.status}
                      onChange={(e) => update(o, e.target.value)}
                    >
                      {(o.type === "quotation"
                        ? ["Quotation requested", "Quoted", "Closed"]
                        : [
                            "Placed",
                            "Confirmed",
                            "Packed",
                            "Dispatched",
                            "Delivered",
                            "Cancelled",
                          ]
                      ).map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      className="text-teal font-bold text-xs"
                      onClick={() =>
                        setExpanded(expanded === o.id ? null : o.id)
                      }
                    >
                      {expanded === o.id ? "Hide" : "View"} details
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="secondary !px-2 !py-1 text-xs inline-flex items-center gap-1"
                      onClick={() => setPrintingOrder(o)}
                    >
                      <Printer size={14} />
                      {quotationsOnly ? "Print quote" : "Print invoice"}
                    </button>
                  </td>
                </tr>
                {expanded === o.id && (
                  <tr key={`${o.id}-details`}>
                    <td colSpan={8} className="!bg-slate-50 !whitespace-normal">
                      <div className="grid md:grid-cols-2 gap-5">
                        <div>
                          <b className="text-sm">Ordered products</b>
                          {o.items.map((i, n) => (
                            <div
                              key={n}
                              className="flex justify-between gap-3 py-2 border-b border-slate-200 text-xs"
                            >
                              <span>
                                {i.name} × {i.quantity}
                              </span>
                              <b>₹{i.price * i.quantity}</b>
                            </div>
                          ))}
                        </div>
                        <div>
                          <b className="text-sm">
                            {o.type === "quotation" ? "Quotation details" : "Delivery information"}
                          </b>
                          <p className="text-xs text-slate-500 mt-2">
                            {o.businessName || o.customerName} · {o.customerName}
                          </p>
                          {o.customerEmail && (
                            <p className="text-xs text-slate-500 mt-1">
                              {o.customerEmail}
                              {o.customerPhone ? ` · ${o.customerPhone}` : ""}
                            </p>
                          )}
                          <p className="text-xs text-slate-500 mt-1">
                            {o.deliveryAddress}
                          </p>
                          {o.paymentMethod && (
                            <p className="text-xs text-slate-500 mt-2">
                              Payment method: <b className="text-ink">{o.paymentMethod}</b>
                            </p>
                          )}
                          <p className="text-xs text-slate-500 mt-3">
                            {o.type === "quotation" ? "Requested estimate:" : "Order total:"}{" "}
                            <b className="text-ink">₹{o.total}</b>
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
        {!visibleOrders.length && (
          <p className="text-slate-500 text-sm py-5">
            {quotationsOnly ? "No quotations yet." : "No orders yet."}
          </p>
        )}
      </div>
      {printingOrder && <OrderPrintDocument order={printingOrder} />}
    </>
  );
}

export function AdminOrders() {
  return <AdminSales quotationsOnly={false} />;
}

export function AdminQuotations() {
  return <AdminSales quotationsOnly />;
}

export function MyOrders() {
  const [orders, setOrders] = useState<Order[]>([]),
    [error, setError] = useState(""),
    [reorderingId, setReorderingId] = useState<string | null>(null),
    [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  const { user, replaceCart, notify } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/orders?customerId=${user?.id}`)
      .then((r) => setOrders(r.data))
      .catch(() => setError("Could not load your orders. Please try again."));
  }, [user]);

  useEffect(() => {
    if (!printingOrder) return;

    const timer = window.setTimeout(() => window.print(), 100);
    const clearPrintingOrder = () => setPrintingOrder(null);
    window.addEventListener("afterprint", clearPrintingOrder);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", clearPrintingOrder);
    };
  }, [printingOrder]);

  async function reorder(order: Order) {
    setError("");
    setReorderingId(order.id);

    try {
      const { data: products } = await api.get<Product[]>("/products");
      const productsById = new Map(products.map((product) => [product.id, product]));
      const cartItems = order.items.map((item) => {
        const product = productsById.get(item.productId);
        if (!product) {
          throw new Error(
            `${item.name} is no longer available in the catalogue. This order could not be reordered.`,
          );
        }

        return { product, quantity: item.quantity };
      });

      replaceCart(cartItems);
      notify("Previous order added to your cart. Review stock and pricing before checkout.");
      navigate("/cart");
    } catch (reorderError) {
      setError(
        reorderError instanceof Error
          ? reorderError.message
          : "Could not reorder this order. Please try again.",
      );
    } finally {
      setReorderingId(null);
    }
  }

  return (
    <>
      <p className="eyebrow">ORDER HISTORY</p>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="heading">Your orders &amp; quotes</h1>
          <p className="muted">Track fulfilment and review the details of each request.</p>
        </div>
        <Link to="/catalogue" className="secondary">
          Browse catalogue
        </Link>
      </div>
      {error && <p className="text-sm text-red-600 mb-4" role="alert">{error}</p>}
      <div className="order-history-list">
        {orders.map((o) => (
          <article className="order-history-card" key={o.id}>
            <header className="order-history-header">
              <div>
                <span className={`order-type-badge ${o.type === "quotation" ? "quote" : ""}`}>
                  {o.type === "quotation" ? "Quotation request" : "Order"}
                </span>
                <b className="order-history-id">{o.id}</b>
                <span className="order-history-date">
                  {new Date(o.createdAt).toLocaleString()}
                </span>
              </div>
              <span className="pill">{o.status}</span>
            </header>
            <div className="order-history-print-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setPrintingOrder(o)}
              >
                <Printer size={15} />
                {o.type === "quotation" ? "Print quotation" : "Print invoice"}
              </button>
            </div>
            <div className="order-history-items">
              {o.items.map((item, index) => (
                <div className="order-history-item" key={`${o.id}-${item.productId}-${index}`}>
                  <div>
                    <b>{item.name}</b>
                    <span>{item.quantity} × ₹{item.price.toLocaleString("en-IN")}</span>
                  </div>
                  <b>₹{(item.quantity * item.price).toLocaleString("en-IN")}</b>
                </div>
              ))}
            </div>
            <div className="order-history-details">
              <div>
                <span>Deliver to</span>
                <b>{o.businessName || o.customerName}</b>
                <p>{o.deliveryAddress}</p>
              </div>
              {o.type !== "quotation" && (
                <div>
                  <span>Payment method</span>
                  <b>{o.paymentMethod || "Payment method not recorded"}</b>
                  {o.paymentMethod === "Bank transfer" && (
                    <p>Payment details will be shared after order confirmation.</p>
                  )}
                </div>
              )}
              <div className="order-history-total">
                <span>{o.type === "quotation" ? "Requested estimate" : "Order subtotal"}</span>
                <b>₹{o.total.toLocaleString("en-IN")}</b>
                <small>Taxes and delivery, if applicable, are confirmed by the distributor.</small>
              </div>
            </div>
            {o.type !== "quotation" && (
              <button
                type="button"
                className="secondary mt-4"
                disabled={reorderingId !== null}
                onClick={() => reorder(o)}
              >
                <RotateCcw size={15} />
                {reorderingId === o.id ? "Preparing order..." : "Reorder"}
              </button>
            )}
          </article>
        ))}
        {!error && !orders.length && (
          <div className="empty">
            You haven&apos;t placed an order or requested a quote yet.{" "}
            <Link to="/catalogue" className="text-teal font-bold">Explore the catalogue</Link>
          </div>
        )}
      </div>
      {printingOrder && <OrderPrintDocument order={printingOrder} />}
    </>
  );
}
