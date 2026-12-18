import { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { getImageUrl, PRODUCTS_CATALOG } from '../data/catalog';
import {
  getRetailerAddresses,
  saveOrderToFirestore,
  subscribeRetailerOrders,
} from '../services/agencyService';
import {
  calculateTetraConversion,
  formatOrderReceiptText,
  formatPrice,
  type DeliveryAddress,
  type FreeGiftType,
  type Order,
  type OrderItem,
  type PaymentMethodType,
  type Product,
  type RetailerProfile,
} from '../types';

export default function RetailerPortal({
  uid,
  retailer,
  catalog = PRODUCTS_CATALOG,
}: {
  uid: string;
  retailer: RetailerProfile;
  catalog?: Product[];
}) {
  const [tab, setTab] = useState<'shop' | 'orders'>('shop');
  const [category, setCategory] = useState('All');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orders, setOrders] = useState<Order[]>([]);
  const [address, setAddress] = useState<DeliveryAddress>({
    id: 'addr-1',
    label: 'Primary Store',
    shopName: retailer.shopName,
    addressLine: retailer.shopAddress,
    pincode: '534211',
    phone: retailer.phone,
    isDefault: true,
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('COD');
  const [freeGiftType, setFreeGiftType] = useState<FreeGiftType>('water');
  const [freeGiftExtraPack, setFreeGiftExtraPack] = useState(false);
  const [slot, setSlot] = useState('Today, 6 PM - 8 PM');
  const [placing, setPlacing] = useState(false);
  const [placedMessage, setPlacedMessage] = useState('');

  useEffect(() => {
    getRetailerAddresses(uid)
      .then((list) => {
        if (list.length > 0) setAddress(list[0]);
      })
      .catch(() => {});
    return subscribeRetailerOrders(uid, setOrders);
  }, [uid]);

  const filteredProducts = useMemo(
    () =>
      catalog.filter((p) => category === 'All' || p.category === category),
    [catalog, category],
  );

  const cartEntries = useMemo(() => {
    const list: Array<{ product: Product; variantId: string; label: string; imageKey: string; price: number; freeWater?: number; qty: number }> = [];
    for (const p of catalog) {
      for (const v of p.variants) {
        const qty = cart[v.id] ?? 0;
        if (qty > 0) {
          list.push({
            product: p,
            variantId: v.id,
            label: v.label,
            imageKey: v.imageKey,
            price: v.price,
            freeWater: v.freeWaterBottles,
            qty,
          });
        }
      }
    }
    return list;
  }, [cart, catalog]);

  const subtotalAmount = useMemo(
    () => cartEntries.reduce((s, e) => s + e.price * e.qty, 0),
    [cartEntries],
  );
  const freeWaterTotal = useMemo(
    () => cartEntries.reduce((s, e) => s + (e.freeWater ?? 0) * e.qty, 0),
    [cartEntries],
  );
  const tetraConv = useMemo(() => calculateTetraConversion(freeWaterTotal), [freeWaterTotal]);
  const giftSummary = useMemo(() => {
    if (freeWaterTotal <= 0) return { count: 0, extraCharge: 0, label: '' };
    if (freeGiftType === 'water') {
      return {
        count: freeWaterTotal,
        extraCharge: 0,
        label: `${freeWaterTotal} Kinley Water ${freeWaterTotal === 1 ? 'Bottle' : 'Bottles'} (Free)`,
      };
    }
    const useExtra = freeGiftExtraPack && tetraConv.extraPacks > tetraConv.basePacks;
    const count = useExtra ? tetraConv.extraPacks : tetraConv.basePacks;
    const extraCharge = useExtra ? tetraConv.extraPackCharge : 0;
    const brandName = freeGiftType === 'tetra_maaza' ? 'Maaza Tetra' : 'Minute Maid Apple Tetra';
    const suffix = extraCharge > 0 ? ` (+₹${extraCharge})` : ' (Free)';
    return {
      count,
      extraCharge,
      label: `${count} ${brandName} ${count === 1 ? 'Pack' : 'Packs'}${suffix}`,
    };
  }, [freeWaterTotal, freeGiftType, freeGiftExtraPack, tetraConv]);
  const cartTotal = subtotalAmount + giftSummary.extraCharge;

  function addItem(variantId: string) {
    setCart((c) => ({ ...c, [variantId]: (c[variantId] ?? 0) + 1 }));
    setPlacedMessage('');
  }

  function removeItem(variantId: string) {
    setCart((c) => {
      const next = { ...c };
      const q = (next[variantId] ?? 0) - 1;
      if (q <= 0) delete next[variantId];
      else next[variantId] = q;
      return next;
    });
  }

  async function handlePlaceOrder() {
    if (cartEntries.length === 0 || placing) return;
    setPlacing(true);
    try {
      const now = new Date();
      const items: OrderItem[] = cartEntries.map((e) => {
        const item: OrderItem = {
          variantId: e.variantId,
          productId: e.product.id,
          name: e.product.name,
          pack: e.label,
          imageKey: e.imageKey,
          quantity: e.qty,
          price: e.price,
          tone: e.product.tone,
        };
        if (e.freeWater !== undefined) item.freeWaterBottles = e.freeWater;
        return item;
      });
      const newOrder: Order = {
        id: `LV${Date.now().toString().slice(-6)}`,
        retailerId: uid,
        dateLabel: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        timeLabel: now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }),
        createdAt: now.toISOString(),
        status: 'Order Placed',
        retailerName: retailer.fullName,
        retailerVillage: retailer.shopAddress,
        items,
        subtotal: subtotalAmount,
        deliveryCharge: 0,
        total: cartTotal,
        ...(freeWaterTotal > 0
          ? {
              freeGiftType,
              freeGiftCount: giftSummary.count,
              freeGiftExtraCharge: giftSummary.extraCharge,
              freeGiftLabel: giftSummary.label,
            }
          : {}),
        paymentMethod,
        address,
        deliverySlot: slot,
      };
      await saveOrderToFirestore(uid, newOrder);
      setCart({});
      setPlacedMessage(`Order placed for ${address.shopName}! Track live status in My Orders.`);
      setTab('orders');
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="container portal-shell">
      <div className="section-header">
        <div>
          <div className="section-kicker">Retailer Web Store • {retailer.shopName}</div>
          <h1 className="section-title">Order Wholesale Cases</h1>
        </div>
        <div className="chips">
          <button className={`chip ${tab === 'shop' ? 'active' : ''}`} onClick={() => setTab('shop')}>
            Browse &amp; Order
          </button>
          <button className={`chip ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
            My Orders ({orders.length})
          </button>
        </div>
      </div>

      {placedMessage ? (
        <div style={{ background: '#dcfce7', color: '#15803d', padding: '12px 16px', borderRadius: 12, fontWeight: 700, marginBottom: 18 }}>
          {placedMessage}
        </div>
      ) : null}

      {tab === 'shop' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
          <div>
            <div className="chips" style={{ marginBottom: 16 }}>
              {['All', 'Soft Drinks', 'Juices', 'Water', 'Soda'].map((c) => (
                <button key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
                  {c}
                </button>
              ))}
            </div>

            <div className="products-grid">
              {filteredProducts.map((product) => {
                const activeVarId = selectedVariants[product.id] ?? product.variants[0].id;
                const variant = product.variants.find((v) => v.id === activeVarId) ?? product.variants[0];
                const inCart = cart[variant.id] ?? 0;
                return (
                  <div key={product.id} className="product-card">
                    <div className="product-thumb">
                      <img src={getImageUrl(variant.imageKey)} alt={product.name} />
                    </div>
                    <div>
                      <div className="product-cat">{product.category}</div>
                      <div className="product-name">{product.name}</div>
                      <div className="product-pack">
                        {formatPrice(variant.price)} {variant.freeWaterBottles ? `• +${variant.freeWaterBottles} Free Water` : ''}
                      </div>
                    </div>
                    <div className="variant-pills">
                      {product.variants.map((v) => (
                        <button
                          key={v.id}
                          className={`variant-pill ${v.id === variant.id ? 'selected' : ''}`}
                          onClick={() => setSelectedVariants((prev) => ({ ...prev, [product.id]: v.id }))}
                        >
                          {v.label} {cart[v.id] ? `(${cart[v.id]})` : ''}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={!product.inStock || variant.price <= 0}
                      onClick={() => addItem(variant.id)}
                    >
                      <ShoppingCart size={15} />{' '}
                      {!product.inStock
                        ? 'Out of Stock'
                        : variant.price <= 0
                          ? 'Price TBD'
                          : inCart > 0
                            ? `Add Another (${inCart} in cart)`
                            : `Add ${variant.label}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="info-card" style={{ position: 'sticky', top: 88 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800 }}>My Cart ({cartEntries.reduce((s, e) => s + e.qty, 0)} cases)</h2>
            {cartEntries.length === 0 ? (
              <p style={{ fontSize: 13.5, color: '#6b7280' }}>Select pack sizes on the left to add cases.</p>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {cartEntries.map((entry) => (
                    <div key={entry.variantId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingBottom: 8, borderBottom: '1px solid #e5e7eb' }}>
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 800 }}>{entry.product.name}</div>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>{entry.label} • {formatPrice(entry.price)}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => removeItem(entry.variantId)}><Minus size={12} /></button>
                        <strong style={{ fontSize: 13 }}>{entry.qty}</strong>
                        <button className="btn btn-outline btn-sm" onClick={() => addItem(entry.variantId)}><Plus size={12} /></button>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => setCart((c) => { const n = { ...c }; delete n[entry.variantId]; return n; })}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <label style={{ fontSize: 12.5, fontWeight: 700 }}>
                  Delivery Slot
                  <select className="input" style={{ marginTop: 4 }} value={slot} onChange={(e) => setSlot(e.target.value)}>
                    <option>Today, 6 PM - 8 PM</option>
                    <option>Tomorrow, 9 AM - 12 PM</option>
                    <option>Tomorrow, 3 PM - 6 PM</option>
                  </select>
                </label>

                <label style={{ fontSize: 12.5, fontWeight: 700 }}>
                  Payment Method
                  <select className="input" style={{ marginTop: 4 }} value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}>
                    <option value="COD">Cash on Delivery</option>
                    <option value="UPI">UPI</option>
                  </select>
                </label>

                {freeWaterTotal > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e5e7eb' }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800 }}>
                      🎁 Complimentary Gift ({freeWaterTotal} Water = ₹{tetraConv.creditRupees} value)
                    </div>
                    <select
                      className="input"
                      value={freeGiftType}
                      onChange={(e) => setFreeGiftType(e.target.value as FreeGiftType)}
                    >
                      <option value="water">Kinley Water Bottles ({freeWaterTotal} Bottles Free)</option>
                      <option value="tetra_maaza">Maaza Tetra Packs (₹8 / pack)</option>
                      <option value="tetra_apple">Minute Maid Apple Tetra (₹8 / pack)</option>
                    </select>
                    {freeGiftType !== 'water' && tetraConv.extraPacks > tetraConv.basePacks ? (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className={`chip ${!freeGiftExtraPack ? 'active' : ''}`}
                          style={{ flex: 1, fontSize: 12 }}
                          onClick={() => setFreeGiftExtraPack(false)}
                        >
                          {tetraConv.basePacks} Packs (Free • ₹{tetraConv.remainingCredit} left)
                        </button>
                        <button
                          type="button"
                          className={`chip ${freeGiftExtraPack ? 'active' : ''}`}
                          style={{ flex: 1, fontSize: 12 }}
                          onClick={() => setFreeGiftExtraPack(true)}
                        >
                          {tetraConv.extraPacks} Packs (Pay +₹{tetraConv.extraPackCharge})
                        </button>
                      </div>
                    ) : null}
                    <div className="badge-offer">{giftSummary.label}</div>
                  </div>
                ) : null}

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 800 }}>
                  <span>Total</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>

                <button className="btn btn-primary" onClick={handlePlaceOrder} disabled={placing}>
                  {placing ? 'Placing Order...' : 'Place Order'}
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <div>
          {orders.length === 0 ? (
            <div className="order-card" style={{ textAlign: 'center', color: '#6b7280' }}>
              No orders placed yet.
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="order-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong style={{ fontSize: 16 }}>
                      {order.dateLabel} {order.timeLabel ? `• ${order.timeLabel}` : ''}
                    </strong>
                    <div style={{ fontSize: 13, color: '#6b7280' }}>
                      {order.address.shopName} • {order.items.reduce((s, i) => s + i.quantity, 0)} cases
                    </div>
                  </div>
                  <span className="status-pill status-progress">{order.status}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                  <div style={{ fontSize: 14, fontWeight: 800 }}>
                    Total: {formatPrice(order.total)} ({order.paymentMethod})
                  </div>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(formatOrderReceiptText(order))}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-success btn-sm"
                  >
                    Share Bill on WhatsApp
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
