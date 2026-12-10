import { Prisma, PrismaClient } from '@prisma/client';
import {
  INITIAL_BRANCHES,
  INITIAL_CONSIGNMENTS,
  INITIAL_CUSTOMERS,
  INITIAL_USERS,
} from '../src/data/seedData';

const prisma = new PrismaClient();
type RecordValue = { id: string; role?: unknown; customerId?: unknown; requestedByUserRole?: unknown; [key: string]: unknown };

function json(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

async function seedRecords<T extends { id: string }>(collection: string, records: T[]) {
  for (const value of records) {
    const record = value as T & RecordValue;
    const data = { id: record.id, payload: json(record) };
    switch (collection) {
      case 'accounts':
      case 'cards': {
        const recordType = collection === 'accounts' ? 'account' : 'card';
        await prisma.cardManagement.upsert({
          where: { id: record.id },
          update: {},
          create: { ...data, recordType },
        });
        break;
      }
      case 'branches':
        await prisma.branchesAndOperationsOfficers.upsert({
          where: { id: record.id },
          update: {},
          create: { ...data, recordType: 'branch' },
        });
        break;
      case 'officers':
        if (record.role === 'CUSTOMER') {
          if (typeof record.customerId !== 'string') break;
          const customer = await prisma.customer.findUnique({ where: { id: record.customerId } });
          if (!customer) break;
          const payload = customer.payload as Record<string, unknown>;
          if (!payload.loginUser) {
            await prisma.customer.update({
              where: { id: record.customerId },
              data: { payload: json({ ...payload, loginUser: record }) },
            });
          }
        } else {
          await prisma.adminUser.upsert({ where: { id: record.id }, update: {}, create: data });
          await prisma.branchesAndOperationsOfficers.upsert({
            where: { id: record.id },
            update: {},
            create: { ...data, recordType: 'officer' },
          });
        }
        break;
      case 'customers':
        await prisma.customer.upsert({ where: { id: record.id }, update: {}, create: data });
        break;
      case 'secureVault':
      case 'secureConsignments': {
        const recordType = collection === 'secureVault' ? 'vaultItem' : 'consignment';
        await prisma.cardsAndDocumentsSecureStorage.upsert({
          where: { id: record.id },
          update: {},
          create: { ...data, recordType },
        });
        break;
      }
      case 'disputes':
        await prisma.transactionDisputes.upsert({ where: { id: record.id }, update: {}, create: data });
        break;
      case 'requests': {
        if (record.requestedByUserRole === 'CUSTOMER') {
          await prisma.customerRequests.upsert({ where: { id: record.id }, update: {}, create: data });
        } else {
          await prisma.reviewRequests.upsert({ where: { id: record.id }, update: {}, create: data });
        }
        break;
      }
      case 'activity':
        await prisma.activityHistory.upsert({ where: { id: record.id }, update: {}, create: data });
        break;
      case 'transactions':
        await prisma.customerTransactionsStatements.upsert({ where: { id: record.id }, update: {}, create: data });
        break;
    }
  }
}

const helpSafety: RecordValue[] = [{
  id: 'CARD-SAFETY',
  supportPhone: '16206',
  internationalPhone: '+880 2-9556000',
  email: 'cards@southeastbank.com.bd',
  faqs: [
    { question: 'How do I set or change my card PIN?', answer: 'Set or change your 4-digit PIN at a Southeast Bank ATM, or request a PIN reset under My Requests.' },
    { question: 'How do I use my card when travelling abroad?', answer: 'Ask your branch to enable overseas use, then turn on Overseas purchases in your card settings.' },
    { question: 'How much cash can I withdraw in a day?', answer: 'Debit cards allow up to BDT 100,000 daily at Southeast Bank ATMs.' },
  ],
}];

async function main() {
  const sampleCustomerIds = INITIAL_CUSTOMERS.map(customer => customer.id);
  const sampleAccountIds = sampleCustomerIds.length ? [
    'ACC-001', 'ACC-002', 'ACC-003', 'ACC-004', 'ACC-005', 'ACC-006', 'ACC-007',
  ] : [];
  const sampleCardIds = [
    'CRD-1001', 'CRD-1002', 'CRD-1003', 'CRD-1004', 'CRD-1005',
    'CRD-1006', 'CRD-1007', 'CRD-1008', 'CRD-1009', 'CRD-1010',
  ];

  await prisma.customer.deleteMany({ where: { id: { in: sampleCustomerIds } } });
  await prisma.adminUser.deleteMany({ where: { id: 'USR-CUST-1' } });
  await prisma.cardManagement.deleteMany({
    where: { id: { in: [...sampleAccountIds, ...sampleCardIds, ...sampleAccountIds.map(id => `account:${id}`), ...sampleCardIds.map(id => `card:${id}`)] } },
  });
  await prisma.customerTransactionsStatements.deleteMany({ where: { id: { in: ['TXN-901', 'TXN-902', 'TXN-903', 'TXN-904', 'TXN-905', 'TXN-906'] } } });
  await prisma.reviewRequests.deleteMany({ where: { id: { in: ['REQ-101', 'REQ-102', 'REQ-103', 'REQ-104'] } } });
  await prisma.activityHistory.deleteMany({ where: { id: { in: ['LOG-001', 'LOG-002', 'LOG-003', 'LOG-004'] } } });
  await prisma.transactionDisputes.deleteMany({ where: { id: { in: ['DSP-2026-9041', 'DSP-2026-9042', 'DSP-2026-9043'] } } });
  await prisma.cardsAndDocumentsSecureStorage.deleteMany({
    where: { id: { in: ['INV-701', 'INV-702', 'INV-703', 'INV-704', 'INV-705', 'vaultItem:INV-701', 'vaultItem:INV-702', 'vaultItem:INV-703', 'vaultItem:INV-704', 'vaultItem:INV-705'] } },
  });
  await prisma.customerRewardsAirportLoungeAccess.deleteMany({ where: { id: { in: sampleCustomerIds } } });
  await prisma.customerDashboard.deleteMany({ where: { id: { in: sampleCustomerIds } } });

  await seedRecords('branches', INITIAL_BRANCHES);
  await seedRecords('secureConsignments', INITIAL_CONSIGNMENTS);
  await seedRecords('officers', INITIAL_USERS.filter(user => user.role !== 'CUSTOMER'));
  for (const record of helpSafety) {
    await prisma.customerHelpCardSafety.upsert({ where: { id: record.id }, update: {}, create: { id: record.id, payload: json(record) } });
  }
  await prisma.authSession.upsert({
    where: { id: 'sebank_current_user_v1' },
    update: {},
    create: { id: 'sebank_current_user_v1', payload: json({ id: 'state', value: 'USR-ADMIN' }) },
  });
  await prisma.authSession.upsert({
    where: { id: 'sebank_auth_session_v1' },
    update: {},
    create: { id: 'sebank_auth_session_v1', payload: json({ id: 'state', value: null }) },
  });
}

main()
  .catch((error) => {
    console.error('Failed to seed the Prisma database:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
