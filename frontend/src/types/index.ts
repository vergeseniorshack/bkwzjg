// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
export interface Category {
  id: number;
  name: string;
  unitOfMeasure: string;
  description?: string;
  minStockAlert: number;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: number;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  gstTin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Trader {
  id: number;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  gstTin?: string;
  creditLimit?: number;
  totalPurchasedByTrader?: number;
  totalOutstanding?: number;
  totalCollections?: number;
  isOverCreditLimit?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Purchase {
  id: number;
  purchaseDate: string;
  supplierId: number;
  supplier: Supplier;
  categoryId: number;
  category: Category;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  amountPaid: number;
  remainingPayable: number;
  paymentStatus: 'PAID' | 'PARTIAL' | 'PENDING';
  invoiceNumber?: string;
  notes?: string;
  isProcessed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessingBatch {
  id: number;
  processingDate: string;
  purchaseId?: number;
  purchase?: Purchase;
  inputCategoryId: number;
  inputCategory: Category;
  inputQuantity: number;
  outputCategoryId: number;
  outputCategory: Category;
  outputQuantity: number;
  wastageQuantity: number;
  wastagePercentage: number;
  processingCost?: number;
  notes?: string;
  createdAt: string;
}

export interface Resale {
  id: number;
  saleDate: string;
  traderId: number;
  trader: Trader;
  categoryId: number;
  category: Category;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  amountReceived: number;
  remainingReceivable: number;
  paymentStatus: 'PAID' | 'PARTIAL' | 'PENDING';
  invoiceNumber?: string;
  notes?: string;
  collections?: Collection[];
  createdAt: string;
  updatedAt: string;
}

export interface Collection {
  id: number;
  collectionDate: string;
  traderId: number;
  trader: Trader;
  resaleId: number;
  resale: Resale;
  amountCollected: number;
  paymentMethod?: string;
  referenceNumber?: string;
  notes?: string;
  createdAt: string;
}

export interface CategoryInventoryStatus {
  categoryId: number;
  categoryName: string;
  unitOfMeasure: string;
  description: string;
  minStockAlert: number;
  totalPurchasedQty: number;
  totalPurchasedValue: number;
  avgPurchasePrice: number;
  totalProcessedInputQty: number;
  totalProcessedOutputQty: number;
  totalSoldQty: number;
  totalSoldValue: number;
  currentStock: number;
  estimatedStockValue: number;
  isLowStock: boolean;
  lastMovementDate: string | null;
}

export interface DashboardSummary {
  kpis: {
    totalPurchases: number;
    totalSales: number;
    totalReceivables: number;
    totalPayables: number;
    totalCollected: number;
    totalProcessingCost: number;
    grossMargin: number;
    totalStockValuation: number;
    lowStockCount: number;
  };
  inventoryBreakdown: Array<{
    id: number;
    name: string;
    unitOfMeasure: string;
    currentStock: number;
    minStockAlert: number;
    isLowStock: boolean;
    stockValuation: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    purchases: number;
    sales: number;
    collections: number;
    margin: number;
  }>;
  recentActivity: Array<{
    id: string;
    type: 'PURCHASE' | 'PROCESS' | 'RESALE' | 'COLLECTION';
    date: string;
    title: string;
    subtitle: string;
    amount: number;
    status: string;
  }>;
}

export interface DualTrackReport {
  period: {
    key: string;
    label: string;
    startDate: string;
    endDate: string;
  };
  moneyFlow: {
    totalPurchasesValue: number;
    totalPaidToSuppliers: number;
    totalPayablesOutstanding: number;
    totalSalesValue: number;
    totalReceivedFromTraders: number;
    totalReceivablesOutstanding: number;
    totalCollectionsAmount: number;
    totalProcessingCosts: number;
    estimatedGrossProfit: number;
    netCashFlow: number;
  };
  itemFlow: Array<{
    categoryId: number;
    categoryName: string;
    unitOfMeasure: string;
    openingInventory: number;
    purchases: number;
    purchasesValue: number;
    processedInput: number;
    processedOutput: number;
    wastage: number;
    sold: number;
    soldValue: number;
    closingInventory: number;
  }>;
  details: {
    purchases: Purchase[];
    resales: Resale[];
    processingBatches: ProcessingBatch[];
    collections: Collection[];
  };
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
}
