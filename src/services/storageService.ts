import { 
  Card, 
  CardStatus, 
  CardStatusHistory, 
  CardRequest, 
  Customer, 
  Account, 
  Branch, 
  User, 
  OfficerAccessStatus,
  CardTransaction,
  StatusChangeReasonCode,
  STATE_TRANSITIONS,
  CardSecurityControls,
  CardProduct,
  VaultInventoryItem,
  CardDispute,
  BatchConsignment,
  DisputeStatus
} from '../types';
import { 
  INITIAL_BRANCHES, 
  INITIAL_USERS, 
  INITIAL_CONSIGNMENTS
} from '../data/seedData';

const STORAGE_KEYS = {
  CARDS: 'sebank_cards_v1',
  CUSTOMERS: 'sebank_customers_v1',
  ACCOUNTS: 'sebank_accounts_v1',
  BRANCHES: 'sebank_branches_v1',
  USERS: 'sebank_users_v2', // Upgraded to v2 to guarantee credentials and usernames
  AUDIT_LOGS: 'sebank_audit_logs_v1',
  REQUESTS: 'sebank_requests_v1',
  TRANSACTIONS: 'sebank_transactions_v1',
  CURRENT_USER_ID: 'sebank_current_user_v1',
  AUTH_SESSION: 'sebank_auth_session_v1',
  VAULT_INVENTORY: 'sebank_vault_inventory_v1',
  DISPUTES: 'sebank_disputes_v1',
  CONSIGNMENTS: 'sebank_consignments_v1',
};

export class StorageService {
  private static readonly databaseKeys = [
    STORAGE_KEYS.CARDS,
    STORAGE_KEYS.CUSTOMERS,
    STORAGE_KEYS.ACCOUNTS,
    STORAGE_KEYS.BRANCHES,
    STORAGE_KEYS.USERS,
    STORAGE_KEYS.AUDIT_LOGS,
    STORAGE_KEYS.REQUESTS,
    STORAGE_KEYS.TRANSACTIONS,
    STORAGE_KEYS.VAULT_INVENTORY,
    STORAGE_KEYS.DISPUTES,
    STORAGE_KEYS.CONSIGNMENTS,
    STORAGE_KEYS.AUTH_SESSION,
    STORAGE_KEYS.CURRENT_USER_ID,
    'customer_rewards_and_lounge_access',
    'customer_help_and_card_safety',
    'customer_dashboard',
  ];
  private static readonly pendingWrites = new Map<string, Promise<void>>();
  private static readonly memory = new Map<string, string>();

  static init() {
    if (!this.getItem(STORAGE_KEYS.CARDS)) {
      this.initializeSeed();
    }
  }

  private static getItem(key: string): string | null {
    return this.memory.get(key) ?? null;
  }

  private static setItem(key: string, value: string) {
    this.memory.set(key, value);
  }

  private static initializeSeed() {
    this.persist(STORAGE_KEYS.CARDS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.CUSTOMERS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.ACCOUNTS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.BRANCHES, JSON.stringify(INITIAL_BRANCHES));
    this.persist(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    this.persist(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.REQUESTS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.VAULT_INVENTORY, JSON.stringify([]));
    this.persist(STORAGE_KEYS.DISPUTES, JSON.stringify([]));
    this.persist(STORAGE_KEYS.CONSIGNMENTS, JSON.stringify(INITIAL_CONSIGNMENTS));
    this.persist(STORAGE_KEYS.CURRENT_USER_ID, JSON.stringify('USR-ADMIN'));
  }

  private static persist(key: string, value: string) {
    this.setItem(key, value);
    if (!this.databaseKeys.includes(key)) return;

    const previousWrite = this.pendingWrites.get(key) ?? Promise.resolve();
    const write = previousWrite.then(async () => {
      const parsed = JSON.parse(value) as unknown;
      const records = Array.isArray(parsed) ? parsed : [{ id: 'state', value: parsed }];
      const response = await fetch(`/api/storage/${encodeURIComponent(key)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(records),
      });
      if (!response.ok) {
        throw new Error(`Database save failed for ${key}: HTTP ${response.status}`);
      }
    }).catch((error: unknown) => {
      console.error(`Unable to persist ${key} to the database:`, error);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('database-error', { detail: error }));
      }
    });
    this.pendingWrites.set(key, write);
  }

  static async loadFromDatabase(): Promise<boolean> {
    try {
      const response = await fetch('/api/storage');
      if (!response.ok) {
        throw new Error(`Database load failed: HTTP ${response.status}`);
      }
      const records = await response.json() as Record<string, unknown[]>;
      for (const key of this.databaseKeys) {
        if (Array.isArray(records[key])) {
          const collection = records[key] as { id?: string; value?: unknown }[];
          if (key === STORAGE_KEYS.AUTH_SESSION || key === STORAGE_KEYS.CURRENT_USER_ID) {
            const state = collection.find((record) => record.id === 'state');
            if (state) {
              this.setItem(key, JSON.stringify(state.value ?? null));
            }
          } else {
            this.setItem(key, JSON.stringify(collection));
          }
        }
      }
      if (!this.getItem(STORAGE_KEYS.AUTH_SESSION)) {
        this.persist(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(null));
      }
      if (!this.getItem(STORAGE_KEYS.CURRENT_USER_ID)) {
        this.persist(STORAGE_KEYS.CURRENT_USER_ID, JSON.stringify('USR-ADMIN'));
      }
      return true;
    } catch (error) {
      console.error('Unable to load application data from the database:', error);
      return false;
    }
  }

  static resetToSeed() {
    this.persist(STORAGE_KEYS.CARDS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.CUSTOMERS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.ACCOUNTS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.BRANCHES, JSON.stringify(INITIAL_BRANCHES));
    this.persist(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    this.persist(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.REQUESTS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([]));
    this.persist(STORAGE_KEYS.VAULT_INVENTORY, JSON.stringify([]));
    this.persist(STORAGE_KEYS.DISPUTES, JSON.stringify([]));
    this.persist(STORAGE_KEYS.CONSIGNMENTS, JSON.stringify(INITIAL_CONSIGNMENTS));
    this.persist(STORAGE_KEYS.CURRENT_USER_ID, JSON.stringify('USR-ADMIN'));
  }

  // --- Cards ---
  static getCards(): Card[] {
    const raw = this.getItem(STORAGE_KEYS.CARDS);
    return raw ? JSON.parse(raw) : [];
  }

  static getCardById(id: string): Card | undefined {
    return this.getCards().find(c => c.id === id);
  }

  static saveCards(cards: Card[]) {
    this.persist(STORAGE_KEYS.CARDS, JSON.stringify(cards));
  }

  static createCard(card: Card, user: User, reasonDescription = 'New Card issuance'): Card {
    const cards = this.getCards();
    cards.unshift(card);
    this.saveCards(cards);

    // Record initial status audit log
    this.addAuditLog({
      id: `LOG-${Date.now()}`,
      cardId: card.id,
      oldStatus: 'PENDING',
      newStatus: card.status,
      reasonCode: 'ROUTINE_ACTIVATION',
      reasonDescription: `${reasonDescription} initiated by ${user.name}`,
      changedByUserId: user.id,
      changedByUserName: user.name,
      changedByUserRole: user.role,
      changedAt: new Date().toISOString(),
    });

    return card;
  }

  // --- Strict State Machine Transition ---
  static changeCardStatus(
    cardId: string, 
    newStatus: CardStatus, 
    reasonCode: StatusChangeReasonCode, 
    reasonDescription: string, 
    user: User
  ): { success: boolean; message: string; card?: Card; replacementCard?: Card } {
    const cards = this.getCards();
    const cardIndex = cards.findIndex(c => c.id === cardId);

    if (cardIndex === -1) {
      return { success: false, message: 'Card not found' };
    }

    const card = cards[cardIndex];
    const oldStatus = card.status;
    const allowed = STATE_TRANSITIONS[oldStatus] || [];

    if (!allowed.includes(newStatus)) {
      return { 
        success: false, 
        message: `Security violation: Transition from ${oldStatus} to ${newStatus} is prohibited by state machine policy.` 
      };
    }

    let replacementCard: Card | undefined = undefined;

    // Special handler: If transition is EXPIRED -> REPLACED, generate a replacement card!
    if (oldStatus === 'EXPIRED' && newStatus === 'REPLACED') {
      const randomLast4 = Math.floor(1000 + Math.random() * 9000);
      const prefix = card.type === 'VISA' ? '4532' : card.type === 'MASTERCARD' ? '5421' : '5234';
      
      const newIssueDate = new Date().toISOString().split('T')[0];
      const expiry = new Date();
      expiry.setFullYear(expiry.getFullYear() + 4);
      const newExpiryDate = expiry.toISOString().split('T')[0];

      replacementCard = {
        id: `CRD-${Date.now().toString().slice(-4)}`,
        cardNoMasked: `${prefix} •••• •••• ${randomLast4}`,
        cardholderName: card.cardholderName,
        type: card.type,
        product: card.product,
        category: card.category,
        status: 'PENDING',
        issueDate: newIssueDate,
        expiryDate: newExpiryDate,
        accountId: card.accountId,
        customerId: card.customerId,
        branchId: card.branchId,
        creditLimit: card.creditLimit,
        availableBalance: card.availableBalance,
        currency: card.currency,
        previousCardId: card.id,
        controls: { ...card.controls },
        notes: `Replacement card issued for expired card ${card.cardNoMasked}`,
      };

      cards.unshift(replacementCard);
      card.replacementCardId = replacementCard.id;
    }

    card.status = newStatus;
    cards[cardIndex] = card;
    this.saveCards(cards);

    // Audit log
    this.addAuditLog({
      id: `LOG-${Date.now()}`,
      cardId: card.id,
      oldStatus,
      newStatus,
      reasonCode,
      reasonDescription: reasonDescription || `Status changed from ${oldStatus} to ${newStatus}`,
      changedByUserId: user.id,
      changedByUserName: user.name,
      changedByUserRole: user.role,
      changedAt: new Date().toISOString(),
    });

    return { 
      success: true, 
      message: `Card status successfully updated to ${newStatus}.`, 
      card, 
      replacementCard 
    };
  }

  // --- Update Security Controls / Limits ---
  static updateCardControls(cardId: string, controls: CardSecurityControls, user: User): boolean {
    const cards = this.getCards();
    const cardIndex = cards.findIndex(c => c.id === cardId);
    if (cardIndex === -1) return false;

    cards[cardIndex].controls = controls;
    this.saveCards(cards);

    this.addAuditLog({
      id: `LOG-${Date.now()}`,
      cardId,
      oldStatus: cards[cardIndex].status,
      newStatus: cards[cardIndex].status,
      reasonCode: 'CUSTOMER_REQUEST',
      reasonDescription: `Security controls/limits updated (POS: ${controls.posDailyLimit}, ATM: ${controls.atmDailyLimit}, E-Com: ${controls.eCommerceEnabled})`,
      changedByUserId: user.id,
      changedByUserName: user.name,
      changedByUserRole: user.role,
      changedAt: new Date().toISOString(),
    });

    return true;
  }

  // --- Audit Logs ---
  static getAuditLogs(): CardStatusHistory[] {
    const raw = this.getItem(STORAGE_KEYS.AUDIT_LOGS);
    const logs: CardStatusHistory[] = raw ? JSON.parse(raw) : [];
    return logs.sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime());
  }

  static getAuditLogsByCardId(cardId: string): CardStatusHistory[] {
    return this.getAuditLogs().filter(log => log.cardId === cardId);
  }

  static addAuditLog(log: CardStatusHistory) {
    const logs = this.getAuditLogs();
    logs.unshift(log);
    this.persist(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs));
  }

  // --- Maker-Checker Requests ---
  static getRequests(): CardRequest[] {
    const raw = this.getItem(STORAGE_KEYS.REQUESTS);
    const reqs: CardRequest[] = raw ? JSON.parse(raw) : [];
    return reqs.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }

  static createRequest(
    cardId: string, 
    customerId: string, 
    type: CardRequest['type'], 
    details: CardRequest['details'], 
    user: User
  ): CardRequest {
    const requests = this.getRequests();
    const newReq: CardRequest = {
      id: `REQ-${Date.now().toString().slice(-4)}`,
      cardId,
      customerId,
      type,
      status: 'PENDING',
      requestedByUserId: user.id,
      requestedByUserName: user.name,
      requestedByUserRole: user.role,
      requestedAt: new Date().toISOString(),
      details,
    };
    requests.unshift(newReq);
    this.persist(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
    return newReq;
  }

  static processRequest(
    requestId: string, 
    decision: 'APPROVED' | 'REJECTED', 
    remarks: string, 
    checker: User
  ): { success: boolean; message: string } {
    const requests = this.getRequests();
    const reqIndex = requests.findIndex(r => r.id === requestId);
    if (reqIndex === -1) return { success: false, message: 'Request not found' };

    const req = requests[reqIndex];

    // Banking Maker-Checker Rule: Maker cannot approve their own request!
    if (req.requestedByUserId === checker.id) {
      return { 
        success: false, 
        message: 'Maker-Checker Violation: You cannot authorize a request you initiated yourself.' 
      };
    }

    req.status = decision;
    req.approvedByUserId = checker.id;
    req.approvedByUserName = checker.name;
    req.approvedByUserRole = checker.role;
    req.approvedAt = new Date().toISOString();
    req.checkerRemarks = remarks;

    requests[reqIndex] = req;
    this.persist(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));

    // If approved, apply the side effect to the card
    if (decision === 'APPROVED') {
      const card = this.getCardById(req.cardId);
      if (card) {
        if (req.type === 'UNBLOCK_REQUEST' && card.status === 'BLOCKED') {
          this.changeCardStatus(
            card.id, 
            'ACTIVATED', 
            'CUSTOMER_REQUEST', 
            `Approved by Checker ${checker.name} based on Request ${req.id}: ${remarks}`, 
            checker
          );
        } else if (req.type === 'LIMIT_CHANGE' && req.details.newLimit) {
          const cards = this.getCards();
          const cIdx = cards.findIndex(c => c.id === card.id);
          if (cIdx !== -1) {
            cards[cIdx].creditLimit = req.details.newLimit;
            this.saveCards(cards);
            this.addAuditLog({
              id: `LOG-${Date.now()}`,
              cardId: card.id,
              oldStatus: card.status,
              newStatus: card.status,
              reasonCode: 'CUSTOMER_REQUEST',
              reasonDescription: `Credit limit updated to BDT ${req.details.newLimit.toLocaleString()} (Checker Approved: ${checker.name})`,
              changedByUserId: checker.id,
              changedByUserName: checker.name,
              changedByUserRole: checker.role,
              changedAt: new Date().toISOString(),
            });
          }
        } else if (req.type === 'CARD_REPLACEMENT') {
          // If expired or damaged, initiate replacement
          if (card.status === 'EXPIRED') {
            this.changeCardStatus(
              card.id,
              'REPLACED',
              'EXPIRED_REPLACEMENT',
              `Replacement authorized by Checker ${checker.name}. Requisition: ${remarks}`,
              checker
            );
          }
        }
      }
    }

    return { success: true, message: `Request ${req.id} has been ${decision.toLowerCase()}.` };
  }

  // --- Transactions ---
  static getTransactions(): CardTransaction[] {
    const raw = this.getItem(STORAGE_KEYS.TRANSACTIONS);
    return raw ? JSON.parse(raw) : [];
  }

  static getTransactionsByCardId(cardId: string): CardTransaction[] {
    return this.getTransactions().filter(t => t.cardId === cardId);
  }

  // --- Branch Vault & Box Inventory Management ---
  static getVaultInventory(): VaultInventoryItem[] {
    const raw = this.getItem(STORAGE_KEYS.VAULT_INVENTORY);
    if (!raw) {
      this.persist(STORAGE_KEYS.VAULT_INVENTORY, JSON.stringify([]));
      return [];
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  static saveVaultInventory(items: VaultInventoryItem[]) {
    this.persist(STORAGE_KEYS.VAULT_INVENTORY, JSON.stringify(items));
  }

  static addVaultItem(item: VaultInventoryItem, user: User): VaultInventoryItem {
    const items = this.getVaultInventory();
    items.unshift(item);
    this.saveVaultInventory(items);

    this.addAuditLog({
      id: `LOG-${Date.now()}`,
      cardId: item.cardId || item.id,
      oldStatus: 'PENDING',
      newStatus: 'PENDING',
      reasonCode: 'ROUTINE_ACTIVATION',
      reasonDescription: `Inward consignment received & placed in ${item.location.boxNo} (${item.location.slotOrEnvelopeNo}) by Vault Custodian ${user.name}`,
      changedByUserId: user.id,
      changedByUserName: user.name,
      changedByUserRole: user.role,
      changedAt: new Date().toISOString(),
    });

    return item;
  }

  static deliverVaultItem(
    itemId: string,
    verificationMethod: 'SELF_NID' | 'SELF_BIOMETRIC' | 'NOMINEE_AUTH_LETTER',
    notes: string,
    user: User
  ): { success: boolean; message: string; item?: VaultInventoryItem } {
    const items = this.getVaultInventory();
    const idx = items.findIndex(i => i.id === itemId);
    if (idx === -1) return { success: false, message: 'Vault item not found.' };

    const item = items[idx];
    item.status = 'DELIVERED_TO_CUSTOMER';
    item.deliveredAt = new Date().toISOString();
    item.deliveredByOfficerName = user.name;
    item.recipientVerificationMethod = verificationMethod;
    item.handoverNotes = notes;

    items[idx] = item;
    this.saveVaultInventory(items);

    // If item has a linked card, activate it or log card delivery
    if (item.cardId) {
      const card = this.getCardById(item.cardId);
      if (card && card.status === 'PENDING') {
        this.changeCardStatus(
          card.id,
          'ACTIVATED',
          'ROUTINE_ACTIVATION',
          `Card physically collected at branch counter and handed over to ${item.customerName} by ${user.name}. NID verified.`,
          user
        );
      }
    }

    return {
      success: true,
      message: `${item.itemType.replace(/_/g, ' ')} successfully handed over to ${item.customerName}.`,
      item,
    };
  }

  static searchVaultByAccountOrPhone(query: string): VaultInventoryItem[] {
    const clean = query.trim().toLowerCase();
    if (!clean) return this.getVaultInventory();
    return this.getVaultInventory().filter(i => 
      i.accountNo.toLowerCase().includes(clean) ||
      i.customerPhone.toLowerCase().includes(clean) ||
      i.customerName.toLowerCase().includes(clean) ||
      i.customerNid.toLowerCase().includes(clean) ||
      (i.cardNoMasked && i.cardNoMasked.toLowerCase().includes(clean)) ||
      i.location.boxNo.toLowerCase().includes(clean)
    );
  }

  // --- Customers, Accounts, Branches, Users ---
  static getCustomers(): Customer[] {
    const raw = this.getItem(STORAGE_KEYS.CUSTOMERS);
    return raw ? JSON.parse(raw) : [];
  }

  static getAccounts(): Account[] {
    const raw = this.getItem(STORAGE_KEYS.ACCOUNTS);
    return raw ? JSON.parse(raw) : [];
  }

  static createCustomerAccount(data: {
    name: string;
    phone: string;
    email: string;
    nid: string;
    dob: string;
    address: string;
    branchId: string;
    accountNo: string;
    accountType: Account['accountType'];
    imageDataUrl?: string;
  }): { success: boolean; message: string } {
    const customers = this.getCustomers();
    const accounts = this.getAccounts();
    const email = data.email.trim().toLowerCase();
    const accountNo = data.accountNo.replace(/[\s-]/g, '');
    const nid = data.nid.replace(/\D/g, '');

    if (customers.some(customer => customer.email.trim().toLowerCase() === email)) {
      return { success: false, message: 'A customer record already uses this email address.' };
    }
    if (customers.some(customer => customer.nid.replace(/\D/g, '') === nid)) {
      return { success: false, message: 'A customer record already uses this NID number.' };
    }
    if (accounts.some(account => account.accountNo.replace(/[\s-]/g, '') === accountNo)) {
      return { success: false, message: 'An account already uses this account number.' };
    }

    const customer: Customer = {
      id: `CUST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: data.name.trim(),
      phone: data.phone.trim(),
      email,
      nid,
      dob: data.dob,
      address: data.address.trim(),
      branchId: data.branchId,
      ...(data.imageDataUrl ? { imageDataUrl: data.imageDataUrl } : {}),
    };
    const account: Account = {
      id: `ACC-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      customerId: customer.id,
      accountNo,
      accountType: data.accountType,
      balance: 0,
      currency: 'BDT',
      status: 'ACTIVE',
    };

    this.persist(STORAGE_KEYS.CUSTOMERS, JSON.stringify([...customers, customer]));
    this.persist(STORAGE_KEYS.ACCOUNTS, JSON.stringify([...accounts, account]));
    return { success: true, message: `${customer.name} and bank account were added.` };
  }

  static updateCustomerAccount(
    customerId: string,
    accountId: string,
    changes: Pick<Customer, 'name' | 'phone' | 'email' | 'dob' | 'address' | 'branchId' | 'imageDataUrl'>
      & Pick<Account, 'accountType' | 'balance' | 'currency' | 'status'>
  ): { success: boolean; message: string } {
    const customers = this.getCustomers();
    const accounts = this.getAccounts();
    const customer = customers.find(record => record.id === customerId);
    const account = accounts.find(record => record.id === accountId && record.customerId === customerId);
    if (!customer || !account) {
      return { success: false, message: 'The account holder or linked bank account could not be found.' };
    }
    const email = changes.email.trim().toLowerCase();
    if (customers.some(record => record.id !== customerId && record.email.trim().toLowerCase() === email)) {
      return { success: false, message: 'Another customer record already uses this email address.' };
    }
    const users = this.getUsers();
    if (users.some(user => user.customerId !== customerId && user.email.trim().toLowerCase() === email)) {
      return { success: false, message: 'Another user account already uses this email address.' };
    }

    const updatedCustomer: Customer = {
      ...customer,
      name: changes.name.trim(),
      phone: changes.phone.trim(),
      email,
      dob: changes.dob,
      address: changes.address.trim(),
      branchId: changes.branchId,
      imageDataUrl: changes.imageDataUrl === undefined ? customer.imageDataUrl : (changes.imageDataUrl || undefined),
    };
    const updatedAccount: Account = {
      ...account,
      accountType: changes.accountType,
      balance: changes.balance,
      currency: changes.currency,
      status: changes.status,
    };
    this.persist(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers.map(record => record.id === customerId ? updatedCustomer : record)));
    this.persist(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts.map(record => record.id === accountId ? updatedAccount : record)));
    const customerLogin = users.find(user => user.customerId === customerId);
    if (customerLogin) {
      const updatedUsers = users.map(user => user.customerId === customerId
        ? { ...user, name: updatedCustomer.name, phone: updatedCustomer.phone, email, username: email, branchId: updatedCustomer.branchId }
        : user);
      this.persist(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));
    }
    return { success: true, message: `${updatedCustomer.name}'s account holder details were updated.` };
  }

  static getBranches(): Branch[] {
    const raw = this.getItem(STORAGE_KEYS.BRANCHES);
    return raw ? JSON.parse(raw) : INITIAL_BRANCHES;
  }

  static createBranch(data: Omit<Branch, 'id'>): { success: boolean; message: string } {
    const branches = this.getBranches();
    const cleanCode = data.code.trim().toLowerCase();
    if (branches.some(branch => branch.code.trim().toLowerCase() === cleanCode)) {
      return { success: false, message: 'A branch already uses this branch code.' };
    }

    const branch: Branch = {
      ...data,
      id: `BR-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: data.name.trim(),
      district: data.district.trim(),
      code: data.code.trim(),
      phone: data.phone.trim(),
    };
    this.persist(STORAGE_KEYS.BRANCHES, JSON.stringify([...branches, branch]));
    return { success: true, message: `${branch.name} was added to the branch directory.` };
  }

  static getUsers(): User[] {
    const raw = this.getItem(STORAGE_KEYS.USERS);
    if (!raw) {
      this.persist(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    try {
      const parsed: User[] = JSON.parse(raw);
      // Migrate and ensure all initial users have usernames and default passwords
      const mergedInitialUsers = INITIAL_USERS.map(initUser => {
        const found = parsed.find(p => p.id === initUser.id);
        return {
          ...initUser,
          ...found,
          username: found?.username || initUser.username,
          password: initUser.id === 'USR-ADMIN'
            ? initUser.password
            : (found?.password || initUser.password || 'password123'),
          email: initUser.id === 'USR-ADMIN' ? initUser.email : (found?.email || initUser.email),
          accessStatus: initUser.role === 'ADMIN' || initUser.role === 'CUSTOMER'
            ? 'ACTIVE'
            : (found?.accessStatus ?? (found?.accessEnabled ? 'ACTIVE' : initUser.accessStatus ?? 'PENDING')),
          employeeId: found?.employeeId || initUser.employeeId,
        };
      });
      const initialIds = new Set(INITIAL_USERS.map(user => user.id));
      const addedUsers = parsed.filter(user => !initialIds.has(user.id));
      return [...mergedInitialUsers, ...addedUsers];
    } catch {
      this.persist(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
  }

  // --- Real-Life Authentication ---
  static verifyCredentials(loginId: string, pass: string): { success: boolean; message: string } {
    const users = this.getUsers();
    const cleanId = (loginId || '').trim().toLowerCase();
    const cleanPass = pass || '';

    if (!cleanId) {
      return { success: false, message: 'Please enter your email address.' };
    }

    const user = users.find(u => {
      const uEmail = (u.email || '').toLowerCase();
      return uEmail === cleanId;
    });

    if (!user) {
      return { success: false, message: 'Invalid email address or password.' };
    }

    if (!cleanPass || cleanPass !== user.password) {
      return { success: false, message: 'Invalid email address or password.' };
    }

    if (user.role !== 'ADMIN' && user.role !== 'CUSTOMER' && user.accessStatus !== 'ACTIVE') {
      return { success: false, message: user.accessStatus === 'SUSPENDED'
        ? 'Your staff access has been suspended by the SVP.'
        : user.accessStatus === 'REMOVED'
          ? 'This staff account has been removed.'
          : 'Your staff access has not been approved by the SVP.' };
    }

    return { success: true, message: 'Credentials verified.' };
  }

  static registerCustomer(data: {
    accountNo: string;
    nid: string;
    email: string;
    password: string;
  }): { success: boolean; message: string } {
    const accountNo = data.accountNo.replace(/[\s-]/g, '');
    const nid = data.nid.replace(/\D/g, '');
    const email = data.email.trim().toLowerCase();
    const account = this.getAccounts().find(candidate =>
      candidate.accountNo.replace(/[\s-]/g, '') === accountNo && candidate.status === 'ACTIVE',
    );
    const customer = account && this.getCustomers().find(candidate =>
      candidate.id === account.customerId &&
      candidate.nid.replace(/\D/g, '') === nid &&
      candidate.email.trim().toLowerCase() === email,
    );

    if (!customer || !account) {
      return { success: false, message: 'The account, NID, and registered email did not match our records.' };
    }
    if (data.password.length < 8) {
      return { success: false, message: 'Password must be at least 8 characters.' };
    }

    const users = this.getUsers();
    const existing = users.find(user => user.customerId === customer.id);
    if (existing) {
      existing.password = data.password;
      existing.email = email;
      existing.username = email;
      this.persist(STORAGE_KEYS.USERS, JSON.stringify(users));
      return { success: true, message: 'Account created. Sign in with your new password.' };
    }
    if (users.some(user => user.email.trim().toLowerCase() === email)) {
      return { success: false, message: 'This email is already registered to another account.' };
    }

    const user: User = {
      id: `USR-${customer.id}`,
      name: customer.name,
      email,
      username: email,
      password: data.password,
      phone: customer.phone,
      role: 'CUSTOMER',
      designation: 'Retail Customer',
      branchId: customer.branchId,
      customerId: customer.id,
      accessStatus: 'ACTIVE',
    };
    this.persist(STORAGE_KEYS.USERS, JSON.stringify([...users, user]));
    return { success: true, message: 'Account created. Sign in with your new password.' };
  }

  static authenticate(loginId: string, pass: string): { success: boolean; user?: User; token?: string; message: string } {
    const verification = this.verifyCredentials(loginId, pass);
    if (!verification.success) return verification;
    const cleanId = loginId.trim().toLowerCase();
    const user = this.getUsers().find(candidate => candidate.email.toLowerCase() === cleanId);
    if (!user) return { success: false, message: 'Invalid email address or password.' };
    return this.createAuthSessionForUser(user);
  }

  static createOfficer(data: Omit<User, 'id' | 'accessStatus' | 'role'> & { role: Exclude<User['role'], 'ADMIN' | 'CUSTOMER'> }): { success: boolean; message: string } {
    const users = this.getUsers();
    if (users.some(user => user.email.trim().toLowerCase() === data.email.trim().toLowerCase())) {
      return { success: false, message: 'An account already uses this email address.' };
    }
    if (data.employeeId && users.some(user => user.employeeId?.trim().toLowerCase() === data.employeeId?.trim().toLowerCase())) {
      return { success: false, message: 'An account already uses this employee ID.' };
    }

    const user: User = {
      ...data,
      id: `USR-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`}`,
      username: data.email.trim().toLowerCase(),
      email: data.email.trim().toLowerCase(),
      accessStatus: 'PENDING',
    };
    this.persist(STORAGE_KEYS.USERS, JSON.stringify([...users, user]));
    return { success: true, message: `${user.name} was added and is waiting for SVP approval.` };
  }

  static setOfficerAccessStatus(userId: string, status: OfficerAccessStatus): boolean {
    if (status === 'REMOVED' || status === 'PENDING') return false;
    return this.updateOfficerAccessStatus(userId, status);
  }

  static removeOfficer(userId: string): boolean {
    return this.updateOfficerAccessStatus(userId, 'REMOVED');
  }

  private static updateOfficerAccessStatus(userId: string, status: OfficerAccessStatus): boolean {
    const users = this.getUsers();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex === -1) return false;
    if (users[userIndex].role === 'ADMIN' || users[userIndex].role === 'CUSTOMER') return false;

    users[userIndex] = { ...users[userIndex], accessStatus: status };
    this.persist(STORAGE_KEYS.USERS, JSON.stringify(users));
    return true;
  }

  private static createAuthSessionForUser(user: User): { success: boolean; user: User; token: string; message: string } {
    const token = `SEB-JWT-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    user.lastLoginAt = new Date().toISOString();

    const users = this.getUsers();
    const userIdx = users.findIndex(u => u.id === user.id);
    if (userIdx !== -1) {
      users[userIdx] = user;
      this.persist(STORAGE_KEYS.USERS, JSON.stringify(users));
    }

    const sessionData = {
      token,
      userId: user.id,
      loginAt: user.lastLoginAt,
    };

    this.persist(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(sessionData));
    this.persist(STORAGE_KEYS.CURRENT_USER_ID, JSON.stringify(user.id));

    return {
      success: true,
      user,
      token,
      message: `Welcome back, ${user.name}.`,
    };
  }

  static getAuthSession(): { authenticated: boolean; user?: User; token?: string } {
    try {
      const raw = this.getItem(STORAGE_KEYS.AUTH_SESSION);
      if (!raw) return { authenticated: false };
      const parsed = JSON.parse(raw);
      const user = this.getUsers().find(u => u.id === parsed.userId);
      if (!user) return { authenticated: false };
      if (user.role !== 'ADMIN' && user.role !== 'CUSTOMER' && user.accessStatus !== 'ACTIVE') {
        this.logout();
        return { authenticated: false };
      }
      return { authenticated: true, user, token: parsed.token };
    } catch {
      return { authenticated: false };
    }
  }

  static logout() {
    this.persist(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(null));
  }

  // --- Current User Session ---
  static getCurrentUserId(): string {
    const raw = this.getItem(STORAGE_KEYS.CURRENT_USER_ID);
    return raw ? JSON.parse(raw) as string : 'USR-ADMIN';
  }

  static setCurrentUserId(userId: string) {
    this.persist(STORAGE_KEYS.CURRENT_USER_ID, JSON.stringify(userId));
  }

  static getCustomerRewards<T = unknown>(): T[] {
    const raw = this.getItem('customer_rewards_and_lounge_access');
    return raw ? JSON.parse(raw) as T[] : [];
  }

  static getCustomerHelpSafety<T = unknown>(): T[] {
    const raw = this.getItem('customer_help_and_card_safety');
    return raw ? JSON.parse(raw) as T[] : [];
  }

  static getCustomerDashboard<T = unknown>(): T[] {
    const raw = this.getItem('customer_dashboard');
    return raw ? JSON.parse(raw) as T[] : [];
  }

  // --- Utility: Check if card expires in 30 days ---
  static isExpiringIn30Days(expiryDateStr: string): boolean {
    const expiry = new Date(expiryDateStr);
    const today = new Date('2026-11-26'); // Reference date
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 && diffDays <= 30;
  }

  // --- Disputes & Chargebacks ---
  static getDisputes(): CardDispute[] {
    const raw = this.getItem(STORAGE_KEYS.DISPUTES);
    return raw ? JSON.parse(raw) : [];
  }

  static saveDisputes(disputes: CardDispute[]) {
    this.persist(STORAGE_KEYS.DISPUTES, JSON.stringify(disputes));
  }

  static createDispute(
    data: Omit<CardDispute, 'id' | 'filedAt' | 'handledByOfficerName'>,
    officerName: string
  ): CardDispute {
    const disputes = this.getDisputes();
    const newDispute: CardDispute = {
      ...data,
      id: `DSP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      filedAt: new Date().toISOString(),
      handledByOfficerName: officerName,
    };
    disputes.unshift(newDispute);
    this.saveDisputes(disputes);
    return newDispute;
  }

  static updateDisputeStatus(
    disputeId: string,
    newStatus: DisputeStatus,
    investigationNotes?: string,
    provisionalCreditAmount?: number
  ): boolean {
    const disputes = this.getDisputes();
    const idx = disputes.findIndex(d => d.id === disputeId);
    if (idx === -1) return false;

    disputes[idx].status = newStatus;
    if (investigationNotes) {
      disputes[idx].investigationNotes = investigationNotes;
    }
    if (provisionalCreditAmount !== undefined) {
      disputes[idx].provisionalCreditAmount = provisionalCreditAmount;
    }
    if (newStatus === 'MERCHANT_REFUNDED' || newStatus === 'REJECTED_BY_SWITCH') {
      disputes[idx].resolvedAt = new Date().toISOString();
    }

    this.saveDisputes(disputes);
    return true;
  }

  // --- Batch Consignments ---
  static getConsignments(): BatchConsignment[] {
    const raw = this.getItem(STORAGE_KEYS.CONSIGNMENTS);
    return raw ? JSON.parse(raw) : INITIAL_CONSIGNMENTS;
  }

  static saveConsignments(consignments: BatchConsignment[]) {
    this.persist(STORAGE_KEYS.CONSIGNMENTS, JSON.stringify(consignments));
  }

  static acknowledgeConsignment(id: string, officerName: string, officerId: string): boolean {
    const consignments = this.getConsignments();
    const c = consignments.find(item => item.id === id);
    if (!c) return false;

    c.status = 'RECEIVED_VERIFIED';
    c.receivedDate = new Date().toISOString().split('T')[0];
    c.receivedByOfficerId = officerId;
    c.receivedByOfficerName = officerName;
    this.saveConsignments(consignments);
    return true;
  }

  // --- Real Banking Operations: PIN & Green PIN ---
  static resetPinCounter(cardId: string, officer: User): boolean {
    const cards = this.getCards();
    const card = cards.find(c => c.id === cardId);
    if (!card) return false;

    card.pinRetryCount = 0;
    card.isPinLocked = false;
    this.saveCards(cards);

    // Record in regulatory audit trail
    this.addAuditLog({
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      cardId,
      oldStatus: card.status,
      newStatus: card.status,
      reasonCode: 'PIN_EXHAUSTED',
      reasonDescription: `ATM PIN retry counter reset by ${officer.name} (${officer.designation}) following customer identity verification.`,
      changedByUserId: officer.id,
      changedByUserName: officer.name,
      changedByUserRole: officer.role,
      changedAt: new Date().toISOString(),
    });
    return true;
  }

  static generateGreenPin(cardId: string, officer: User): string {
    const cards = this.getCards();
    const card = cards.find(c => c.id === cardId);
    if (!card) return '';

    const greenPinToken = Math.floor(100000 + Math.random() * 900000).toString();
    card.greenPinToken = greenPinToken;
    card.greenPinGeneratedAt = new Date().toISOString();
    this.saveCards(cards);

    this.addAuditLog({
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      cardId,
      oldStatus: card.status,
      newStatus: card.status,
      reasonCode: 'ROUTINE_ACTIVATION',
      reasonDescription: `Green PIN OTP dispatched to customer registered mobile by ${officer.name}. Valid for 24 hours at any Southeast Bank ATM.`,
      changedByUserId: officer.id,
      changedByUserName: officer.name,
      changedByUserRole: officer.role,
      changedAt: new Date().toISOString(),
    });
    return greenPinToken;
  }

  static hotlistCardWithIncident(
    cardId: string,
    reason: StatusChangeReasonCode,
    policeGdNo: string,
    caseNo: string,
    notes: string,
    officer: User
  ): boolean {
    const cards = this.getCards();
    const card = cards.find(c => c.id === cardId);
    if (!card) return false;

    const oldStatus = card.status;
    card.status = 'BLOCKED';
    card.hotlistCaseNo = caseNo || `INC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    card.policeGdNo = policeGdNo;
    card.notes = notes;
    this.saveCards(cards);

    this.addAuditLog({
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      cardId,
      oldStatus,
      newStatus: 'BLOCKED',
      reasonCode: reason,
      reasonDescription: `EMERGENCY HOTLIST: ${notes}. Police GD: ${policeGdNo || 'N/A'}. Incident Ref: ${card.hotlistCaseNo}. Reported to Visa/NPSB switch by ${officer.name}.`,
      changedByUserId: officer.id,
      changedByUserName: officer.name,
      changedByUserRole: officer.role,
      changedAt: new Date().toISOString(),
    });
    return true;
  }
}
