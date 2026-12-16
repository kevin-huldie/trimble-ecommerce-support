/** Shared sample content for the Archived Message Snapshot (on-screen preview and PDF export). */

export type SnapshotLineItem = {
  partNumber: string;
  productName: string;
  quantity: number;
  unitPrice: string;
  tax: string;
};

export const SNAPSHOT_LINE_ITEMS: SnapshotLineItem[] = [
  {
    partNumber: 'SKU-TE-10042',
    productName: 'Trimble Access Subscription — Annual',
    quantity: 1,
    unitPrice: '$1,249.00',
    tax: '$0.00',
  },
  {
    partNumber: 'SKU-HW-8841',
    productName: 'Geo 7X Handheld Receiver',
    quantity: 2,
    unitPrice: '$3,895.00',
    tax: '$0.00',
  },
  {
    partNumber: 'SKU-SVC-220',
    productName: 'Extended Support — 12 months',
    quantity: 1,
    unitPrice: '$420.00',
    tax: '$0.00',
  },
];
