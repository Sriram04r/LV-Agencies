import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, MapPin, Phone, Printer, Truck } from 'lucide-react';
import { getImageUrl, PRODUCTS_CATALOG } from '../data/catalog';
import {
  saveCatalogToFirestore,
  saveDeliveryConfig,
  subscribeAllOrders,
  subscribeDeliveryConfig,
  updateOrderStatusInFirestore,
} from '../services/agencyService';
import { formatOrderReceiptText, formatPrice, type DeliveryConfig, type Order, type OrderStatus, type Product } from '../types';

type AdminTab = 'queue' | 'history' | 'loading' | 'control' | 'prices';

export default function AdminPortal({ catalog = PRODUCTS_CATALOG }: { catalog?: Product[] }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [config, setConfig] = useState<DeliveryConfig>({
    maxDeliveriesPerDay: 25,
    acceptingOrders: true,
    closedSlots: [],
  });
  const [tab, setTab] = useState<AdminTab>('queue');
  const [filter, setFilter] = useState<'All' | OrderStatus>('All');
  const [maxLimit, setMaxLimit] = useState('25');
  const [saving, setSaving] = useState(false);
  const [draftCatalog, setDraftCatalog] = useState<Product[]>(catalog);
  const [savingCatalog, setSavingCatalog] = useState(false);
  const [catalogMsg, setCatalogMsg] = useState('');

  useEffect(() => {
    setDraftCatalog(catalog);
  }, [catalog]);

  useEffect(() => {
    const unsubOrders = subscribeAllOrders(setOrders);
    const unsubCfg = subscribeDeliveryConfig((live) => {
      setConfig(live);
      setMaxLimit(String(live.maxDeliveriesPerDay ?? 25));
    });
    return () => {
      unsubOrders();
      unsubCfg();
    };
  }, []);

  const todayKey = new Date().toISOString().slice(0, 10);
  const activeOrders = useMemo(() => orders.filter((o) => o.status !== 'Delivered'), [orders]);
  const deliveredOrders = useMemo(() => orders.filter((o) => o.status === 'Delivered'), [orders]);
  const pendingCount = useMemo(
    () => orders.filter((o) => o.status === 'Order Placed').length,
    [orders],
  );
  const todayCount = useMemo(
    () => orders.filter((o) => o.createdAt.slice(0, 10) === todayKey).length,
    [orders, todayKey],
  );
  const todayRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.createdAt.slice(0, 10) === todayKey)
        .reduce((s, o) => s + o.total, 0),
    [orders, todayKey],
  );

  const loadingSheet = useMemo(() => {
    const map: Record<string, { name: string; pack: string; qty: number }> = {};
    let freeWater = 0;
    let maazaTetra = 0;
    let appleTetra = 0;
    for (const o of activeOrders) {
      let orderFreeWater = 0;
      for (const i of o.items) {
        const key = `${i.name}__${i.pack}`;
        if (!map[key]) map[key] = { name: i.name, pack: i.pack, qty: 0 };
        map[key].qty += i.quantity;
        orderFreeWater += i.quantity * (i.freeWaterBottles ?? 0);
      }
      if (o.freeGiftType === 'tetra_maaza' && o.freeGiftCount) {
        maazaTetra += o.freeGiftCount;
      } else if (o.freeGiftType === 'tetra_apple' && o.freeGiftCount) {
        appleTetra += o.freeGiftCount;
      } else {
        freeWater += o.freeGiftCount ?? orderFreeWater;
      }
    }
    return { items: Object.values(map), freeWater, maazaTetra, appleTetra };
  }, [activeOrders]);

  const visibleQueue = useMemo(() => {
    if (filter === 'All') return activeOrders;
    return activeOrders.filter((o) => o.status === filter);
  }, [activeOrders, filter]);

  async function advance(order: Order) {
    const next: OrderStatus =
      order.status === 'Order Placed'
        ? 'Processing'
        : order.status === 'Processing'
          ? 'Out for Delivery'
          : 'Delivered';
    await updateOrderStatusInFirestore(order.id, next);
  }

  async function handleSaveConfig() {
    setSaving(true);
    try {
      await saveDeliveryConfig({
        ...config,
        maxDeliveriesPerDay: Math.max(1, parseInt(maxLimit, 10) || 25),
      });
    } finally {
      setSaving(false);
    }
  }

  function toggleDraftStock(productId: string) {
    setCatalogMsg('');
    setDraftCatalog((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, inStock: !p.inStock } : p)),
    );
  }

  function updateDraftVariant(
    productId: string,
    variantId: string,
    field: 'price' | 'freeWaterBottles',
    rawVal: string,
  ) {
    const num = Math.max(0, parseInt(rawVal.replace(/\D/g, ''), 10) || 0);
    setCatalogMsg('');
    setDraftCatalog((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextVariants = p.variants.map((v) => {
          if (v.id !== variantId) return v;
          if (field === 'price') return { ...v, price: num };
          return { ...v, freeWaterBottles: num > 0 ? num : undefined };
        });
        const firstPriced = nextVariants.find((v) => v.price > 0)?.price ?? nextVariants[0]?.price ?? p.price;
        return { ...p, price: firstPriced, variants: nextVariants };
      }),
    );
  }

  async function handleSaveCatalog() {
    setSavingCatalog(true);
    setCatalogMsg('');
    try {
      await saveCatalogToFirestore(draftCatalog);
      setCatalogMsg('Saved! All retailers & website rates updated live.');
    } finally {
      setSavingCatalog(false);
    }
  }

  return (
    <div className="container portal-shell">
      <div className="section-header no-print">
        <div>
          <div className="section-kicker">LV Agencies Godown Portal</div>
          <h1 className="section-title">Admin Operations Dashboard</h1>
        </div>
        <div className="chips">
          <button
            type="button"
            className={`chip ${tab === 'queue' ? 'active' : ''}`}
            onClick={() => setTab('queue')}
          >
            Delivery Queue ({activeOrders.length})
          </button>
          <button
            type="button"
            className={`chip ${tab === 'history' ? 'active' : ''}`}
            onClick={() => setTab('history')}
          >
            History ({deliveredOrders.length})
          </button>
          <button
            type="button"
            className={`chip ${tab === 'loading' ? 'active' : ''}`}
            onClick={() => setTab('loading')}
          >
            Godown Loading Sheet
          </button>
          <button
            type="button"
            className={`chip ${tab === 'prices' ? 'active' : ''}`}
            onClick={() => setTab('prices')}
          >
            Prices &amp; Offers
          </button>
          <button
            type="button"
            className={`chip ${tab === 'control' ? 'active' : ''}`}
            onClick={() => setTab('control')}
          >
            Capacity Control
          </button>
        </div>
      </div>

      <div className="kpi-grid no-print">
        <div className="kpi-card">
          <span style={{ fontSize: 12.5, color: '#6b7280', fontWeight: 700 }}>Pending Requests</span>
          <strong style={{ color: pendingCount > 0 ? '#d71920' : '#111827' }}>{pendingCount}</strong>
        </div>
        <div className="kpi-card">
          <span style={{ fontSize: 12.5, color: '#6b7280', fontWeight: 700 }}>Active Deliveries</span>
          <strong>{activeOrders.length}</strong>
        </div>
        <div className="kpi-card">
          <span style={{ fontSize: 12.5, color: '#6b7280', fontWeight: 700 }}>Today&apos;s Cap</span>
          <strong>
            {todayCount} / {config.maxDeliveriesPerDay}
          </strong>
        </div>
        <div className="kpi-card">
          <span style={{ fontSize: 12.5, color: '#6b7280', fontWeight: 700 }}>Today&apos;s Revenue</span>
          <strong style={{ color: '#16a34a' }}>{formatPrice(todayRevenue)}</strong>
        </div>
      </div>

      {tab === 'queue' ? (
        <div>
          <div className="chips no-print" style={{ marginBottom: 16 }}>
            {(['All', 'Order Placed', 'Processing', 'Out for Delivery'] as const).map((s) => (
              <button
                key={s}
                className={`chip ${filter === s ? 'active' : ''}`}
                onClick={() => setFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>

          {visibleQueue.length === 0 ? (
            <div className="order-card" style={{ textAlign: 'center', color: '#6b7280' }}>
              No active deliveries in this status.
            </div>
          ) : (
            visibleQueue.map((order) => (
              <OrderRowCard key={order.id} order={order} onAdvance={() => advance(order)} />
            ))
          )}
        </div>
      ) : null}

      {tab === 'history' ? (
        <div>
          {deliveredOrders.length === 0 ? (
            <div className="order-card" style={{ textAlign: 'center', color: '#6b7280' }}>
              No delivered orders yet.
            </div>
          ) : (
            deliveredOrders.map((order) => <OrderRowCard key={order.id} order={order} />)
          )}
        </div>
      ) : null}

      {tab === 'loading' ? (
        <div className="table-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800 }}>Godown Van Loading Sheet</h2>
              <p style={{ fontSize: 13, color: '#6b7280' }}>
                Combined cases across all active deliveries ({activeOrders.length} shops)
              </p>
            </div>
            <button className="btn btn-dark no-print" onClick={() => window.print()}>
              <Printer size={16} /> Print Sheet
            </button>
          </div>
          <table className="rate-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Pack Size</th>
                <th>Total Cases to Load</th>
              </tr>
            </thead>
            <tbody>
              {loadingSheet.items.map((row) => (
                <tr key={`${row.name}-${row.pack}`}>
                  <td style={{ fontWeight: 700 }}>{row.name}</td>
                  <td>
                    <span style={{ background: '#fdecee', color: '#d71920', padding: '2px 8px', borderRadius: 6, fontSize: 12, fontWeight: 800 }}>
                      {row.pack}
                    </span>
                  </td>
                  <td style={{ fontWeight: 800 }}>{row.qty} cases</td>
                </tr>
              ))}
              {loadingSheet.freeWater > 0 ? (
                <tr>
                  <td style={{ fontWeight: 700, color: '#16a34a' }}>Free Kinley Water Bottles</td>
                  <td>Complimentary Offer</td>
                  <td style={{ fontWeight: 800, color: '#16a34a' }}>{loadingSheet.freeWater} bottles</td>
                </tr>
              ) : null}
              {loadingSheet.maazaTetra > 0 ? (
                <tr>
                  <td style={{ fontWeight: 700, color: '#16a34a' }}>Free Maaza Tetra Packs</td>
                  <td>Complimentary Offer</td>
                  <td style={{ fontWeight: 800, color: '#16a34a' }}>{loadingSheet.maazaTetra} packs</td>
                </tr>
              ) : null}
              {loadingSheet.appleTetra > 0 ? (
                <tr>
                  <td style={{ fontWeight: 700, color: '#16a34a' }}>Free Minute Maid Apple Tetra</td>
                  <td>Complimentary Offer</td>
                  <td style={{ fontWeight: 800, color: '#16a34a' }}>{loadingSheet.appleTetra} packs</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === 'control' ? (
        <div className="info-card" style={{ maxWidth: 520 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800 }}>Daily Delivery Controls</h2>
          <label style={{ fontSize: 13, fontWeight: 700 }}>
            Max Deliveries Per Day
            <input
              className="input"
              style={{ marginTop: 6 }}
              type="number"
              value={maxLimit}
              onChange={(e) => setMaxLimit(e.target.value)}
            />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={config.acceptingOrders}
              onChange={(e) => setConfig({ ...config, acceptingOrders: e.target.checked })}
            />
            Accepting New Retailer Orders
          </label>
          <button type="button" className="btn btn-primary" onClick={handleSaveConfig} disabled={saving}>
            {saving ? 'Saving...' : 'Save Delivery Settings'}
          </button>
        </div>
      ) : null}

      {tab === 'prices' ? (
        <div className="table-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800 }}>Live Case Prices &amp; Free Water Offers</h2>
              <p style={{ fontSize: 13, color: '#6b7280' }}>
                Changes saved here sync immediately to both the Mobile App and Website.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSaveCatalog}
              disabled={savingCatalog}
            >
              {savingCatalog ? 'Saving...' : 'Save Prices & Offers'}
            </button>
          </div>
          {catalogMsg ? (
            <div style={{ marginBottom: 12, padding: '8px 12px', borderRadius: 8, background: '#dcfce7', color: '#166534', fontWeight: 700, fontSize: 13 }}>
              {catalogMsg}
            </div>
          ) : null}
          <table className="rate-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Stock Status</th>
                <th>Pack Size</th>
                <th>Case Price (₹)</th>
                <th>Free Water Bottles</th>
              </tr>
            </thead>
            <tbody>
              {draftCatalog.flatMap((p) =>
                p.variants.map((v, idx) => (
                  <tr key={v.id}>
                    <td style={{ fontWeight: 800 }}>{idx === 0 ? p.name : ''}</td>
                    <td>
                      {idx === 0 ? (
                        <button
                          type="button"
                          className={`chip ${p.inStock ? 'active' : ''}`}
                          style={{
                            padding: '4px 10px',
                            fontSize: 12,
                            background: p.inStock ? '#dcfce7' : '#fee2e2',
                            color: p.inStock ? '#166534' : '#991b1b',
                            borderColor: 'transparent',
                          }}
                          onClick={() => toggleDraftStock(p.id)}
                        >
                          {p.inStock ? 'In Stock' : 'Out of Stock'}
                        </button>
                      ) : null}
                    </td>
                    <td>{v.label}</td>
                    <td>
                      <input
                        className="input"
                        style={{ maxWidth: 110, padding: '6px 10px' }}
                        type="number"
                        min={0}
                        value={v.price}
                        onChange={(e) => updateDraftVariant(p.id, v.id, 'price', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        className="input"
                        style={{ maxWidth: 110, padding: '6px 10px' }}
                        type="number"
                        min={0}
                        value={v.freeWaterBottles ?? 0}
                        onChange={(e) =>
                          updateDraftVariant(p.id, v.id, 'freeWaterBottles', e.target.value)
                        }
                      />
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

function OrderRowCard({ order, onAdvance }: { order: Order; onAdvance?: () => void }) {
  const actionLabel =
    order.status === 'Order Placed'
      ? 'Accept Order'
      : order.status === 'Processing'
        ? 'Out for Delivery'
        : order.status === 'Out for Delivery'
          ? 'Mark Delivered'
          : null;

  const statusClass =
    order.status === 'Delivered'
      ? 'status-delivered'
      : order.status === 'Order Placed'
        ? 'status-placed'
        : 'status-progress';

  return (
    <div className="order-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ fontSize: 18, fontWeight: 800 }}>{order.address.shopName}</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 13, color: '#4b5563', marginTop: 4 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#d71920', fontWeight: 700 }}>
              <MapPin size={14} /> {order.retailerVillage || order.address.addressLine}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Phone size={14} /> {order.address.phone}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Clock size={14} /> {order.dateLabel} {order.timeLabel ? `at ${order.timeLabel}` : ''} • {order.deliverySlot}
            </span>
          </div>
        </div>
        <span className={`status-pill ${statusClass}`}>{order.status}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10, marginTop: 14 }}>
        {order.items.map((item) => (
          <div
            key={item.variantId}
            style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#f9fafb', padding: 10, borderRadius: 10, border: '1px solid #e5e7eb' }}
          >
            <img src={getImageUrl(item.imageKey)} alt={item.name} style={{ width: 34, height: 40, objectFit: 'contain' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800 }}>
                {item.name}{' '}
                <span style={{ background: '#fdecee', color: '#d71920', padding: '1px 6px', borderRadius: 4, fontSize: 11 }}>
                  {item.pack}
                </span>
              </div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>
                {item.quantity} cases × {formatPrice(item.price)}
              </div>
            </div>
            <strong style={{ fontSize: 13.5 }}>{formatPrice(item.price * item.quantity)}</strong>
          </div>
        ))}
      </div>

      {order.freeGiftLabel ? (
        <div style={{ marginTop: 10 }}>
          <span className="badge-offer">🎁 {order.freeGiftLabel}</span>
        </div>
      ) : null}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 14, paddingTop: 12, borderTop: '1px solid #e5e7eb' }}>
        <strong style={{ fontSize: 16 }}>
          {order.paymentMethod} • {formatPrice(order.total)}
        </strong>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <a
            href={`https://wa.me/${order.address.phone.replace(/\D/g, '').length === 10 ? `91${order.address.phone.replace(/\D/g, '')}` : order.address.phone.replace(/\D/g, '')}?text=${encodeURIComponent(formatOrderReceiptText(order))}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-success btn-sm"
          >
            WhatsApp Bill
          </a>
          {actionLabel && onAdvance ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={onAdvance}>
              <Truck size={15} /> {actionLabel}
            </button>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#16a34a', fontWeight: 800, fontSize: 13 }}>
              <CheckCircle2 size={16} /> Completed
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
