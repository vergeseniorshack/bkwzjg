// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { z } from 'zod';

export const CollectionSchema = z.object({
  collectionDate: z.string().min(1, 'Collection date is required'),
  traderId: z.coerce.number().min(1, 'Please select paying trader'),
  resaleId: z.coerce.number().min(1, 'Please select invoice to settle'),
  amountCollected: z.coerce.number().gt(0, 'Amount collected must be greater than 0'),
  paymentMethod: z.enum(['Cash', 'Bank Transfer', 'Check']).default('Cash'),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

export type CollectionFormValues = z.infer<typeof CollectionSchema>;
