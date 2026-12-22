import { StyleSheet, Text, View } from 'react-native';
import type { Order } from '../../types/models';

const BILL_GREEN = '#14532D';
const BILL_PAPER = '#FAF9F5';

interface TaxInvoiceBillProps {
  order: Order;
  gstNumber?: string;
}

export default function TaxInvoiceBill({ order, gstNumber }: TaxInvoiceBillProps) {
  const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <View style={styles.paper}>
      {/* Top Meta Row */}
      <View style={styles.topMetaRow}>
        <Text style={styles.billNoText}>No. {order.id}</Text>
        <Text style={styles.taxInvoiceTitle}>Tax Invoice</Text>
        <Text style={styles.gstinText}>GSTIN : 37AWJPG7068B2ZH</Text>
      </View>

      {/* Agency Header */}
      <View style={styles.agencyHeader}>
        <Text style={styles.agencyTitle}>Lakshmi Venkateswara Agencies</Text>
        <Text style={styles.agencySub}>
          D.NO: 12-414/1, Beside ZPH High School, Main Road,
        </Text>
        <Text style={styles.agencySub}>
          UNDRAJAVARAM, E.G.Dist, Cell : 9618244379, 9705567345
        </Text>
      </View>

      {/* Customer Details */}
      <View style={styles.customerBox}>
        <View style={styles.customerRow}>
          <Text style={styles.customerLeft} numberOfLines={1}>
            <Text style={styles.boldLabel}>Name : </Text>
            {order.address.shopName}
            {order.retailerName ? ` (${order.retailerName})` : ''}
          </Text>
          <Text style={styles.customerRight}>
            <Text style={styles.boldLabel}>Date : </Text>
            {order.dateLabel}
          </Text>
        </View>
        <View style={styles.customerRow}>
          <Text style={styles.customerLeft} numberOfLines={2}>
            <Text style={styles.boldLabel}>Address : </Text>
            {order.address.addressLine}
          </Text>
          <Text style={styles.customerRight} numberOfLines={1}>
            <Text style={styles.boldLabel}>GST/PAN : </Text>
            {gstNumber || '—'}
          </Text>
        </View>
      </View>

      {/* Items Table */}
      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={[styles.cell, styles.colSno, styles.headerText]}>S.No.</Text>
          <Text style={[styles.cell, styles.colPart, styles.headerText]}>Particulars</Text>
          <Text style={[styles.cell, styles.colRate, styles.headerText]}>Rate</Text>
          <Text style={[styles.cell, styles.colQty, styles.headerText]}>Qty</Text>
          <Text style={[styles.cell, styles.colAmt, styles.headerText, styles.lastCol]}>
            Amount (Incl.tax)
          </Text>
        </View>

        {order.items.map((item, idx) => (
          <View key={item.variantId} style={styles.tableRow}>
            <Text style={[styles.cell, styles.colSno, styles.cellText]}>{idx + 1}</Text>
            <Text style={[styles.cell, styles.colPart, styles.cellText]} numberOfLines={2}>
              {item.name} ({item.pack})
            </Text>
            <Text style={[styles.cell, styles.colRate, styles.cellText]}>
              {item.price > 0 ? `₹${item.price}` : 'TBD'}
            </Text>
            <Text style={[styles.cell, styles.colQty, styles.cellText]}>{item.quantity}</Text>
            <Text style={[styles.cell, styles.colAmt, styles.cellText, styles.lastCol]}>
              {item.price > 0 ? `₹${item.price * item.quantity}` : 'TBD'}
            </Text>
          </View>
        ))}

        {order.freeGiftLabel ? (
          <View style={styles.tableRow}>
            <Text style={[styles.cell, styles.colSno, styles.cellText]}>—</Text>
            <Text style={[styles.cell, styles.colPart, styles.cellText]} numberOfLines={2}>
              Gift: {order.freeGiftLabel}
            </Text>
            <Text style={[styles.cell, styles.colRate, styles.cellText]}>
              {order.freeGiftExtraCharge ? `₹${order.freeGiftExtraCharge}` : 'Free'}
            </Text>
            <Text style={[styles.cell, styles.colQty, styles.cellText]}>
              {order.freeGiftCount ?? 1}
            </Text>
            <Text style={[styles.cell, styles.colAmt, styles.cellText, styles.lastCol]}>
              {order.freeGiftExtraCharge ? `₹${order.freeGiftExtraCharge}` : '₹0'}
            </Text>
          </View>
        ) : null}

        <View style={[styles.tableRow, styles.totalRow]}>
          <Text style={[styles.cell, styles.colSno, styles.headerText]} />
          <Text style={[styles.cell, styles.colPart, styles.headerText]}>Total</Text>
          <Text style={[styles.cell, styles.colRate, styles.headerText]} />
          <Text style={[styles.cell, styles.colQty, styles.headerText]}>{totalQty}</Text>
          <Text style={[styles.cell, styles.colAmt, styles.headerText, styles.lastCol]}>
            ₹{order.total}
          </Text>
        </View>
      </View>

      {/* HSN / GST Breakdown Box */}
      <View style={styles.taxTable}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={[styles.cell, styles.colHsn, styles.headerText]}>HSN / Tax</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.headerText]}>Amount</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.headerText]}>CGST</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.headerText]}>SGST</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.headerText, styles.lastCol]}>
            Cess%
          </Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.cell, styles.colHsn, styles.smallTaxText]}>22021010  20.00%</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.smallTaxText]}>—</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.smallTaxText]}>—</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.smallTaxText]}>—</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.smallTaxText, styles.lastCol]}>
            —
          </Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.cell, styles.colHsn, styles.smallTaxText]}>
            22011010 / 22029020  2.50%
          </Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.smallTaxText]}>—</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.smallTaxText]}>—</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.smallTaxText]}>—</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.smallTaxText, styles.lastCol]}>
            —
          </Text>
        </View>
        <View style={[styles.tableRow, styles.lastRow]}>
          <Text style={[styles.cell, styles.colHsn, styles.headerText]}>Total (Incl. Tax)</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.headerText]}>₹{order.total}</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.smallTaxText]}>—</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.smallTaxText]}>—</Text>
          <Text style={[styles.cell, styles.colTaxNum, styles.smallTaxText, styles.lastCol]}>
            —
          </Text>
        </View>
      </View>

      {/* Signatures & Payment Footer */}
      <View style={styles.sigRow}>
        <Text style={styles.sigText}>Receiver&apos;s Signature</Text>
        <Text style={styles.payBadge}>
          {order.paymentMethod}
          {order.upiRef ? ` • ${order.upiRef}` : ''}
        </Text>
        <Text style={styles.sigText}>Signature</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  paper: {
    backgroundColor: BILL_PAPER,
    borderWidth: 1.5,
    borderColor: BILL_GREEN,
    borderRadius: 6,
    padding: 10,
  },
  topMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  billNoText: { fontSize: 10, fontWeight: '800', color: '#991B1B' },
  taxInvoiceTitle: {
    fontSize: 10.5,
    fontWeight: '900',
    color: BILL_GREEN,
    textDecorationLine: 'underline',
  },
  gstinText: { fontSize: 9, fontWeight: '800', color: BILL_GREEN },
  agencyHeader: {
    alignItems: 'center',
    borderBottomWidth: 1.2,
    borderBottomColor: BILL_GREEN,
    paddingBottom: 6,
    marginBottom: 6,
  },
  agencyTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: BILL_GREEN,
    textAlign: 'center',
  },
  agencySub: {
    fontSize: 9.5,
    fontWeight: '600',
    color: BILL_GREEN,
    textAlign: 'center',
    marginTop: 1,
  },
  customerBox: {
    marginBottom: 6,
    gap: 3,
  },
  customerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  customerLeft: { flex: 1.6, fontSize: 10, color: BILL_GREEN },
  customerRight: { flex: 1, fontSize: 9.5, color: BILL_GREEN, textAlign: 'right' },
  boldLabel: { fontWeight: '800' },
  table: {
    borderWidth: 1,
    borderColor: BILL_GREEN,
    marginBottom: 6,
  },
  taxTable: {
    borderWidth: 1,
    borderColor: BILL_GREEN,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: BILL_GREEN,
  },
  tableHeader: {
    backgroundColor: '#ECFDF5',
  },
  totalRow: {
    backgroundColor: '#ECFDF5',
    borderBottomWidth: 0,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  cell: {
    borderRightWidth: 1,
    borderRightColor: BILL_GREEN,
    paddingHorizontal: 4,
    paddingVertical: 4,
    color: BILL_GREEN,
  },
  lastCol: { borderRightWidth: 0 },
  colSno: { width: 32, textAlign: 'center' },
  colPart: { flex: 1 },
  colRate: { width: 46, textAlign: 'right' },
  colQty: { width: 30, textAlign: 'center' },
  colAmt: { width: 64, textAlign: 'right' },
  colHsn: { flex: 1.7 },
  colTaxNum: { flex: 0.85, textAlign: 'right' },
  headerText: { fontSize: 9.5, fontWeight: '900' },
  cellText: { fontSize: 9.5, fontWeight: '600' },
  smallTaxText: { fontSize: 8.5, fontWeight: '600' },
  sigRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
  },
  sigText: { fontSize: 9.5, fontWeight: '800', color: BILL_GREEN },
  payBadge: { fontSize: 9, fontWeight: '800', color: '#166534' },
});
