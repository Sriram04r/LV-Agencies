import { useEffect, useState } from 'react';
import {
  Clock,
  Download,
  ExternalLink,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Store,
  UserCheck,
} from 'lucide-react';
import AdminPortal from './components/AdminPortal';
import AuthModal from './components/AuthModal';
import PhoneEmulatorDemo from './components/PhoneEmulatorDemo';
import RetailerPortal from './components/RetailerPortal';
import { getImageUrl, PRODUCTS_CATALOG } from './data/catalog';
import {
  DEFAULT_VILLAGES,
  getRetailerProfile,
  isAdminRetailer,
  logoutUser,
  subscribeAuth,
  subscribeCatalog,
  subscribeVillages,
} from './services/agencyService';
import { formatPrice, type Product, type RetailerProfile } from './types';

const ANDROID_APK_URL =
  'https://expo.dev/accounts/sriram153/projects/lv-agencies-mobile/builds/bceff983-1c97-4b14-b8cc-21172d4cf935';

const VILLAGE_META: Record<string, { image: string; areas: string }> = {
  undrajavaram: {
    image: '/images/villages/undrajavaram.jpg',
    areas: 'Veera Raghava Nagar, Z.P. High School Rd, Main Road',
  },
  palangi: {
    image: '/images/villages/palangi.jpg',
    areas: 'Main Road, Bazar Centre, Kirana Market',
  },
  chivatam: {
    image: '/images/villages/chivatam.jpg',
    areas: 'Main Market Road, Railway Gate, Kirana Bazar',
  },
  savaram: {
    image: '/images/villages/savaram.jpg',
    areas: 'Canal Road, Village Centre, Main Street',
  },
  mortha: {
    image: '/images/villages/mortha.jpg',
    areas: 'Main Bazar, Temple Street, Panchayat Centre',
  },
  velagadurru: {
    image: '/images/villages/velagadurru.jpg',
    areas: 'Canal Bank Road, Main Road, Bus Stop Centre',
  },
  taatiparru: {
    image: '/images/villages/taatiparru.jpg',
    areas: 'Main Junction, Market Road, Bus Stand Area',
  },
};

function getVillageInfo(name: string) {
  const key = name.trim().toLowerCase();
  return (
    VILLAGE_META[key] ?? {
      image: '/images/coco cola.jpg',
      areas: 'Main Bazar, Bus Stand & Surrounding Kirana Shops',
    }
  );
}

export default function App() {
  const [uid, setUid] = useState<string | null>(null);
  const [profile, setProfile] = useState<RetailerProfile | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [category, setCategory] = useState('All');
  const [portalView, setPortalView] = useState<'website' | 'portal'>('website');
  const [villages, setVillages] = useState<string[]>(DEFAULT_VILLAGES);
  const [catalog, setCatalog] = useState<Product[]>(PRODUCTS_CATALOG);
  const [godownModalIndex, setGodownModalIndex] = useState<number | null>(null);
  const [dealerFullOpen, setDealerFullOpen] = useState(false);

  useEffect(() => {
    return subscribeVillages(setVillages);
  }, []);

  useEffect(() => {
    return subscribeCatalog(setCatalog);
  }, []);

  useEffect(() => {
    return subscribeAuth(async (user) => {
      if (!user) {
        setUid(null);
        setProfile(null);
        setPortalView('website');
        return;
      }
      setUid(user.uid);
      const prof = await getRetailerProfile(user.uid);
      setProfile(prof);
      setPortalView('portal');
    });
  }, []);

  const isAdmin = isAdminRetailer(profile);
  const visibleCatalog = catalog.filter(
    (p) => category === 'All' || p.category === category,
  );

  async function handleLogout() {
    await logoutUser();
    setUid(null);
    setProfile(null);
    setPortalView('website');
  }

  return (
    <div>
      {/* Official Sticky Navbar */}
      <header className="navbar no-print">
        <div className="container nav-inner">
          <a
            href="#top"
            className="brand-wrap"
            onClick={() => setPortalView('website')}
          >
            <img src="/images/lv-logo.jpg" alt="LV Agencies" className="brand-logo" />
            <div>
              <div className="brand-title">Lakshmi Venkateswara Agencies</div>
              <div className="brand-sub">AUTHORIZED BEVERAGE DEALERSHIP • EST. NOV 2026</div>
            </div>
          </a>

          {portalView === 'website' ? (
            <nav className="nav-links">
              <a href="#products">Products</a>
              <a href="#rates">Rate Card</a>
              <a href="#villages">Villages</a>
              <a href="#godown">Godown &amp; Map</a>
            </nav>
          ) : null}

          <div className="nav-actions">
            {uid && profile ? (
              <>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => setPortalView(portalView === 'portal' ? 'website' : 'portal')}
                >
                  <Store size={15} />
                  {portalView === 'portal'
                    ? 'Public Website'
                    : isAdmin
                      ? 'Open Admin Portal'
                      : 'Open Web Store'}
                </button>
                <button className="btn btn-primary btn-sm" onClick={handleLogout}>
                  <LogOut size={15} /> Logout
                </button>
              </>
            ) : (
              <>
                <a
                  href={ANDROID_APK_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <Download size={15} /> Get App
                </a>
                <button className="btn btn-primary btn-sm" onClick={() => setAuthOpen(true)}>
                  <LogIn size={15} /> Retailer / Admin Login
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Signed-in Portal OR Public Official Website */}
      {uid && profile && portalView === 'portal' ? (
        isAdmin ? (
          <AdminPortal catalog={catalog} />
        ) : (
          <RetailerPortal uid={uid} retailer={profile} catalog={catalog} />
        )
      ) : (
        <main id="top">
          {/* Hero */}
          <section className="hero">
            <div className="container hero-grid">
              <div>
                <div className="hero-badge">
                  <ShieldCheck size={15} /> Official Wholesale Partner • Undrajavaram &amp; Tanuku
                </div>
                <h1>Refresh Your Store with Genuine Wholesale Beverages</h1>
                <p>
                  Serving nearly 200+ kirana stores, supermarkets, and hotels across 7–8
                  surrounding villages with direct company cases, transparent wholesale pricing,
                  and complimentary Kinley water bottle offers.
                </p>
                <div className="hero-ctas">
                  <button className="btn btn-white" onClick={() => setAuthOpen(true)}>
                    <LogIn size={17} /> Order Online / Login
                  </button>
                  <a
                    href={ANDROID_APK_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-dark"
                  >
                    <Download size={17} /> Download Android App (APK)
                  </a>
                </div>
                <div className="hero-stats">
                  <div className="hero-stat">
                    <strong>200+</strong>
                    <span>Retail Shops</span>
                  </div>
                  <div className="hero-stat">
                    <strong>13+</strong>
                    <span>Beverage Lines</span>
                  </div>
                  <div className="hero-stat">
                    <strong>Mon–Sat</strong>
                    <span>8 AM – 8 PM</span>
                  </div>
                </div>
              </div>

              <PhoneEmulatorDemo />
            </div>
          </section>

          {/* Products & Pack Showcase */}
          <section id="products" className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <div className="section-kicker">Product Catalog</div>
                  <h2 className="section-title">Brands We Supply</h2>
                  <p className="section-sub">
                    Genuine cases from 200 ml RGB glass bottles to 2.25 L party packs
                  </p>
                </div>
                <div className="chips">
                  {['All', 'Soft Drinks', 'Juices', 'Water', 'Soda'].map((c) => (
                    <button
                      key={c}
                      className={`chip ${category === c ? 'active' : ''}`}
                      onClick={() => setCategory(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="products-grid">
                {visibleCatalog.map((product) => (
                  <div key={product.id} className="product-card">
                    <div className="product-thumb">
                      <img src={getImageUrl(product.imageKey)} alt={product.name} />
                    </div>
                    <div>
                      <div className="product-cat">{product.category}</div>
                      <div className="product-name">{product.name}</div>
                      <div className="product-pack">{product.subtitle}</div>
                    </div>
                    <div className="variant-pills">
                      {product.variants.map((v) => (
                        <span key={v.id} className="variant-pill">
                          {v.label} {v.price > 0 ? `• ₹${v.price}` : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Wholesale Rate Card Table */}
          <section id="rates" className="section" style={{ background: '#ffffff', borderTop: '1px solid #e5e7eb', borderBottom: '1px solid #e5e7eb' }}>
            <div className="container">
              <div className="section-header">
                <div>
                  <div className="section-kicker">Transparent Pricing</div>
                  <h2 className="section-title">Wholesale Case Rate Card</h2>
                  <p className="section-sub">
                    Official per-case dealer pricing &amp; free Kinley water bottle schemes
                  </p>
                </div>
              </div>

              <div className="table-card">
                <table className="rate-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Pack Size</th>
                      <th>Case Rate</th>
                      <th>Free Water Offer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {catalog.flatMap((p) =>
                      p.variants.map((v, idx) => (
                        <tr key={v.id}>
                          <td style={{ fontWeight: 800 }}>{idx === 0 ? p.name : ''}</td>
                          <td>{v.label}</td>
                          <td style={{ fontWeight: 800, color: '#d71920' }}>
                            {formatPrice(v.price)}
                          </td>
                          <td>
                            {v.freeWaterBottles ? (
                              <span className="badge-offer">+{v.freeWaterBottles} Bottles Free</span>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      )),
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Villages We Serve */}
          <section id="villages" className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <div className="section-kicker">Delivery Territory</div>
                  <h2 className="section-title">Villages Under LV Agencies</h2>
                  <p className="section-sub">
                    Direct wholesale beverage supply across {villages.length} authorized villages
                    around Undrajavaram &amp; Tanuku
                  </p>
                </div>
              </div>

              <div className="villages-grid">
                {villages.map((village, idx) => {
                  const info = getVillageInfo(village);
                  return (
                    <div key={village} className="village-card">
                      <div className="village-img-wrap">
                        <img src={info.image} alt={`${village} main area`} />
                        <span className="village-route-badge">Route {idx + 1}</span>
                      </div>
                      <div className="village-card-body">
                        <div className="village-card-top">
                          <h3 className="village-card-name">{village}</h3>
                          <MapPin size={16} color="#d71920" />
                        </div>
                        <p className="village-card-areas">{info.areas}</p>
                        <p className="village-card-sub">
                          Authorized Retailer Supply • East Godavari, AP
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Godown & Contact */}
          <section id="godown" className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <div className="section-kicker">Visit or Contact Us</div>
                  <h2 className="section-title">Godown Location &amp; Business Details</h2>
                </div>
              </div>

              <div className="godown-grid">
                <div className="info-card">
                  <div className="info-item">
                    <div className="info-icon"><MapPin size={19} /></div>
                    <div>
                      <strong style={{ fontSize: 15 }}>Undrajavaram High School, Tanuku, AP</strong>
                      <p style={{ fontSize: 13.5, color: '#4b5563', marginTop: 2 }}>
                        12-414/1, Beside Z.P. High School, Main Road, Veera Raghava Nagar,
                        Undrajavaram, Tanuku, East Godavari, AP – 534211
                      </p>
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-icon"><Clock size={19} /></div>
                    <div>
                      <strong style={{ fontSize: 14 }}>Working Hours</strong>
                      <p style={{ fontSize: 13.5, color: '#4b5563' }}>
                        Monday – Saturday: 8:00 AM to 8:00 PM (Sunday Closed)
                      </p>
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-icon"><UserCheck size={19} /></div>
                    <div>
                      <strong style={{ fontSize: 14 }}>Proprietor &amp; GSTIN</strong>
                      <p style={{ fontSize: 13.5, color: '#4b5563' }}>
                        Sathish Gandrothu • GST: 37AWJPG7068B2ZH
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 6 }}>
                    <a href="tel:+919705567345" className="btn btn-primary btn-sm">
                      <Phone size={15} /> Call +91 97055 67345
                    </a>
                    <a
                      href="https://wa.me/919705567345"
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-success btn-sm"
                    >
                      <MessageCircle size={15} /> WhatsApp
                    </a>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Undrajavaram+High+School,+Tanuku,+AP"
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      <ExternalLink size={15} /> Open Google Maps
                    </a>
                  </div>
                </div>

                <div className="map-frame">
                  <iframe
                    title="LV Agencies Godown Location"
                    width="100%"
                    height="100%"
                    style={{ border: 0, minHeight: 320 }}
                    loading="lazy"
                    src="https://www.google.com/maps?q=Undrajavaram+High+School,Tanuku,Andhra+Pradesh&output=embed"
                  />
                </div>
              </div>

              <div className="dealer-spotlight-card">
                <button
                  type="button"
                  className="dealer-spotlight-img-wrap"
                  onClick={() => setDealerFullOpen(true)}
                  aria-label="View dealer office photo in full screen"
                >
                  <img
                    src="/images/sathish-office.jpg"
                    alt="Sathish Gandrothu — Authorized Dealer, Undrajavaram Depot"
                  />
                </button>
                <div className="dealer-spotlight-body">
                  <div className="section-kicker">Undrajavaram Depot • Proprietor &amp; Dealer</div>
                  <h3 className="dealer-spotlight-title">Sathish Gandrothu</h3>
                  <p className="dealer-spotlight-copy">
                    Leading Lakshmi Venkateswara Agencies since November 2026, supplying genuine
                    Coca-Cola, Thums Up, Sprite, Fanta, Limca, Maaza, Minute Maid, and Kinley
                    cases directly from our Undrajavaram depot to nearly 200 surrounding retail
                    shops across 7 villages.
                  </p>
                </div>
              </div>

              <div className="godown-gallery-section">
                <h3 className="godown-gallery-title">Inside Our Godown</h3>
                <div className="godown-gallery-grid">
                  {[1, 2, 3, 4, 5].map((num, idx) => (
                    <button
                      key={`godown-${num}`}
                      type="button"
                      className="godown-photo-card"
                      onClick={() => setGodownModalIndex(idx)}
                      aria-label={`View Godown Photo ${num} in full screen`}
                    >
                      <img
                        src={`/images/godown/Godown${num}.png`}
                        alt={`LV Agencies Godown ${num}`}
                        loading="lazy"
                      />
                      <span className="godown-zoom-pill">View Full</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {godownModalIndex !== null && (
        <div
          className="godown-lightbox-overlay"
          onClick={() => setGodownModalIndex(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="godown-lightbox-top" onClick={(e) => e.stopPropagation()}>
            <span>Godown Photo {godownModalIndex + 1} of 5</span>
            <button
              type="button"
              className="godown-lightbox-close"
              onClick={() => setGodownModalIndex(null)}
            >
              ✕ Close
            </button>
          </div>
          <div className="godown-lightbox-body" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="godown-lightbox-arrow"
              onClick={() => setGodownModalIndex((prev) => (prev === null ? 0 : (prev + 4) % 5))}
              aria-label="Previous photo"
            >
              ‹
            </button>
            <img
              src={`/images/godown/Godown${godownModalIndex + 1}.png`}
              alt={`LV Agencies Godown ${godownModalIndex + 1}`}
              className="godown-lightbox-img"
            />
            <button
              type="button"
              className="godown-lightbox-arrow"
              onClick={() => setGodownModalIndex((prev) => (prev === null ? 0 : (prev + 1) % 5))}
              aria-label="Next photo"
            >
              ›
            </button>
          </div>
        </div>
      )}

      <footer className="footer no-print">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <strong style={{ color: '#ffffff' }}>Lakshmi Venkateswara Agencies</strong> • Established Nov 2026
            <div style={{ marginTop: 4 }}>Undrajavaram, Tanuku, East Godavari, AP – 534211</div>
          </div>
          <div>
            <div>Phone: +91 97055 67345 • sathishgandrothu27@gmail.com</div>
            <div style={{ marginTop: 4 }}>GSTIN: 37AWJPG7068B2ZH</div>
          </div>
        </div>
      </footer>

      {authOpen ? (
        <AuthModal onClose={() => setAuthOpen(false)} onSuccess={() => setAuthOpen(false)} />
      ) : null}

      {dealerFullOpen && (
        <div
          className="godown-lightbox-overlay"
          onClick={() => setDealerFullOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="godown-lightbox-top" onClick={(e) => e.stopPropagation()}>
            <span>Sathish Gandrothu • Undrajavaram Depot</span>
            <button
              type="button"
              className="godown-lightbox-close"
              onClick={() => setDealerFullOpen(false)}
            >
              ✕ Close
            </button>
          </div>
          <div className="godown-lightbox-body" onClick={() => setDealerFullOpen(false)}>
            <img
              src="/images/sathish-office.jpg"
              alt="Sathish Gandrothu — Undrajavaram Depot"
              className="godown-lightbox-img"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}
