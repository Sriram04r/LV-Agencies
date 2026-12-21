import { useEffect, useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { productImages } from '../assets/productImages';
import BrandLogo from '../components/common/BrandLogo';
import ScreenHeader from '../components/common/ScreenHeader';
import { useCart } from '../context/CartContext';
import type { MainStackParamList } from '../Navigation/Mainnavigator';
import { subscribeVillages } from '../Services/firestoreService';
import { colors, radii } from '../theme/theme';
import { DEFAULT_VILLAGES, formatPrice } from '../types/models';

type Props = NativeStackScreenProps<MainStackParamList, 'AboutUs'>;

const BRAND_SHOWCASE = [
  { name: 'Coca-Cola', image: productImages.cocaCola1L },
  { name: 'Thums Up', image: productImages.thumsUpMain },
  { name: 'Sprite', image: productImages.spriteMain },
  { name: 'Fanta', image: productImages.fantaMain },
  { name: 'Limca', image: productImages.limcaMain },
  { name: 'Maaza', image: productImages.maazaMain },
  { name: 'Pulpy Orange', image: productImages.pulpyMain },
  { name: 'Kinley Water', image: productImages.kinleyWaterCategory },
  { name: 'Kinley Soda', image: productImages.kinleySodaCategory },
];

const VILLAGE_META: Record<string, { image: ImageSourcePropType; areas: string }> = {
  undrajavaram: {
    image: require('../assets/images/villages/undrajavaram.jpg'),
    areas: 'Veera Raghava Nagar, Z.P. High School Rd, Main Road',
  },
  palangi: {
    image: require('../assets/images/villages/palangi.jpg'),
    areas: 'Main Road, Bazar Centre, Kirana Market',
  },
  chivatam: {
    image: require('../assets/images/villages/chivatam.jpg'),
    areas: 'Main Market Road, Railway Gate, Kirana Bazar',
  },
  savaram: {
    image: require('../assets/images/villages/savaram.jpg'),
    areas: 'Canal Road, Village Centre, Main Street',
  },
  mortha: {
    image: require('../assets/images/villages/mortha.jpg'),
    areas: 'Main Bazar, Temple Street, Panchayat Centre',
  },
  velagadurru: {
    image: require('../assets/images/villages/velagadurru.jpg'),
    areas: 'Canal Bank Road, Main Road, Bus Stop Centre',
  },
  taatiparru: {
    image: require('../assets/images/villages/taatiparru.jpg'),
    areas: 'Main Junction, Market Road, Bus Stand Area',
  },
};

const DEALER_OFFICE_PHOTO = require('../assets/images/sathish-office.jpg');

const GODOWN_PHOTOS: ImageSourcePropType[] = [
  require('../assets/images/Godown/Godown1.png'),
  require('../assets/images/Godown/Godown2.png'),
  require('../assets/images/Godown/Godown3.png'),
  require('../assets/images/Godown/Godown4.png'),
  require('../assets/images/Godown/Godown5.png'),
];

export default function AboutUsScreen({ navigation }: Props) {
  const { products } = useCart();
  const [villages, setVillages] = useState<string[]>(DEFAULT_VILLAGES);
  const [godownModalIndex, setGodownModalIndex] = useState<number | null>(null);
  const [showDealerFull, setShowDealerFull] = useState(false);

  useEffect(() => {
    return subscribeVillages(setVillages);
  }, []);

  function openCall() {
    Linking.openURL('tel:+919705567345').catch(() => {});
  }

  function openWhatsApp() {
    Linking.openURL('https://wa.me/919705567345').catch(() => {});
  }

  function openEmail() {
    Linking.openURL('mailto:sathishgandrothu27@gmail.com').catch(() => {});
  }

  function openGodownMap() {
    const query = encodeURIComponent('Undrajavaram High School, Tanuku, AP');
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(() => {});
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="About LV Agencies" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero Brand Card */}
        <View style={styles.heroCard}>
          <BrandLogo />
          <Text style={styles.heroTitle}>Lakshmi Venkateswara Agencies</Text>
          <View style={styles.estPill}>
            <Text style={styles.estText}>ESTABLISHED NOV 2026 • AUTHORIZED DEALERSHIP</Text>
          </View>
          <Text style={styles.heroSub}>
            Your Trusted Wholesale Beverage Partner in Tanuku & East Godavari
          </Text>
        </View>

        {/* Key Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>200+</Text>
            <Text style={styles.statLabel}>Surrounding Shops</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>13+</Text>
            <Text style={styles.statLabel}>Beverage Lines</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>Mon–Sat</Text>
            <Text style={styles.statLabel}>8 AM – 8 PM</Text>
          </View>
        </View>

        {/* Agency Story / Blog Post */}
        <View style={styles.blogCard}>
          <Text style={styles.blogKicker}>OUR STORY</Text>
          <Text style={styles.blogHeading}>
            Serving Local Retailers with Speed, Quality & Genuine Stock
          </Text>

          <View style={styles.ownerRow}>
            <View style={styles.ownerBadge}>
              <Text style={styles.ownerInitial}>S</Text>
            </View>
            <View>
              <Text style={styles.ownerName}>Sathish Gandrothu</Text>
              <Text style={styles.ownerRole}>Founder, Proprietor &amp; Authorized Dealer</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.dealerPhotoWrap}
            activeOpacity={0.9}
            onPress={() => setShowDealerFull(true)}
          >
            <Image
              source={DEALER_OFFICE_PHOTO}
              style={styles.dealerPhotoImg}
              resizeMode="cover"
            />
            <Text style={styles.dealerPhotoCaption}>
              Sathish Gandrothu at Undrajavaram Depot Office • LV Agencies
            </Text>
          </TouchableOpacity>

          <Text style={styles.blogParagraph}>
            Established in November 2026, Lakshmi Venkateswara Agencies was built to make
            wholesale beverage ordering fast, transparent, and dependable for kirana stores,
            supermarkets, hotels, and local retailers around Tanuku and Undrajavaram.
          </Text>
          <Text style={[styles.blogParagraph, styles.blogParagraphLast]}>
            Today, we proudly supply nearly 200 surrounding retail shops with fresh stock across
            carbonated soft drinks, fruit juices, packaged drinking water, and club soda—complete
            with wholesale case pricing and free water bottle schemes.
          </Text>
        </View>

        {/* Brand & Product Gallery */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Brands We Stock & Supply</Text>
          <Text style={styles.sectionSub}>
            Genuine company cases from 160 ml Tetra packs to 2.25 L party bottles
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.galleryRow}
          >
            {BRAND_SHOWCASE.map((item) => (
              <View key={item.name} style={styles.galleryTile}>
                <View style={styles.galleryImgBox}>
                  <Image source={item.image} style={styles.galleryImg} resizeMode="contain" />
                </View>
                <Text style={styles.galleryName} numberOfLines={1}>
                  {item.name}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Wholesale Case Price Table */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Wholesale Case Price List</Text>
          <Text style={styles.sectionSub}>
            Per-case rates & free Kinley water bottle offers for retailers
          </Text>

          <View style={styles.tableWrap}>
            <View style={styles.tableHeaderRow}>
              <Text style={[styles.tableHeaderCell, styles.colItem]}>Product</Text>
              <Text style={[styles.tableHeaderCell, styles.colPack]}>Pack Size</Text>
              <Text style={[styles.tableHeaderCell, styles.colPrice]}>Case Rate</Text>
              <Text style={[styles.tableHeaderCell, styles.colOffer]}>Free Water</Text>
            </View>

            {products.flatMap((product) =>
              product.variants.map((variant, vIdx) => ({
                key: variant.id,
                productName: vIdx === 0 ? product.name : '',
                pack: variant.label,
                price: variant.price,
                freeWater: variant.freeWaterBottles ?? 0,
              })),
            ).map((row, idx) => (
              <View
                key={row.key}
                style={[styles.tableRow, idx % 2 === 1 && styles.tableRowAlt]}
              >
                <Text
                  style={[styles.tableCell, styles.colItem, styles.cellStrong]}
                  numberOfLines={2}
                >
                  {row.productName}
                </Text>
                <Text style={[styles.tableCell, styles.colPack]} numberOfLines={2}>
                  {row.pack}
                </Text>
                <Text style={[styles.tableCell, styles.colPrice, styles.cellPrice]}>
                  {row.price > 0 ? formatPrice(row.price) : 'TBD'}
                </Text>
                <Text style={[styles.tableCell, styles.colOffer, row.freeWater > 0 && styles.cellOffer]}>
                  {row.freeWater > 0 ? `+${row.freeWater} btl` : '—'}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Villages Under LV Agencies */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Villages Under LV Agencies</Text>
          <Text style={styles.sectionSub}>
            Direct wholesale delivery across {villages.length} authorized villages
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.villageCardsRow}
          >
            {villages.map((village, idx) => {
              const info = VILLAGE_META[village.trim().toLowerCase()] ?? {
                image: productImages.heroBanner,
                areas: 'Main Bazar & Surrounding Kirana Shops',
              };
              return (
                <View key={village} style={styles.villageCard}>
                  <Image source={info.image} style={styles.villageImg} resizeMode="cover" />
                  <View style={styles.routeBadge}>
                    <Text style={styles.routeBadgeText}>Route {idx + 1}</Text>
                  </View>
                  <View style={styles.villageBody}>
                    <Text style={styles.villageName}>{village}</Text>
                    <Text style={styles.villageAreas} numberOfLines={2}>
                      {info.areas}
                    </Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>

        {/* Our Godown & Stock Gallery */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Our Godown & Stock</Text>
          <Text style={styles.sectionSub}>
            Inside LV Agencies warehouse near Undrajavaram High School, Tanuku
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.godownGalleryRow}
          >
            {GODOWN_PHOTOS.map((photo, idx) => (
              <TouchableOpacity
                key={`godown-${idx + 1}`}
                style={styles.godownPhotoCard}
                activeOpacity={0.9}
                onPress={() => setGodownModalIndex(idx)}
              >
                <Image source={photo} style={styles.godownPhotoImg} resizeMode="contain" />
                <View style={styles.godownZoomHint}>
                  <Text style={styles.godownZoomHintText}>Tap to view full</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Godown Address, Timings & GST */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Godown & Business Details</Text>

          <View style={styles.infoRow}>
            <Text style={styles.locationPinIcon}>📍</Text>
            <View style={styles.infoBody}>
              <Text style={styles.infoLabel}>Godown Location</Text>
              <Text style={styles.godownLandmark}>
                Undrajavaram High School, Tanuku, AP
              </Text>
              <Text style={styles.infoValue}>
                12-414/1, Beside Z.P. High School, Main Road, Veera Raghava Nagar, Undrajavaram,
                Tanuku, East Godavari, AP – 534211
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.mapBtn} onPress={openGodownMap} activeOpacity={0.85}>
            <Text style={styles.mapBtnText}>📍 Open Location in Google Maps →</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🕒</Text>
            <View style={styles.infoBody}>
              <Text style={styles.infoLabel}>Working Days & Timings</Text>
              <Text style={styles.infoValue}>Monday – Saturday: 8:00 AM to 8:00 PM</Text>
              <Text style={styles.infoMuted}>Sunday: Closed</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🧾</Text>
            <View style={styles.infoBody}>
              <Text style={styles.infoLabel}>GSTIN</Text>
              <Text style={styles.infoValue}>37AWJPG7068B2ZH</Text>
            </View>
          </View>
        </View>

        {/* Direct Contact Actions */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Connect with LV Agencies</Text>
          <Text style={styles.sectionSub}>
            +91 97055 67345 • sathishgandrothu27@gmail.com
          </Text>

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.callBtn} onPress={openCall} activeOpacity={0.85}>
              <Text style={styles.callBtnText}>📞 Call Now</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.waBtn} onPress={openWhatsApp} activeOpacity={0.85}>
              <Text style={styles.waBtnText}>💬 WhatsApp</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.emailBtn} onPress={openEmail} activeOpacity={0.85}>
            <Text style={styles.emailBtnText}>✉️  Email sathishgandrothu27@gmail.com</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={godownModalIndex !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setGodownModalIndex(null)}
      >
        <View style={styles.fullViewerBackdrop}>
          <View style={styles.fullViewerTopBar}>
            <Text style={styles.fullViewerCounter}>
              {godownModalIndex !== null
                ? `Godown Photo ${godownModalIndex + 1} of ${GODOWN_PHOTOS.length}`
                : ''}
            </Text>
            <TouchableOpacity
              style={styles.fullViewerCloseBtn}
              onPress={() => setGodownModalIndex(null)}
            >
              <Text style={styles.fullViewerCloseText}>✕ Close</Text>
            </TouchableOpacity>
          </View>

          <Pressable
            style={styles.fullViewerImageWrap}
            onPress={() => setGodownModalIndex(null)}
          >
            {godownModalIndex !== null ? (
              <Image
                source={GODOWN_PHOTOS[godownModalIndex]}
                style={styles.fullViewerImage}
                resizeMode="contain"
              />
            ) : null}
          </Pressable>

          <View style={styles.fullViewerNavRow}>
            <TouchableOpacity
              style={styles.fullViewerNavBtn}
              onPress={() =>
                setGodownModalIndex((prev) =>
                  prev === null ? 0 : (prev - 1 + GODOWN_PHOTOS.length) % GODOWN_PHOTOS.length,
                )
              }
            >
              <Text style={styles.fullViewerNavText}>‹ Prev</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.fullViewerNavBtn}
              onPress={() =>
                setGodownModalIndex((prev) =>
                  prev === null ? 0 : (prev + 1) % GODOWN_PHOTOS.length,
                )
              }
            >
              <Text style={styles.fullViewerNavText}>Next ›</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDealerFull}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDealerFull(false)}
      >
        <View style={styles.fullViewerBackdrop}>
          <View style={styles.fullViewerTopBar}>
            <Text style={styles.fullViewerCounter}>
              Sathish Gandrothu • Undrajavaram Depot
            </Text>
            <TouchableOpacity
              style={styles.fullViewerCloseBtn}
              onPress={() => setShowDealerFull(false)}
            >
              <Text style={styles.fullViewerCloseText}>✕ Close</Text>
            </TouchableOpacity>
          </View>

          <Pressable
            style={styles.fullViewerImageWrap}
            onPress={() => setShowDealerFull(false)}
          >
            <Image
              source={DEALER_OFFICE_PHOTO}
              style={styles.fullViewerImage}
              resizeMode="contain"
            />
          </Pressable>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  heroCard: {
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    padding: 22,
    alignItems: 'center',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 14,
  },
  estPill: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 8,
  },
  estText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  heroSub: {
    color: '#FFE4E6',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 10,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.divider,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 3,
  },
  blogCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  blogKicker: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 1,
  },
  blogHeading: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '900',
    color: colors.textPrimary,
    marginTop: 4,
    marginBottom: 14,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderRadius: radii.md,
    padding: 10,
    marginBottom: 14,
  },
  ownerBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  ownerInitial: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  ownerName: { fontSize: 14.5, fontWeight: '800', color: colors.textPrimary },
  ownerRole: { fontSize: 12, color: colors.textSecondary, marginTop: 1 },
  dealerPhotoWrap: {
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.inputBg,
    marginBottom: 14,
  },
  dealerPhotoImg: {
    width: '100%',
    height: 220,
  },
  dealerPhotoCaption: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 7,
    paddingHorizontal: 10,
    backgroundColor: colors.inputBg,
  },
  blogParagraph: {
    fontSize: 13.5,
    lineHeight: 21,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  blogParagraphLast: { marginBottom: 0 },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.textPrimary,
  },
  sectionSub: {
    fontSize: 12.5,
    color: colors.textSecondary,
    marginTop: 3,
    marginBottom: 12,
  },
  tableWrap: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: colors.charcoal,
    paddingVertical: 9,
    paddingHorizontal: 8,
  },
  tableHeaderCell: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  tableRowAlt: {
    backgroundColor: colors.inputBg,
  },
  tableCell: {
    fontSize: 11.5,
    color: colors.textPrimary,
  },
  colItem: { flex: 1.35, paddingRight: 4 },
  colPack: { flex: 1.2, paddingRight: 4 },
  colPrice: { flex: 0.8, textAlign: 'right', paddingRight: 6 },
  colOffer: { flex: 0.85, textAlign: 'right' },
  cellStrong: { fontWeight: '800', color: colors.textPrimary },
  cellPrice: { fontWeight: '800', color: colors.primary },
  cellOffer: { fontWeight: '800', color: colors.success },
  galleryRow: {
    gap: 10,
    paddingRight: 4,
  },
  galleryTile: {
    width: 88,
    alignItems: 'center',
  },
  galleryImgBox: {
    width: 88,
    height: 88,
    borderRadius: radii.md,
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  galleryImg: { width: '100%', height: '100%' },
  galleryName: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 6,
  },
  infoIcon: { fontSize: 18, width: 30, marginTop: 1 },
  locationPinIcon: { fontSize: 22, width: 32, marginTop: 1 },
  infoBody: { flex: 1 },
  infoLabel: { fontSize: 13, fontWeight: '800', color: colors.textSecondary },
  godownLandmark: {
    fontSize: 15.5,
    fontWeight: '900',
    color: colors.primary,
    marginTop: 3,
    marginBottom: 3,
  },
  infoValue: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 2,
  },
  infoMuted: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 2,
  },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: 10 },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  callBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  waBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  emailBtn: {
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1.2,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emailBtnText: { color: colors.textPrimary, fontSize: 13, fontWeight: '700' },
  mapBtn: {
    marginTop: 10,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapBtnText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
  },
  villageCardsRow: {
    gap: 12,
    paddingRight: 4,
  },
  villageCard: {
    width: 196,
    backgroundColor: colors.inputBg,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.divider,
    overflow: 'hidden',
  },
  villageImg: {
    width: '100%',
    height: 108,
  },
  routeBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(17, 24, 39, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  routeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  villageBody: {
    padding: 10,
  },
  villageName: {
    fontSize: 14.5,
    fontWeight: '900',
    color: colors.textPrimary,
  },
  villageAreas: {
    fontSize: 11.5,
    color: colors.textSecondary,
    marginTop: 3,
    lineHeight: 16,
  },
  godownGalleryRow: {
    gap: 12,
    paddingRight: 4,
  },
  godownPhotoCard: {
    width: 240,
    height: 170,
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: '#111827',
  },
  godownPhotoImg: {
    width: '100%',
    height: '100%',
  },
  godownZoomHint: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(17, 24, 39, 0.78)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  godownZoomHintText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  fullViewerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.94)',
    justifyContent: 'space-between',
    paddingVertical: 40,
    paddingHorizontal: 14,
  },
  fullViewerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  fullViewerCounter: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  fullViewerCloseBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
  },
  fullViewerCloseText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  fullViewerImageWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 12,
  },
  fullViewerImage: {
    width: '100%',
    height: '100%',
  },
  fullViewerNavRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  fullViewerNavBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: radii.pill,
  },
  fullViewerNavText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
