// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Inventory-Ledger database with master data and trading scenarios...');

  // 1. Clear existing data
  await prisma.auditLog.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.resale.deleteMany();
  await prisma.processingBatch.deleteMany();
  await prisma.purchase.deleteMany();
  await prisma.trader.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Ahmed Admin User
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'ahmed@invledger.com',
      password: passwordHash,
      name: 'Ahmed (Wholesale Trader)',
      role: 'ADMIN',
    },
  });
  console.log('Created User:', user.email);

  // 3. Create Categories
  const catGoldRaw = await prisma.category.create({
    data: {
      name: 'Gold Raw',
      unitOfMeasure: 'kg',
      description: 'Unrefined gold ore/scrap material',
      minStockAlert: 5.0,
    },
  });

  const catGoldRefined = await prisma.category.create({
    data: {
      name: 'Gold Refined',
      unitOfMeasure: 'kg',
      description: 'High purity 99.9% refined gold bars',
      minStockAlert: 2.0,
    },
  });

  const catLiveGoats = await prisma.category.create({
    data: {
      name: 'Live Goats',
      unitOfMeasure: 'headcount',
      description: 'Livestock goats raw farm intake',
      minStockAlert: 10.0,
    },
  });

  const catProcessedGoats = await prisma.category.create({
    data: {
      name: 'Processed Goats',
      unitOfMeasure: 'headcount',
      description: 'Vaccinated and fattened prime market goats',
      minStockAlert: 5.0,
    },
  });

  const catScrapMetal = await prisma.category.create({
    data: {
      name: 'Scrap Metal',
      unitOfMeasure: 'kg',
      description: 'Industrial heavy melting steel scrap',
      minStockAlert: 100.0,
    },
  });

  const catSteelBars = await prisma.category.create({
    data: {
      name: 'Steel Rebar',
      unitOfMeasure: 'bars',
      description: 'Finished reinforced steel construction bars',
      minStockAlert: 50.0,
    },
  });
  console.log('Created 6 Categories');

  // 4. Create Suppliers
  const suppApex = await prisma.supplier.create({
    data: {
      name: 'Apex Minerals Corp',
      contactPerson: 'John Vance',
      phone: '+1-555-0192',
      email: 'orders@apexminerals.com',
      address: '100 Mining District, West Ridge',
      gstTin: 'GST-US-9918273',
    },
  });

  const suppValley = await prisma.supplier.create({
    data: {
      name: 'Valley Pastoral Farms',
      contactPerson: 'Samson Reed',
      phone: '+1-555-8472',
      email: 'contact@valleypastoral.com',
      address: '42 Meadowbrook Ranch, Greenfield',
      gstTin: 'GST-US-4481029',
    },
  });

  const suppMetro = await prisma.supplier.create({
    data: {
      name: 'Metro Scrap Liquidation',
      contactPerson: 'Elena Rostova',
      phone: '+1-555-3921',
      email: 'info@metroscrap.com',
      address: '77 Industrial Harbor Way',
      gstTin: 'GST-US-1122334',
    },
  });
  console.log('Created 3 Suppliers');

  // 5. Create Traders (Buyers)
  const traderNoor = await prisma.trader.create({
    data: {
      name: 'Al-Noor Jewelers',
      contactPerson: 'Tariq Mansour',
      phone: '+1-555-7788',
      email: 'procure@alnoorjewels.com',
      address: '14 Souk Gold Market, Central City',
      gstTin: 'GST-TR-778899',
      creditLimit: 50000,
    },
  });

  const traderBarka = await prisma.trader.create({
    data: {
      name: 'Al-Barka Livestock Co',
      contactPerson: 'Ibrahim Khalil',
      phone: '+1-555-9922',
      email: 'trade@albarka.com',
      address: '88 North Gate Wholesale Yard',
      gstTin: 'GST-TR-445566',
      creditLimit: 25000,
    },
  });

  const traderCity = await prisma.trader.create({
    data: {
      name: 'City Metal Fabricators',
      contactPerson: 'Marcus Chen',
      phone: '+1-555-4433',
      email: 'ops@citymetal.com',
      address: '302 Ironworks Blvd, Industrial Zone',
      gstTin: 'GST-TR-119922',
      creditLimit: 40000,
    },
  });
  console.log('Created 3 Traders');

  // 6. SCENARIO 1: Gold Trading (Metals)
  // Step 1: Purchase 01-Feb-2026: 20kg Gold @ $1000/kg
  const purchaseGold = await prisma.purchase.create({
    data: {
      purchaseDate: new Date('2026-02-01T10:00:00Z'),
      supplierId: suppApex.id,
      categoryId: catGoldRaw.id,
      quantity: 20,
      unitPrice: 1000,
      totalValue: 20000,
      amountPaid: 10000,
      remainingPayable: 10000,
      paymentStatus: 'PARTIAL',
      invoiceNumber: 'INV-GOLD-2026-01',
      notes: 'Initial bullion raw stock batch',
      isProcessed: true,
    },
  });

  // Step 2: Processing 05-Feb-2026: Process 20kg Gold Raw -> 18kg Refined (Wastage: 2kg = 10%)
  const processGold = await prisma.processingBatch.create({
    data: {
      processingDate: new Date('2026-02-05T14:30:00Z'),
      purchaseId: purchaseGold.id,
      inputCategoryId: catGoldRaw.id,
      inputQuantity: 20,
      outputCategoryId: catGoldRefined.id,
      outputQuantity: 18,
      wastageQuantity: 2,
      wastagePercentage: 10,
      processingCost: 0,
      notes: 'Refining furnace melt & assay - 10% dross wastage',
    },
  });

  // Step 3: Resale 10-Feb-2026: Sell 10kg Refined @ $1500/kg to Al-Noor
  const resaleGold = await prisma.resale.create({
    data: {
      saleDate: new Date('2026-02-10T11:00:00Z'),
      traderId: traderNoor.id,
      categoryId: catGoldRefined.id,
      quantity: 10,
      unitPrice: 1500,
      totalValue: 15000,
      amountReceived: 5000,
      remainingReceivable: 5000, // will become 5000 after 5000 collection below
      paymentStatus: 'PARTIAL',
      invoiceNumber: 'RESALE-2026-001',
      notes: 'Sold 10kg 999 purity bars with 30-day payment term',
    },
  });

  // Step 4: Collection 20-Feb-2026: Collect $5000 from Al-Noor against Resale 1
  const collectionGold = await prisma.collection.create({
    data: {
      collectionDate: new Date('2026-02-20T16:00:00Z'),
      traderId: traderNoor.id,
      resaleId: resaleGold.id,
      amountCollected: 5000,
      paymentMethod: 'Bank Transfer',
      referenceNumber: 'WIRE-NOOR-88219',
      notes: 'Partial payment received for invoice RESALE-2026-001',
    },
  });
  console.log('Populated Scenario 1 (Gold Trading)');

  // 7. SCENARIO 2: Goats Trading (Livestock)
  // Step 1: Purchase 01-Mar-2026: Buy 50 goats @ $120/head
  const purchaseGoats = await prisma.purchase.create({
    data: {
      purchaseDate: new Date('2026-03-01T09:00:00Z'),
      supplierId: suppValley.id,
      categoryId: catLiveGoats.id,
      quantity: 50,
      unitPrice: 120,
      totalValue: 6000,
      amountPaid: 2000,
      remainingPayable: 4000,
      paymentStatus: 'PARTIAL',
      invoiceNumber: 'INV-GOAT-2026-01',
      notes: 'Batch of pasture-raised intake goats',
      isProcessed: true,
    },
  });

  // Step 2: Processing 05-20 Mar 2026: Vaccination & Fattening 50 -> 49 (1 mortality, $500 cost)
  const processGoats = await prisma.processingBatch.create({
    data: {
      processingDate: new Date('2026-03-20T17:00:00Z'),
      purchaseId: purchaseGoats.id,
      inputCategoryId: catLiveGoats.id,
      inputQuantity: 50,
      outputCategoryId: catProcessedGoats.id,
      outputQuantity: 49,
      wastageQuantity: 1,
      wastagePercentage: 2,
      processingCost: 500,
      notes: 'Veterinary health screening, deworming, vaccination and 15-day feed regimen. 1 mortality.',
    },
  });

  // Step 3: Resale 22-Mar-2026: Sell 30 goats @ $180/head to Al-Barka
  const resaleGoats = await prisma.resale.create({
    data: {
      saleDate: new Date('2026-03-22T10:30:00Z'),
      traderId: traderBarka.id,
      categoryId: catProcessedGoats.id,
      quantity: 30,
      unitPrice: 180,
      totalValue: 5400,
      amountReceived: 2000,
      remainingReceivable: 1400, // will become 1400 after 2000 collection below
      paymentStatus: 'PARTIAL',
      invoiceNumber: 'RESALE-2026-002',
      notes: 'First delivery batch of market-ready livestock',
    },
  });

  // Step 4: Collection 28-Mar-2026: Collect $2000 from Al-Barka
  const collectionGoats = await prisma.collection.create({
    data: {
      collectionDate: new Date('2026-03-28T14:15:00Z'),
      traderId: traderBarka.id,
      resaleId: resaleGoats.id,
      amountCollected: 2000,
      paymentMethod: 'Cash',
      referenceNumber: 'CASH-REC-2026-901',
      notes: 'Cash delivery by Ibrahim Khalil at warehouse',
    },
  });
  console.log('Populated Scenario 2 (Goats Trading)');

  // 8. Audit Logs
  await prisma.auditLog.createMany({
    data: [
      { action: 'PURCHASE', entity: 'Purchase', entityId: purchaseGold.id, details: 'Purchased 20kg Gold Raw from Apex Minerals' },
      { action: 'PROCESS', entity: 'ProcessingBatch', entityId: processGold.id, details: 'Refined 20kg Gold Raw into 18kg Gold Refined (10% loss)' },
      { action: 'RESALE', entity: 'Resale', entityId: resaleGold.id, details: 'Sold 10kg Gold Refined to Al-Noor Jewelers' },
      { action: 'COLLECTION', entity: 'Collection', entityId: collectionGold.id, details: 'Collected $5,000 from Al-Noor Jewelers' },
      { action: 'PURCHASE', entity: 'Purchase', entityId: purchaseGoats.id, details: 'Purchased 50 Live Goats from Valley Pastoral' },
      { action: 'PROCESS', entity: 'ProcessingBatch', entityId: processGoats.id, details: 'Processed 50 goats -> 49 prime goats ($500 cost)' },
      { action: 'RESALE', entity: 'Resale', entityId: resaleGoats.id, details: 'Sold 30 Processed Goats to Al-Barka Livestock' },
      { action: 'COLLECTION', entity: 'Collection', entityId: collectionGoats.id, details: 'Collected $2,000 from Al-Barka Livestock' },
    ],
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
