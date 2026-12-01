// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import { z } from 'zod';

export const CategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(50, 'Max 50 characters'),
  unitOfMeasure: z.string().min(1, 'Unit of measure is required').max(20, 'Max 20 characters'),
  description: z.string().max(200, 'Max 200 characters').optional(),
  minStockAlert: z.coerce.number().gte(0, 'Min stock alert cannot be negative').default(5),
});

export type CategoryFormValues = z.infer<typeof CategorySchema>;
