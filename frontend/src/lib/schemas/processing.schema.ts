// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import { z } from 'zod';

export const ProcessingSchema = z
  .object({
    processingDate: z.string().min(1, 'Processing date is required'),
    purchaseId: z.coerce.number().optional(),
    inputCategoryId: z.coerce.number().min(1, 'Please select raw input category'),
    inputQuantity: z.coerce.number().gt(0, 'Input quantity must be greater than 0'),
    outputCategoryId: z.coerce.number().min(1, 'Please select finished output category'),
    outputQuantity: z.coerce.number().gte(0, 'Output quantity cannot be negative'),
    processingCost: z.coerce.number().gte(0, 'Processing cost cannot be negative').default(0),
    notes: z.string().optional(),
  })
  .refine((data) => data.inputQuantity >= data.outputQuantity, {
    message: 'Input quantity must be greater than or equal to output quantity (cannot gain material)',
    path: ['outputQuantity'],
  });

export type ProcessingFormValues = z.infer<typeof ProcessingSchema>;
