import { z } from 'zod';

export const PurchaseSchema = z.object({
  purchaseDate: z.string().min(1, 'Purchase date is required'),
  supplierId: z.coerce.number().min(1, 'Please select a supplier'),
  categoryId: z.coerce.number().min(1, 'Please select a material category'),
  quantity: z.coerce.number().gt(0, 'Quantity must be greater than 0'),
  unitPrice: z.coerce.number().gte(0, 'Unit price cannot be negative'),
  amountPaid: z.coerce.number().gte(0, 'Amount paid cannot be negative').default(0),
  invoiceNumber: z.string().optional(),
  notes: z.string().optional(),
});

export type PurchaseFormValues = z.infer<typeof PurchaseSchema>;
