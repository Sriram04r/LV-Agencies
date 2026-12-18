import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CartIconPlaceholder,
} from './PhoneDemoIcons';
import {
  Clock,
  Grid,
  Home,
  MapPin,
  Minus,
  OptionsIconPlaceholder,
  Plus,
  Receipt,
  Search,
  Settings,
  ShoppingCart,
  Truck,
} from './PhoneDemoIcons';
import { getImageUrl, PRODUCTS_CATALOG } from '../data/catalog';
import { formatPrice, type Product } from '../types';

type DemoRole = 'retailer' | 'admin';
type RetailerTab = 'home' | 'products' | 'cart' | 'settings' | 'details';
type AdminTab = 'dashboard' | 'deliveries' | 'history' | 'control';

export default function PhoneEmulatorDemo() {
  const [role, setRole] = useState<DemoRole>('retailer');
  const [showSplash, setShowSplash] = useState(false);
  const [retailerTab, setRetailerTab] = useState<RetailerTab>('home');
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [selectedProduct, setSelectedProduct] = useState<Product>(PRODUCTS_CATALOG[1]);
  const [selectedVariantId, setSelectedVariantId] = useState(PRODUCTS_CATALOG[1].variants[0].id);
  const [demoCart, setDemoCart] = useState<Record<string, number>>({
    'thumsup-200-rgb': 2,
    'coca-cola-1l': 1,
  });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    if (!showSplash) return;
    const t = setTimeout(() => setShowSplash(false), 1800);
    return () => clearTimeout(t);
  }, [showSplash]);

  const cartCount = Object.values(demoCart).reduce((s, q) => s + q, 0);

  function addDemoItem(variantId: string) {
    setDemoCart((prev) => ({ ...prev, [variantId]: (prev[variantId] ?? 0) + 1 }));
  }

  function removeDemoItem(variantId: string) {
    setDemoCart((prev) => {
      const next = { ...prev };
      const q = (next[variantId] ?? 0) - 1;
      if (q <= 0) delete next[variantId];
      else next[variantId] = q;
      return next;
    });
  }

  function openProduct(p: Product) {
    setSelectedProduct(p);
    setSelectedVariantId(p.variants[0].id);
    setRetailerTab('details');
  }

  const cartItems = PRODUCTS_CATALOG.flatMap((p) =>
    p.variants
      .filter((v) => (demoCart[v.id] ?? 0) > 0)
      .map((v) => ({ product: p, variant: v, qty: demoCart[v.id] })),
  );
  const cartTotal = cartItems.reduce((s, i) => s + i.variant.price * i.qty, 0);

  const filteredProducts = PRODUCTS_CATALOG.filter((p) => {
    const catOk = category === 'All' || p.category === category;
    const qOk = p.name.toLowerCase().includes(search.trim().toLowerCase());
    return catOk && qOk;
  });

  return (
    <div className="emu-wrap">
      {/* Mode Switcher Above Phone */}
      <div className="emu-controls">
        <button
          type="button"
          className={`emu-mode-btn ${role === 'retailer' ? 'active' : ''}`}
          onClick={() => {
            setRole('retailer');
            setShowSplash(false);
          }}
        >
          Retailer Demo
        </button>
        <button
          type="button"
          className={`emu-mode-btn ${role === 'admin' ? 'active' : ''}`}
          onClick={() => {
            setRole('admin');
            setShowSplash(false);
          }}
        >
          Admin Demo
        </button>
        <button
          type="button"
          className="emu-mode-btn"
          onClick={() => setShowSplash(true)}
        >
          Splash
        </button>
      </div>

      {/* Android Phone Frame */}
      <div className="phone-bezel">
        <div className="phone-notch" />
        <div className="phone-status-bar">
          <span>9:41</span>
          <span style={{ fontSize: 10 }}>5G • 100%</span>
        </div>

        <div className="phone-screen">
          {showSplash ? (
            <div className="emu-splash" onClick={() => setShowSplash(false)}>
              <img src="/images/lv-logo.jpg" alt="LV Agencies" />
            </div>
          ) : role === 'retailer' ? (
            <>
              <div className="emu-scroll">
                {retailerTab === 'home' ? (
                  <div style={{ padding: 12 }}>
                    <div className="emu-top-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <img src="/images/lv-logo.jpg" alt="LV" className="emu-mini-logo" />
                        <span className="emu-shop-pill">Sri Rama Traders</span>
                      </div>
                      <Bell size={16} color="#d71920" />
                    </div>

                    <div style={{ margin: '8px 0 10px' }}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: '#111827' }}>Hello, Retailer</div>
                      <div style={{ fontSize: 10.5, color: '#6b7280' }}>Lakshmi Venkateswara Agencies • Undrajavaram</div>
                    </div>

                    <div className="emu-hero-banner" onClick={() => setRetailerTab('products')}>
                      <div>
                        <div style={{ fontSize: 8.5, fontWeight: 800, opacity: 0.9 }}>WHOLESALE DEALS</div>
                        <div style={{ fontSize: 14, fontWeight: 900, lineHeight: 1.15, marginTop: 2 }}>
                          Refresh Your Store
                        </div>
                        <div style={{ fontSize: 10, marginTop: 2 }}>with Coca-Cola</div>
                      </div>
                      <img src="/images/coco cola.jpg" alt="Coca-Cola" />
                    </div>

                    <div className="emu-search-box" onClick={() => setRetailerTab('products')}>
                      <Search size={13} color="#6b7280" />
                      <span>Search Coca-Cola, Thums Up...</span>
                    </div>

                    <div className="emu-sec-head">
                      <span>Popular Products</span>
                      <button type="button" onClick={() => setRetailerTab('products')}>
                        All 13 Drinks ›
                      </button>
                    </div>

                    <div className="emu-prod-grid">
                      {PRODUCTS_CATALOG.slice(0, 4).map((p) => (
                        <div key={p.id} className="emu-prod-card" onClick={() => openProduct(p)}>
                          <img src={getImageUrl(p.imageKey)} alt={p.name} />
                          <div className="emu-prod-name">{p.name}</div>
                          <div className="emu-prod-price">From {formatPrice(p.price)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {retailerTab === 'products' ? (
                  <div style={{ padding: 12 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 8 }}>Products</div>
                    <input
                      className="emu-input"
                      placeholder="Search products..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <div className="emu-chips">
                      {['All', 'Soft Drinks', 'Juices', 'Water', 'Soda'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          className={`emu-chip ${category === c ? 'active' : ''}`}
                          onClick={() => setCategory(c)}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                    <div className="emu-prod-grid">
                      {filteredProducts.map((p) => (
                        <div key={p.id} className="emu-prod-card" onClick={() => openProduct(p)}>
                          <img src={getImageUrl(p.imageKey)} alt={p.name} />
                          <div className="emu-prod-name">{p.name}</div>
                          <div className="emu-prod-price">{p.pack}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {retailerTab === 'details' ? (
                  <div style={{ padding: 12 }}>
                    <div className="emu-top-row" style={{ marginBottom: 8 }}>
                      <button type="button" className="emu-icon-btn" onClick={() => setRetailerTab('home')}>
                        <ArrowLeft size={14} />
                      </button>
                      <span style={{ fontSize: 12.5, fontWeight: 800 }}>{selectedProduct.name}</span>
                      <button type="button" className="emu-icon-btn" onClick={() => setRetailerTab('cart')}>
                        <ShoppingCart size={14} />
                        {cartCount > 0 ? <span className="emu-mini-badge">{cartCount}</span> : null}
                      </button>
                    </div>

                    {(() => {
                      const activeVar =
                        selectedProduct.variants.find((v) => v.id === selectedVariantId) ??
                        selectedProduct.variants[0];
                      return (
                        <>
                          <div className="emu-detail-hero">
                            <img src={getImageUrl(activeVar.imageKey)} alt={selectedProduct.name} />
                          </div>
                          <div style={{ textAlign: 'center', marginBottom: 8 }}>
                            <div style={{ fontSize: 15, fontWeight: 900 }}>{selectedProduct.name}</div>
                            <div style={{ fontSize: 11.5, color: '#d71920', fontWeight: 800 }}>
                              {activeVar.label} • {formatPrice(activeVar.price)} / case
                            </div>
                          </div>

                          <div className="emu-var-grid">
                            {selectedProduct.variants.map((v) => {
                              const qty = demoCart[v.id] ?? 0;
                              return (
                                <button
                                  key={v.id}
                                  type="button"
                                  className={`emu-var-card ${v.id === activeVar.id ? 'active' : ''}`}
                                  onClick={() => setSelectedVariantId(v.id)}
                                >
                                  {qty > 0 ? <span className="emu-var-badge">{qty}</span> : null}
                                  <img src={getImageUrl(v.imageKey)} alt={v.label} />
                                  <span>{v.label}</span>
                                </button>
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            className="emu-primary-btn"
                            disabled={activeVar.price <= 0}
                            onClick={() => addDemoItem(activeVar.id)}
                          >
                            + Add {activeVar.label} to Demo Cart
                          </button>
                        </>
                      );
                    })()}
                  </div>
                ) : null}

                {retailerTab === 'cart' ? (
                  <div style={{ padding: 12 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 8 }}>My Cart (Demo)</div>
                    {cartItems.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: 24, fontSize: 12, color: '#6b7280' }}>
                        Demo cart is empty. Tap Products to try adding items.
                      </div>
                    ) : (
                      <>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {cartItems.map((item) => (
                            <div key={item.variant.id} className="emu-cart-row">
                              <img src={getImageUrl(item.variant.imageKey)} alt={item.product.name} />
                              <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 11.5, fontWeight: 800 }}>{item.product.name}</div>
                                <div style={{ fontSize: 10, color: '#d71920', fontWeight: 700 }}>
                                  {item.variant.label} • {formatPrice(item.variant.price)}
                                </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <button type="button" className="emu-qty-btn" onClick={() => removeDemoItem(item.variant.id)}>
                                  <Minus size={10} />
                                </button>
                                <span style={{ fontSize: 11, fontWeight: 800 }}>{item.qty}</span>
                                <button type="button" className="emu-qty-btn" onClick={() => addDemoItem(item.variant.id)}>
                                  <Plus size={10} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="emu-demo-note">
                          Demo Total: <strong>{formatPrice(cartTotal)}</strong> — Preview only (no order placed). Login on the website to place real orders.
                        </div>
                      </>
                    )}
                  </div>
                ) : null}

                {retailerTab === 'settings' ? (
                  <div style={{ padding: 12 }}>
                    <div className="emu-settings-head">
                      <img src="/images/lv-logo.jpg" alt="LV" />
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#ffffff' }}>Sri Rama Traders</div>
                      <div style={{ fontSize: 10, color: '#ffe4e6' }}>Undrajavaram, Tanuku</div>
                    </div>
                    {['My Orders', 'Saved Addresses', 'Payment Method', 'Help & Support', 'About Us'].map((label) => (
                      <div key={label} className="emu-menu-row">
                        <span>{label}</span>
                        <span>›</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Retailer Bottom Tab Bar */}
              <div className="emu-tabbar">
                <button type="button" className={retailerTab === 'home' ? 'active' : ''} onClick={() => setRetailerTab('home')}>
                  <Home size={15} />
                  <span>Home</span>
                </button>
                <button type="button" className={retailerTab === 'products' || retailerTab === 'details' ? 'active' : ''} onClick={() => setRetailerTab('products')}>
                  <Grid size={15} />
                  <span>Products</span>
                </button>
                <button type="button" className={retailerTab === 'cart' ? 'active' : ''} onClick={() => setRetailerTab('cart')}>
                  <div style={{ position: 'relative' }}>
                    <CartIconPlaceholder size={15} />
                    {cartCount > 0 ? <span className="emu-tab-badge">{cartCount}</span> : null}
                  </div>
                  <span>Cart</span>
                </button>
                <button type="button" className={retailerTab === 'settings' ? 'active' : ''} onClick={() => setRetailerTab('settings')}>
                  <Settings size={15} />
                  <span>Settings</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="emu-scroll" style={{ padding: 12 }}>
                <div className="emu-top-row" style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <img src="/images/lv-logo.jpg" alt="LV" className="emu-mini-logo" />
                    <div>
                      <div style={{ fontSize: 8.5, fontWeight: 800, color: '#d71920' }}>LV AGENCIES ADMIN</div>
                      <div style={{ fontSize: 12.5, fontWeight: 900 }}>Hi, Sathish</div>
                    </div>
                  </div>
                </div>

                {adminTab === 'dashboard' ? (
                  <>
                    <div className="emu-admin-hero">
                      <div style={{ fontSize: 8.5, color: '#9ca3af', fontWeight: 800 }}>TODAY&apos;S OPERATIONS</div>
                      <div style={{ fontSize: 20, fontWeight: 900, color: '#ffffff' }}>₹24,850</div>
                      <div style={{ fontSize: 10, color: '#22c55e', fontWeight: 700, marginTop: 2 }}>● Orders Open (14 / 25)</div>
                    </div>
                    <div className="emu-kpi-2x2">
                      <div className="emu-kpi-box" onClick={() => setAdminTab('deliveries')}>
                        <span>New Requests</span>
                        <strong style={{ color: '#d71920' }}>3</strong>
                      </div>
                      <div className="emu-kpi-box" onClick={() => setAdminTab('deliveries')}>
                        <span>In Delivery</span>
                        <strong>5</strong>
                      </div>
                      <div className="emu-kpi-box" onClick={() => setAdminTab('history')}>
                        <span>Delivered</span>
                        <strong style={{ color: '#16a34a' }}>6</strong>
                      </div>
                      <div className="emu-kpi-box" onClick={() => setAdminTab('deliveries')}>
                        <span>Cases to Load</span>
                        <strong>38</strong>
                      </div>
                    </div>
                  </>
                ) : null}

                {adminTab === 'deliveries' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800 }}>Active Delivery Queue (Demo)</div>
                    <div className="emu-admin-order">
                      <div style={{ fontWeight: 800, fontSize: 12.5 }}>Sri Rama Traders</div>
                      <div style={{ fontSize: 10.5, color: '#d71920', fontWeight: 700 }}>📍 Undrajavaram, Tanuku</div>
                      <div style={{ fontSize: 10, color: '#6b7280', marginTop: 4 }}>
                        • Thums Up (200 ml RGB) × 2<br />• Coca-Cola (1 L) × 1
                      </div>
                    </div>
                    <div className="emu-admin-order">
                      <div style={{ fontWeight: 800, fontSize: 12.5 }}>Murugan Pan Shop</div>
                      <div style={{ fontSize: 10.5, color: '#d71920', fontWeight: 700 }}>📍 Velivennu, AP</div>
                      <div style={{ fontSize: 10, color: '#6b7280', marginTop: 4 }}>
                        • Sprite (2.25 L) × 3
                      </div>
                    </div>
                  </div>
                ) : null}

                {adminTab === 'history' ? (
                  <div className="emu-admin-order">
                    <div style={{ fontWeight: 800, fontSize: 12.5 }}>Balaji Kirana Stores</div>
                    <div style={{ fontSize: 10.5, color: '#16a34a', fontWeight: 800 }}>Delivered ✓</div>
                    <div style={{ fontSize: 10, color: '#6b7280', marginTop: 4 }}>
                      • Fanta (1 L) × 2 • ₹1,400
                    </div>
                  </div>
                ) : null}

                {adminTab === 'control' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800 }}>Capacity & Price Control (Demo)</div>
                    <div className="emu-admin-order">
                      <div style={{ fontWeight: 800, fontSize: 12 }}>Daily Delivery Cap</div>
                      <div style={{ fontSize: 10.5, color: '#16a34a', fontWeight: 700, marginTop: 2 }}>
                        ● 14 / 25 Deliveries • Orders Open
                      </div>
                    </div>
                    <div className="emu-admin-order">
                      <div style={{ fontWeight: 800, fontSize: 12 }}>Agency UPI ID</div>
                      <div style={{ fontSize: 10.5, color: '#6b7280', marginTop: 2 }}>
                        9705567345@ybl
                      </div>
                    </div>
                    <div className="emu-admin-order">
                      <div style={{ fontWeight: 800, fontSize: 12 }}>Live Case Rates & Offers</div>
                      <div style={{ fontSize: 10, color: '#6b7280', marginTop: 2 }}>
                        Edit case ₹ & free water bottles anytime
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="emu-tabbar">
                <button type="button" className={adminTab === 'dashboard' ? 'active' : ''} onClick={() => setAdminTab('dashboard')}>
                  <Home size={15} />
                  <span>Dashboard</span>
                </button>
                <button type="button" className={adminTab === 'deliveries' ? 'active' : ''} onClick={() => setAdminTab('deliveries')}>
                  <Truck size={15} />
                  <span>Deliveries</span>
                </button>
                <button type="button" className={adminTab === 'history' ? 'active' : ''} onClick={() => setAdminTab('history')}>
                  <Clock size={15} />
                  <span>History</span>
                </button>
                <button type="button" className={adminTab === 'control' ? 'active' : ''} onClick={() => setAdminTab('control')}>
                  <OptionsIconPlaceholder size={15} />
                  <span>Control</span>
                </button>
              </div>
            </>
          )}
        </div>

        <div className="phone-home-bar" />
      </div>
      <div className="emu-caption">Interactive App Demo (No real orders placed)</div>
    </div>
  );
}
