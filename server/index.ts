import express from 'express';
import { Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();
const port = 3001;
const collections = [
  'sebank_accounts_v1',
  'sebank_audit_logs_v1',
  'sebank_branches_v1',
  'sebank_cards_v1',
  'sebank_consignments_v1',
  'sebank_customers_v1',
  'sebank_disputes_v1',
  'sebank_requests_v1',
  'sebank_transactions_v1',
  'sebank_users_v2',
  'sebank_vault_inventory_v1',
  'sebank_auth_session_v1',
  'sebank_current_user_v1',
  'customer_rewards_and_lounge_access',
  'customer_help_and_card_safety',
  'customer_dashboard',
] as const;
type Collection = (typeof collections)[number];
type PayloadRecord = { id: string; [key: string]: unknown };
type TableRecord = { id: string; payload: Prisma.JsonValue; recordType?: string };

app.use(express.json({ limit: '2mb' }));

async function getCollections(): Promise<Record<Collection, PayloadRecord[]>> {
  const [
    customers,
    adminUsers,
    branchOperations,
    cardManagement,
    secureStorage,
    disputes,
    reviewRequests,
    customerRequests,
    activityHistory,
    transactions,
    rewards,
    help,
    dashboards,
    sessions,
  ] = await Promise.all([
    prisma.customer.findMany(),
    prisma.adminUser.findMany(),
    prisma.branchesAndOperationsOfficers.findMany(),
    prisma.cardManagement.findMany(),
    prisma.cardsAndDocumentsSecureStorage.findMany(),
    prisma.transactionDisputes.findMany(),
    prisma.reviewRequests.findMany(),
    prisma.customerRequests.findMany(),
    prisma.activityHistory.findMany(),
    prisma.customerTransactionsStatements.findMany(),
    prisma.customerRewardsAirportLoungeAccess.findMany(),
    prisma.customerHelpCardSafety.findMany(),
    prisma.customerDashboard.findMany(),
    prisma.authSession.findMany(),
  ]);
  const result = Object.fromEntries(collections.map((key) => [key, []])) as unknown as Record<Collection, PayloadRecord[]>;
  const customerPayloads = customers.map((record) => record.payload as PayloadRecord);
  const cleanCustomer = (record: PayloadRecord) => {
    const { loginUser: _loginUser, ...customer } = record;
    return customer as PayloadRecord;
  };
  result.sebank_customers_v1 = customerPayloads.map(cleanCustomer);
  result.sebank_users_v2 = [
    ...adminUsers.map((record) => record.payload as PayloadRecord),
    ...customerPayloads.flatMap((record) => record.loginUser ? [record.loginUser as PayloadRecord] : []),
  ];
  result.sebank_branches_v1 = branchOperations
    .filter((record) => record.recordType === 'branch')
    .map((record) => record.payload as PayloadRecord);
  result.sebank_accounts_v1 = cardManagement
    .filter((record) => record.recordType === 'account')
    .map((record) => record.payload as PayloadRecord);
  result.sebank_cards_v1 = cardManagement
    .filter((record) => record.recordType === 'card')
    .map((record) => record.payload as PayloadRecord);
  result.sebank_vault_inventory_v1 = secureStorage
    .filter((record) => record.recordType === 'vaultItem')
    .map((record) => record.payload as PayloadRecord);
  result.sebank_consignments_v1 = secureStorage
    .filter((record) => record.recordType === 'consignment')
    .map((record) => record.payload as PayloadRecord);
  result.sebank_disputes_v1 = disputes.map((record) => record.payload as PayloadRecord);
  result.sebank_requests_v1 = [
    ...reviewRequests.map((record) => record.payload as PayloadRecord),
    ...customerRequests.map((record) => record.payload as PayloadRecord),
  ];
  result.sebank_audit_logs_v1 = activityHistory.map((record) => record.payload as PayloadRecord);
  result.sebank_transactions_v1 = transactions.map((record) => record.payload as PayloadRecord);
  result.customer_rewards_and_lounge_access = rewards.map((record) => record.payload as PayloadRecord);
  result.customer_help_and_card_safety = help.map((record) => record.payload as PayloadRecord);
  result.customer_dashboard = dashboards.map((record) => record.payload as PayloadRecord);
  for (const record of sessions) {
    if (record.id === 'sebank_auth_session_v1') result.sebank_auth_session_v1 = [record.payload as PayloadRecord];
    if (record.id === 'sebank_current_user_v1') result.sebank_current_user_v1 = [record.payload as PayloadRecord];
  }
  return result;
}

async function saveRows(collection: Collection, records: PayloadRecord[]) {
  const payload = (record: PayloadRecord) => JSON.parse(JSON.stringify(record)) as Prisma.InputJsonValue;
  switch (collection) {
    case 'sebank_customers_v1':
      await prisma.$transaction(async (transaction) => {
        const existing = await transaction.customer.findMany();
        const logins = new Map(
          existing.flatMap((record) => {
            const loginUser = (record.payload as Record<string, unknown>).loginUser;
            return loginUser ? [[record.id, loginUser] as const] : [];
          }),
        );
        await transaction.customer.deleteMany();
        if (records.length) {
          await transaction.customer.createMany({
            data: records.map((record) => ({
              id: record.id,
              payload: payload({
                ...record,
                ...(record.loginUser || !logins.has(record.id) ? {} : { loginUser: logins.get(record.id) }),
              }),
            })),
          });
        }
      });
      return;
    case 'sebank_users_v2': {
      const officerRecords = records.filter((record) => record.role !== 'CUSTOMER');
      const customerLogins = records.filter((record) => record.role === 'CUSTOMER');
      await prisma.$transaction(async (transaction) => {
        await transaction.branchesAndOperationsOfficers.deleteMany({ where: { recordType: 'officer' } });
        await transaction.adminUser.deleteMany();
        if (officerRecords.length) {
          await transaction.adminUser.createMany({
            data: officerRecords.map((record) => ({ id: record.id, payload: payload(record) })),
          });
          await transaction.branchesAndOperationsOfficers.createMany({
            data: officerRecords.map((record) => ({ id: `officer:${record.id}`, recordType: 'officer', payload: payload(record) })),
          });
        }
        for (const loginUser of customerLogins) {
          if (typeof loginUser.customerId !== 'string') continue;
          const existing = await transaction.customer.findUnique({ where: { id: loginUser.customerId } });
          if (!existing) continue;
          const customer = existing.payload as Record<string, unknown>;
          await transaction.customer.update({
            where: { id: loginUser.customerId },
            data: { payload: payload({ ...customer, id: existing.id, loginUser }) },
          });
        }
      });
      return;
    }
    case 'sebank_branches_v1':
      await prisma.$transaction([
        prisma.branchesAndOperationsOfficers.deleteMany({ where: { recordType: 'branch' } }),
        ...(records.length ? [prisma.branchesAndOperationsOfficers.createMany({ data: records.map((record) => ({ id: `branch:${record.id}`, recordType: 'branch', payload: payload(record) })) })] : []),
      ]);
      return;
    case 'sebank_accounts_v1':
    case 'sebank_cards_v1': {
      const recordType = collection === 'sebank_accounts_v1' ? 'account' : 'card';
      await prisma.$transaction([
        prisma.cardManagement.deleteMany({ where: { recordType } }),
        ...(records.length ? [prisma.cardManagement.createMany({ data: records.map((record) => ({ id: `${recordType}:${record.id}`, recordType, payload: payload(record) })) })] : []),
      ]);
      return;
    }
    case 'sebank_vault_inventory_v1':
    case 'sebank_consignments_v1': {
      const recordType = collection === 'sebank_vault_inventory_v1' ? 'vaultItem' : 'consignment';
      await prisma.$transaction([
        prisma.cardsAndDocumentsSecureStorage.deleteMany({ where: { recordType } }),
        ...(records.length ? [prisma.cardsAndDocumentsSecureStorage.createMany({ data: records.map((record) => ({ id: `${recordType}:${record.id}`, recordType, payload: payload(record) })) })] : []),
      ]);
      return;
    }
    case 'sebank_disputes_v1':
      await prisma.$transaction([
        prisma.transactionDisputes.deleteMany(),
        ...(records.length ? [prisma.transactionDisputes.createMany({ data: records.map((record) => ({ id: record.id, payload: payload(record) })) })] : []),
      ]);
      return;
    case 'sebank_requests_v1': {
      const customerRequests = records.filter((record) => record.requestedByUserRole === 'CUSTOMER');
      const reviewRequests = records.filter((record) => record.requestedByUserRole !== 'CUSTOMER');
      await prisma.$transaction([
        prisma.customerRequests.deleteMany(),
        prisma.reviewRequests.deleteMany(),
        ...(customerRequests.length ? [prisma.customerRequests.createMany({ data: customerRequests.map((record) => ({ id: record.id, payload: payload(record) })) })] : []),
        ...(reviewRequests.length ? [prisma.reviewRequests.createMany({ data: reviewRequests.map((record) => ({ id: record.id, payload: payload(record) })) })] : []),
      ]);
      return;
    }
    case 'sebank_audit_logs_v1':
      await prisma.$transaction([
        prisma.activityHistory.deleteMany(),
        ...(records.length ? [prisma.activityHistory.createMany({ data: records.map((record) => ({ id: record.id, payload: payload(record) })) })] : []),
      ]);
      return;
    case 'sebank_transactions_v1':
      await prisma.$transaction([
        prisma.customerTransactionsStatements.deleteMany(),
        ...(records.length ? [prisma.customerTransactionsStatements.createMany({ data: records.map((record) => ({ id: record.id, payload: payload(record) })) })] : []),
      ]);
      return;
    case 'sebank_auth_session_v1':
    case 'sebank_current_user_v1': {
      const record = records[0];
      if (!record) {
        await prisma.authSession.deleteMany({ where: { id: collection } });
        return;
      }
      const value = 'value' in record ? record.value : record;
      await prisma.authSession.upsert({
        where: { id: collection },
        update: { payload: payload({ id: 'state', value }) },
        create: { id: collection, payload: payload({ id: 'state', value }) },
      });
      return;
    }
    case 'customer_rewards_and_lounge_access':
      await prisma.$transaction([
        prisma.customerRewardsAirportLoungeAccess.deleteMany(),
        ...(records.length ? [prisma.customerRewardsAirportLoungeAccess.createMany({ data: records.map((record) => ({ id: record.id, payload: payload(record) })) })] : []),
      ]);
      return;
    case 'customer_help_and_card_safety':
      await prisma.$transaction([
        prisma.customerHelpCardSafety.deleteMany(),
        ...(records.length ? [prisma.customerHelpCardSafety.createMany({ data: records.map((record) => ({ id: record.id, payload: payload(record) })) })] : []),
      ]);
      return;
    case 'customer_dashboard':
      await prisma.$transaction([
        prisma.customerDashboard.deleteMany(),
        ...(records.length ? [prisma.customerDashboard.createMany({ data: records.map((record) => ({ id: record.id, payload: payload(record) })) })] : []),
      ]);
  }
}

app.get('/api/storage', async (_request, response, next) => {
  try {
    response.json(await getCollections());
  } catch (error) {
    next(error);
  }
});

app.put('/api/storage/:collection', async (request, response, next) => {
  try {
    const collection = request.params.collection as Collection;
    if (!collections.includes(collection)) {
      response.status(404).json({ error: 'Unknown storage collection' });
      return;
    }
    if (!Array.isArray(request.body)) {
      response.status(400).json({ error: 'Expected an array of records' });
      return;
    }
    for (const record of request.body as unknown[]) {
      if (typeof record !== 'object' || record === null || !('id' in record) || typeof record.id !== 'string') {
        response.status(400).json({ error: 'Every record must have a string id' });
        return;
      }
    }
    await saveRows(collection, request.body as PayloadRecord[]);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  console.error('Database API request failed:', error);
  response.status(500).json({ error: 'Database request failed' });
});

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`Database API listening at http://127.0.0.1:${port}`);
});

async function shutdown() {
  server.close();
  await prisma.$disconnect();
}

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
