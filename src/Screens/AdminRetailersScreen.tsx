import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppIcon from '../components/common/AppIcon';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import {
  clearRetailerPasswordReset,
  saveVillagesList,
  subscribeAllRetailers,
  subscribeVillages,
  updateRetailerApproval,
} from '../Services/firestoreService';
import { openLocationInMaps } from '../Services/locationService';
import { colors, radii } from '../theme/theme';
import {
  DEFAULT_VILLAGES,
  type ApprovalStatus,
  type RetailerProfile,
} from '../types/models';

const STATUS_TABS: Array<'All' | 'Pending' | 'Approved' | 'Blocked'> = [
  'All',
  'Pending',
  'Approved',
  'Blocked',
];

function effectiveStatus(r: RetailerProfile): ApprovalStatus {
  return r.approvalStatus ?? 'approved';
}

export default function AdminRetailersScreen() {
  const { signOut } = useAuth();
  const [retailers, setRetailers] = useState<RetailerProfile[]>([]);
  const [villages, setVillages] = useState<string[]>(DEFAULT_VILLAGES);
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<(typeof STATUS_TABS)[number]>('All');
  const [selectedVillage, setSelectedVillage] = useState<string>('All');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);
  const [villageModalVisible, setVillageModalVisible] = useState(false);
  const [newVillageText, setNewVillageText] = useState('');

  useEffect(() => {
    const u1 = subscribeAllRetailers(setRetailers);
    const u2 = subscribeVillages(setVillages);
    return () => {
      u1();
      u2();
    };
  }, []);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let blocked = 0;
    for (const r of retailers) {
      const s = effectiveStatus(r);
      if (s === 'pending') pending += 1;
      else if (s === 'blocked') blocked += 1;
      else approved += 1;
    }
    return { pending, approved, blocked };
  }, [retailers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return retailers.filter((r) => {
      const s = effectiveStatus(r);
      if (statusTab === 'Pending' && s !== 'pending') return false;
      if (statusTab === 'Approved' && s !== 'approved') return false;
      if (statusTab === 'Blocked' && s !== 'blocked') return false;

      if (selectedVillage !== 'All') {
        const vMatch =
          (r.village ?? '').toLowerCase() === selectedVillage.toLowerCase() ||
          (r.shopAddress ?? '').toLowerCase().includes(selectedVillage.toLowerCase());
        if (!vMatch) return false;
      }

      if (!q) return true;
      return (
        (r.shopName ?? '').toLowerCase().includes(q) ||
        (r.fullName ?? '').toLowerCase().includes(q) ||
        (r.phone ?? '').toLowerCase().includes(q) ||
        (r.village ?? '').toLowerCase().includes(q)
      );
    });
  }, [retailers, search, statusTab, selectedVillage]);

  async function handleApproval(r: RetailerProfile, next: ApprovalStatus) {
    if (!r.uid) return;
    setUpdatingUid(r.uid);
    try {
      await updateRetailerApproval(r.uid, next);
    } catch {
      Alert.alert('Update Failed', 'Could not update retailer status.');
    } finally {
      setUpdatingUid(null);
    }
  }

  async function handleAddVillage() {
    const trimmed = newVillageText.trim();
    if (!trimmed) return;
    if (villages.some((v) => v.toLowerCase() === trimmed.toLowerCase())) {
      setNewVillageText('');
      return;
    }
    const next = [...villages, trimmed];
    setVillages(next);
    setNewVillageText('');
    await saveVillagesList(next).catch(() => {});
  }

  async function handleRemoveVillage(name: string) {
    if (villages.length <= 1) return;
    const next = villages.filter((v) => v !== name);
    setVillages(next);
    if (selectedVillage === name) setSelectedVillage('All');
    await saveVillagesList(next).catch(() => {});
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerBrandRow}>
          <BrandLogo compact />
          <View>
            <Text style={styles.kicker}>LV AGENCIES ADMIN</Text>
            <Text style={styles.title}>Village Retailers</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summaryBar}>
        <Text style={styles.summaryText}>
          Total: <Text style={styles.summaryStrong}>{retailers.length}</Text> • Pending:{' '}
          <Text style={styles.summaryWarn}>{counts.pending}</Text> • Approved:{' '}
          <Text style={styles.summaryGood}>{counts.approved}</Text>
        </Text>
        <TouchableOpacity
          style={styles.villagesBtn}
          onPress={() => setVillageModalVisible(true)}
        >
          <Text style={styles.villagesBtnText}>Edit Villages</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchWrap}>
        <AppIcon name="search" size={16} color={colors.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search shop name, owner, phone, village..."
          placeholderTextColor={colors.placeholder}
          style={styles.searchInput}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsRow}
      >
        {STATUS_TABS.map((tab) => {
          const active = statusTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setStatusTab(tab)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {tab === 'Pending' ? `Pending (${counts.pending})` : tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.villageScroll}
        contentContainerStyle={styles.chipsRow}
      >
        {['All', ...villages].map((v) => {
          const active = selectedVillage === v;
          return (
            <TouchableOpacity
              key={v}
              onPress={() => setSelectedVillage(v)}
              style={[styles.vChip, active && styles.vChipActive]}
            >
              <Text style={[styles.vChipText, active && styles.vChipTextActive]}>
                {v === 'All' ? 'All Villages' : v}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {filtered.map((r) => {
          const status = effectiveStatus(r);
          const isBusy = updatingUid === r.uid;
          const badgeStyle =
            status === 'approved'
              ? { bg: colors.successSoft, text: colors.success, label: 'Approved' }
              : status === 'blocked'
                ? { bg: colors.primarySoft, text: colors.primary, label: 'Blocked' }
                : { bg: colors.warningSoft, text: colors.warning, label: 'Pending' };

          return (
            <View key={r.uid ?? r.phone} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardTopLeft}>
                  <Text style={styles.shopName} numberOfLines={1}>
                    {r.shopName}
                  </Text>
                  <View style={styles.iconRow}>
                    <AppIcon name="pin" size={13} color={colors.primary} />
                    <Text style={styles.villageText} numberOfLines={2}>
                      {r.village ? `${r.village} • ` : ''}
                      {r.shopAddress}
                    </Text>
                  </View>
                  <View style={styles.iconRow}>
                    <AppIcon name="user" size={13} color={colors.textSecondary} />
                    <Text style={styles.metaText}>
                      {r.fullName} • {r.shopType}
                    </Text>
                  </View>
                  {r.passwordResetRequestedAt ? (
                    <View style={styles.resetAlertRow}>
                      <Text style={styles.resetAlertText}>Password Reset Requested</Text>
                      <TouchableOpacity
                        onPress={() => r.uid && clearRetailerPasswordReset(r.uid).catch(() => {})}
                      >
                        <Text style={styles.resetResolveText}>Resolve</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
                <View style={[styles.badge, { backgroundColor: badgeStyle.bg }]}>
                  <Text style={[styles.badgeText, { color: badgeStyle.text }]}>
                    {badgeStyle.label}
                  </Text>
                </View>
              </View>

              <View style={styles.cardActions}>
                <View style={styles.leftActions}>
                  <TouchableOpacity
                    style={styles.callBtn}
                    onPress={() => Linking.openURL(`tel:${r.phone}`).catch(() => {})}
                  >
                    <AppIcon name="phone" size={13} color={colors.primary} />
                    <Text style={styles.callText}>{r.phone}</Text>
                  </TouchableOpacity>
                  {r.location ? (
                    <TouchableOpacity
                      style={styles.mapPillBtn}
                      onPress={() => openLocationInMaps(r.location!).catch(() => {})}
                    >
                      <AppIcon name="pin" size={12} color={colors.success} />
                      <Text style={styles.mapPillText}>Map</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                <View style={styles.approvalBtns}>
                  {status !== 'approved' ? (
                    <TouchableOpacity
                      style={styles.approveBtn}
                      disabled={isBusy}
                      onPress={() => handleApproval(r, 'approved')}
                    >
                      <Text style={styles.approveText}>{isBusy ? '...' : 'Approve'}</Text>
                    </TouchableOpacity>
                  ) : null}
                  {status !== 'blocked' ? (
                    <TouchableOpacity
                      style={styles.blockBtn}
                      disabled={isBusy}
                      onPress={() => handleApproval(r, 'blocked')}
                    >
                      <Text style={styles.blockText}>{isBusy ? '...' : 'Block'}</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            </View>
          );
        })}

        {filtered.length === 0 ? (
          <Text style={styles.emptyText}>No retailers found for this filter.</Text>
        ) : null}
      </ScrollView>

      <Modal
        visible={villageModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setVillageModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setVillageModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Authorized Villages ({villages.length})</Text>
            <Text style={styles.modalSub}>
              Retailers choose from this list when registering.
            </Text>

            <View style={styles.addVillageRow}>
              <TextInput
                value={newVillageText}
                onChangeText={setNewVillageText}
                placeholder="Add village name..."
                placeholderTextColor={colors.placeholder}
                style={styles.addVillageInput}
              />
              <TouchableOpacity style={styles.addVillageBtn} onPress={handleAddVillage}>
                <Text style={styles.addVillageBtnText}>Add</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.villageModalList}>
              {villages.map((v) => (
                <View key={v} style={styles.villageModalItem}>
                  <Text style={styles.villageModalName}>{v}</Text>
                  <TouchableOpacity onPress={() => handleRemoveVillage(v)}>
                    <Text style={styles.removeVillageText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.modalDoneBtn}
              onPress={() => setVillageModalVisible(false)}
            >
              <Text style={styles.modalDoneText}>Done</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 66,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  kicker: { fontSize: 10, fontWeight: '800', color: colors.primary, letterSpacing: 1 },
  title: { fontSize: 19, fontWeight: '900', color: colors.textPrimary },
  logoutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
  },
  logoutText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  summaryBar: {
    backgroundColor: colors.charcoal,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryText: { color: '#D1D5DB', fontSize: 12, fontWeight: '600' },
  summaryStrong: { color: '#FFFFFF', fontWeight: '900' },
  summaryWarn: { color: '#FCD34D', fontWeight: '900' },
  summaryGood: { color: '#4ADE80', fontWeight: '900' },
  villagesBtn: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  villagesBtnText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: colors.textPrimary },
  chipsScroll: { maxHeight: 50, marginTop: 6 },
  villageScroll: { maxHeight: 42 },
  chipsRow: { paddingHorizontal: 16, paddingVertical: 6, gap: 8, alignItems: 'center' },
  chip: {
    height: 32,
    paddingHorizontal: 13,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  vChip: {
    height: 28,
    paddingHorizontal: 11,
    borderRadius: radii.sm,
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.divider,
    justifyContent: 'center',
  },
  vChipActive: { backgroundColor: colors.charcoal, borderColor: colors.charcoal },
  vChipText: { fontSize: 11.5, fontWeight: '700', color: colors.textSecondary },
  vChipTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16, gap: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  cardTopLeft: { flex: 1 },
  shopName: { fontSize: 16, fontWeight: '900', color: colors.textPrimary },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  villageText: { fontSize: 12.5, fontWeight: '700', color: colors.primary, flex: 1 },
  metaText: { fontSize: 12, color: colors.textSecondary },
  resetAlertRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.warningSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  resetAlertText: { fontSize: 11.5, fontWeight: '800', color: '#92400E' },
  resetResolveText: { fontSize: 11.5, fontWeight: '900', color: colors.primary },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: radii.sm },
  badgeText: { fontSize: 11, fontWeight: '800' },
  cardActions: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  callBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  callText: { fontSize: 13, fontWeight: '800', color: colors.primary },
  mapPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.successSoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  mapPillText: { fontSize: 11.5, fontWeight: '800', color: colors.success },
  approvalBtns: { flexDirection: 'row', gap: 8 },
  approveBtn: {
    backgroundColor: colors.success,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.md,
  },
  approveText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  blockBtn: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
  },
  blockText: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  emptyText: { textAlign: 'center', color: colors.textSecondary, marginTop: 32 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 18,
    maxHeight: '80%',
  },
  modalTitle: { fontSize: 17, fontWeight: '900', color: colors.textPrimary },
  modalSub: { fontSize: 12.5, color: colors.textSecondary, marginTop: 2, marginBottom: 12 },
  addVillageRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  addVillageInput: {
    flex: 1,
    height: 42,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    backgroundColor: colors.inputBg,
    fontSize: 13.5,
  },
  addVillageBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  addVillageBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  villageModalList: { maxHeight: 260 },
  villageModalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  villageModalName: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  removeVillageText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  modalDoneBtn: {
    marginTop: 14,
    backgroundColor: colors.charcoal,
    borderRadius: radii.md,
    paddingVertical: 11,
    alignItems: 'center',
  },
  modalDoneText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
});
