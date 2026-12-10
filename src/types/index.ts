export type CardStatus = 'PENDING' | 'ACTIVATED' | 'BLOCKED' | 'EXPIRED' | 'CANCELLED' | 'REPLACED';

export type CardType = 'VISA' | 'MASTERCARD' | 'NEXUS';

export type CardProduct = 'CLASSIC' | 'GOLD' | 'PLATINUM' | 'TITANIUM' | 'WORLD';

export type CardCategory = 'DEBIT' | 'CREDIT' | 'PREPAID';

export type UserRole = 'ADMIN' | 'OFFICER_MAKER' | 'OFFICER_CHECKER' | 'VAULT_CUSTODIAN' | 'CUSTOMER';
export type OfficerAccessStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'REMOVED';

export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  password?: string;
  employeeId?: string;
  phone?: string;
  role: UserRole;
  accessStatus?: OfficerAccessStatus;
  accessEnabled?: boolean;
  designation: string;
  branchId: string;
  avatar?: string;
  customerId?: string; // if role is CUSTOMER
  lastLoginAt?: string;
}

export type InventoryItemType = 'DEBIT_CARD' | 'CREDIT_CARD' | 'CHEQUE_BOOK_25L' | 'CHEQUE_BOOK_50L';

export type InventoryItemStatus = 
  | 'IN_VAULT'              // In physical box inside branch vault
  | 'AT_COUNTER'            // Transferred to counter desk for customer collection
  | 'DELIVERED_TO_CUSTOMER' // Handed over to verified customer
  | 'RETURNED_TO_CPC'       // Returned to central processing center after 90 days
  | 'DESTROYED';            // Perforated under audit supervision

export interface PhysicalStorageLocation {
  vaultRoom: string;      // e.g. "Main Vault (Strong Room 1)"
  lockerOrCabinet: string;// e.g. "Locker C"
  shelfNo: string;        // e.g. "Shelf 2"
  boxNo: string;          // e.g. "Box #14 (Cards A-K)" or "Box #07 (Cheques)"
  slotOrEnvelopeNo: string; // e.g. "Slot 12"
}

export interface VaultInventoryItem {
  id: string;                    // e.g. "INV-4011"
  itemType: InventoryItemType;
  cardId?: string;               // linked Card ID if card
  cardNoMasked?: string;
  chequeBookDetails?: {
    startLeafNo: string;         // e.g. "SB-9821001"
    endLeafNo: string;           // e.g. "SB-9821025"
    leafCount: number;           // 25 or 50
    series: string;              // e.g. "SB-CD"
  };
  accountNo: string;             // Customer account number (1110002345678)
  customerName: string;
  customerPhone: string;
  customerNid: string;
  branchId: string;
  receivedFromCpcDate: string;   // Date received at branch from CPC
  location: PhysicalStorageLocation;
  status: InventoryItemStatus;
  consignmentAwb?: string;       // Courier AWB tracking number (e.g. "SA-PARCEL-88192")
  deliveredAt?: string;
  deliveredByOfficerName?: string;
  handoverNotes?: string;
  recipientVerificationMethod?: 'SELF_NID' | 'SELF_BIOMETRIC' | 'NOMINEE_AUTH_LETTER';
}

export interface Branch {
  id: string;
  name: string;
  district: string;
  code: string;
  phone: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  nid: string;
  dob: string;
  address: string;
  branchId: string;
  imageDataUrl?: string;
}

export interface Account {
  id: string;
  customerId: string;
  accountNo: string;
  accountType: 'SAVINGS' | 'CURRENT' | 'SALARY' | 'SND';
  balance: number;
  currency: 'BDT' | 'USD';
  status: 'ACTIVE' | 'DORMANT' | 'FROZEN';
}

export interface CardSecurityControls {
  eCommerceEnabled: boolean;
  internationalEnabled: boolean;
  contactlessEnabled: boolean;
  atmDailyLimit: number;
  posDailyLimit: number;
  ecommerceDailyLimit: number;
}

export interface Card {
  id: string;
  cardNoMasked: string; // e.g. "4532 **** **** 8821"
  cardholderName: string;
  type: CardType;
  product: CardProduct;
  category: CardCategory;
  status: CardStatus;
  issueDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  accountId: string;
  customerId: string;
  branchId: string;
  creditLimit?: number; // for credit card
  availableBalance?: number;
  currency: 'BDT' | 'USD' | 'DUAL';
  controls: CardSecurityControls;
  replacementCardId?: string; // If replaced, link to new card
  previousCardId?: string;    // If this card is a replacement
  notes?: string;
  pinRetryCount?: number;      // e.g. 0 to 3
  isPinLocked?: boolean;       // locked after 3 consecutive wrong attempts at ATM
  greenPinToken?: string;      // 6-digit SMS OTP token for ATM PIN setup
  greenPinGeneratedAt?: string;
  hotlistCaseNo?: string;      // Incident reference e.g. "INC-2026-0912"
  policeGdNo?: string;         // Police General Diary number for stolen cards
  cbsPostingStatus?: 'SYNCHRONIZED' | 'PENDING_EOD' | 'EXCEPTION';
}

export type StatusChangeReasonCode = 
  | 'LOST'
  | 'STOLEN'
  | 'SUSPECTED_FRAUD'
  | 'CUSTOMER_REQUEST'
  | 'EXPIRED_REPLACEMENT'
  | 'PIN_EXHAUSTED'
  | 'ROUTINE_ACTIVATION'
  | 'ADMINISTRATIVE_BLOCK'
  | 'CUSTOMER_RELINQUISHED';

export interface CardStatusHistory {
  id: string;
  cardId: string;
  oldStatus: CardStatus;
  newStatus: CardStatus;
  reasonCode: StatusChangeReasonCode;
  reasonDescription: string;
  changedByUserId: string;
  changedByUserName: string;
  changedByUserRole: UserRole;
  changedAt: string; // ISO String
}

export type RequestType = 
  | 'CARD_REPLACEMENT'
  | 'PIN_RESET'
  | 'LIMIT_CHANGE'
  | 'UNBLOCK_REQUEST'
  | 'CARD_CLOSURE';

export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface CardRequest {
  id: string;
  cardId: string;
  customerId: string;
  type: RequestType;
  status: RequestStatus;
  requestedByUserId: string;
  requestedByUserName: string;
  requestedByUserRole: UserRole;
  requestedAt: string;
  details: {
    reason: string;
    newLimit?: number;
    newProduct?: CardProduct;
    deliveryBranchId?: string;
  };
  approvedByUserId?: string;
  approvedByUserName?: string;
  approvedByUserRole?: UserRole;
  approvedAt?: string;
  checkerRemarks?: string;
}

export interface CardTransaction {
  id: string;
  cardId: string;
  timestamp: string;
  merchantName: string;
  terminalType: 'POS' | 'ATM' | 'E_COMMERCE';
  amount: number;
  currency: 'BDT' | 'USD';
  status: 'SETTLED' | 'PENDING' | 'DECLINED';
  category: string;
  location: string;
}

export interface StateTransitionRule {
  from: CardStatus;
  allowedTo: CardStatus[];
  requiresReason: boolean;
}

export const STATE_TRANSITIONS: Record<CardStatus, CardStatus[]> = {
  PENDING: ['ACTIVATED', 'CANCELLED'],
  ACTIVATED: ['BLOCKED', 'EXPIRED'],
  BLOCKED: ['ACTIVATED', 'CANCELLED'],
  EXPIRED: ['REPLACED'],
  CANCELLED: [], // terminal state
  REPLACED: [],  // terminal state
};

export type DisputeType = 
  | 'ATM_CASH_NOT_DISPENSED'
  | 'POS_DOUBLE_SWIPE'
  | 'UNAUTHORIZED_ONLINE_TXN'
  | 'NPSB_SWITCH_TIMEOUT'
  | 'INCORRECT_BILLING_AMOUNT';

export type DisputeStatus = 
  | 'CLAIM_FILED'
  | 'UNDER_INVESTIGATION'
  | 'PROVISIONAL_CREDIT_ISSUED'
  | 'MERCHANT_REFUNDED'
  | 'REJECTED_BY_SWITCH';

export interface CardDispute {
  id: string;                     // e.g. "DSP-2026-8812"
  cardId: string;
  cardNoMasked: string;
  customerName: string;
  accountNo: string;
  customerPhone: string;
  disputeType: DisputeType;
  claimedAmount: number;
  currency: 'BDT' | 'USD';
  transactionDate: string;
  terminalId: string;            // e.g. "ATM-MOTIJHEEL-01" or "POS-MEGHNA-04"
  rrn: string;                   // Retrieval Reference Number e.g. "489201984411"
  status: DisputeStatus;
  claimantRemarks: string;
  investigationNotes?: string;
  filedAt: string;
  resolvedAt?: string;
  handledByOfficerName: string;
  provisionalCreditAmount?: number;
}

export interface BatchConsignment {
  id: string;                    // e.g. "CON-2026-11-042"
  manifestNo: string;            // e.g. "CPC-MNF-8890"
  dispatchDate: string;
  receivedDate?: string;
  originHub: string;             // "CPC Tejgaon (Central Personalization Centre)"
  destinationBranchId: string;
  courierAwb: string;
  totalCardsCount: number;
  totalChequesCount: number;
  receivedByOfficerId?: string;
  receivedByOfficerName?: string;
  status: 'IN_TRANSIT' | 'RECEIVED_VERIFIED' | 'DISCREPANCY_FLAGGED';
  notes?: string;
}
