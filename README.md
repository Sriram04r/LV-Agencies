# Lakshmi Venkateswara Agencies (LV Agencies)

Official wholesale beverage ordering **Mobile App** (Retailer & Admin) and **Web Portal** for **Lakshmi Venkateswara Agencies**, an authorized beverage dealership serving retail shops around **Undrajavaram & Tanuku, East Godavari, Andhra Pradesh**.

---

## Live Links

- **Official Website:** `<YOUR_WEBSITE_URL>`
- **Android APK Download:** `<YOUR_APK_DOWNLOAD_URL>`
- **GitHub Repository:** https://github.com/Sriram04r/LV-Agencies

---

## Business & Godown Details

- **Dealership:** Lakshmi Venkateswara Agencies (Established Nov 2026)
- **Proprietor:** Sathish Gandrothu
- **Godown Address:** 12-414/1, Beside Z.P. High School, Main Road, Veera Raghava Nagar, Undrajavaram, Tanuku, East Godavari, AP – 534211
- **Working Hours:** Monday – Saturday, 8:00 AM to 8:00 PM (Sunday Closed)
- **Contact:** +91 97055 67345 | sathishgandrothu27@gmail.com
- **GSTIN:** `37AWJPG7068B2ZH`

### Authorized Service Villages
1. Undrajavaram
2. Palangi
3. Chivatam
4. Savaram
5. Mortha
6. Velagadurru
7. Taatiparru

---

## Key Features

### Retailer App (Android)
- **Pack-Size Variant Catalog:** Browse Coca-Cola, Thums Up, Sprite, Fanta, Limca, Charged, Maaza, Minute Maid Pulpy Orange, Minute Maid Apple, Kinley Water, Kinley Soda, Jeera Soda, and Kinley Nimma Soda by exact pack size (200 ml RGB, 250 ml, 600 ml PET, 750 ml, 1 L, 2.25 L).
- **Smart Cart & Checkout:** Per-variant cart controls, delivery slot selection, daily delivery cap awareness, and wishlist.
- **Complimentary Gift Selection (Water Bottles or Tetra Packs):**
  - Free Kinley Water Bottles (₹13 value each) can be swapped at checkout for **Maaza** or **Minute Maid Apple Tetra Packs** (₹8 each), automatically calculating free packs + optional extra pack balance.
- **Payment Options:** Direct **UPI** (with UTR reference submission) and **Cash on Delivery (COD)**.
- **1-Tap Shop GPS Location:** Pin exact shop coordinates during registration or in Profile Settings so delivery drivers can navigate directly to the shop.
- **Live Order Tracking & Lock-Screen Alerts:** Real-time status updates (`Order Placed` → `Processing` → `Out for Delivery` → `Delivered`) with push notifications.
- **About LV Agencies (Blog & Rate Card):** Story, wholesale case price table, service villages gallery, Godown photo gallery with full-screen viewer, and Google Maps godown pin.

### Admin App (Android)
- **Delivery Queue & History:** View active orders by status, inspect per-pack-size breakdowns, verify UPI UTR payments, and separate delivered order history.
- **Direct Shop Navigation:** Tap **Navigate** at the bottom of any order card (or **Map** in Retailers) to open Google Maps directly to the retailer's pinned GPS location.
- **Village Retailers Management:** Approve, block, and filter retailers by village, manage the authorized villages list, and handle password reset requests.
- **Control Center:**
  - Set daily delivery limits, pause/resume orders, toggle delivery slots, and update the Agency UPI ID.
  - **Godown Loading Sheet:** Auto-totaled cases to load plus separate counts for Free Water Bottles, Maaza Tetra Packs, and Minute Maid Apple Tetra Packs.
  - **Live Case Prices & Free Water Editor:** Update case prices and free water bottle offers live via Firestore without rebuilding the APK.
- **Lock-Screen Push Notifications:** Instant alerts with shop name, owner name, and village when a retailer places an order.

### Official Website (`web/`)
- Public storefront with live wholesale Rate Card, Authorized Villages cards, Godown gallery with full-screen lightbox, and Google Maps embed.
- **Interactive Phone Emulator Demo:** Preview both Retailer and Admin app flows directly on the website.
- **Web Retailer Store & Admin Portal:** Sign in to place web orders, manage deliveries, view the printable Godown Loading Sheet, and edit live prices & offers.

---

## Tech Stack

- **Mobile App:** React Native, Expo (SDK 58), TypeScript, React Navigation, Expo Notifications, Expo Location
- **Website:** React, TypeScript, Vite, Lucide Icons
- **Backend & Real-Time Sync:** Firebase Authentication & Cloud Firestore

---

## Running Locally

### Mobile App (Expo)
```powershell
npm install
npx expo start -c
```

### Website
```powershell
cd web
npm install
npm run dev
```
