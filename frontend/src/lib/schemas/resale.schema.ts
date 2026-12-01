import { z } from 'zod';

export const ResaleSchema = z.object({
  saleDate: z.string().min(1, 'Sale date is required'),
  traderId: z.coerce.number().min(1, 'Please select a trader / buyer'),
  categoryId: z.coerce.number().min(1, 'Please select a material category'),
  quantity: z.coerce.number().gt(0, 'Quantity must be greater than 0'),
  unitPrice: z.coerce.number().gte(0, 'Unit price cannot be negative'),
  amountReceived: z.coerce.number().gte(0, 'Amount received cannot be negative').default(0),
  invoiceNumber: z.string().optional(),
  notes: z.string().optional(),
});

export type ResaleFormValues = z.infer<typeof ResaleSchema>;
