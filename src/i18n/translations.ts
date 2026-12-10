export const translations = {
  en: {
    // Brand & App
    bankName: 'Southeast Bank PLC',
    bankTagline: 'A Bank with Vision',
    systemTitle: 'Card Service Management System',
    cardOps: 'Card Operations Center',
    
    // Nav
    dashboard: 'Dashboard',
    cardManagement: 'Card Management',
    vaultInventory: 'Box Inventory',
    disputesDesk: 'Transaction Disputes',
    makerChecker: 'Requests & Approvals',
    auditTrail: 'Activity History',
    customerPortal: 'Customer Portal',
    issueNewCard: 'Issue New Card',
    
    // User Roles
    admin: 'Administrator',
    officerMaker: 'Card Officer (Maker)',
    officerChecker: 'Authorizing Officer (Checker)',
    customerRole: 'Retail Customer',
    switchRole: 'Switch Role',
    
    // Stats & KPI
    totalCards: 'Total Cards',
    activeCards: 'Active Cards',
    blockedCards: 'Blocked Cards',
    pendingApproval: 'Pending Approvals',
    expiringSoon: 'Expiring in 30 Days',
    recentActivity: 'Recent Lifecycle Events',
    
    // Statuses
    PENDING: 'Pending',
    ACTIVATED: 'Activated',
    BLOCKED: 'Blocked',
    EXPIRED: 'Expired',
    CANCELLED: 'Cancelled',
    REPLACED: 'Replaced',
    
    // Card Types & Categories
    VISA: 'Visa',
    MASTERCARD: 'Mastercard',
    NEXUS: 'Nexus',
    DEBIT: 'Debit Card',
    CREDIT: 'Credit Card',
    PREPAID: 'Prepaid Card',
    CLASSIC: 'Classic',
    GOLD: 'Gold',
    PLATINUM: 'Platinum',
    TITANIUM: 'Titanium',
    WORLD: 'World',
    
    // Table / Card Details
    cardNumber: 'Card Number',
    cardholder: 'Cardholder Name',
    accountNo: 'Account Number',
    cardType: 'Card Type',
    productTier: 'Product Tier',
    status: 'Status',
    issueDate: 'Issue Date',
    expiryDate: 'Expiry Date',
    branch: 'Branch',
    balanceLimit: 'Balance / Limit',
    actions: 'Actions',
    viewDetails: 'View Details',
    changeStatus: 'Change Status',
    
    // Filters & Search
    searchPlaceholder: 'Search by name, last 4 digits, account, phone or NID...',
    filterByStatus: 'Filter by Status',
    filterByType: 'Filter by Card Network',
    filterByProduct: 'Filter by Tier',
    filterByBranch: 'Filter by Branch',
    allStatuses: 'All Statuses',
    allTypes: 'All Networks',
    allProducts: 'All Tiers',
    allBranches: 'All Branches',
    quickExpiring30: 'Expiring within 30 Days',
    clearFilters: 'Clear Filters',
    exportCSV: 'Export CSV',
    printReport: 'Print Report',
    showingResults: 'Showing',
    of: 'of',
    records: 'records',
    
    // State machine modal
    statusTransitionTitle: 'Card Status Lifecycle Transition',
    currentStatus: 'Current Status',
    selectNewStatus: 'Target Status',
    allowedTransitions: 'Allowed transitions strictly enforced by bank security policy.',
    reasonRequired: 'Reason Code (Mandatory)',
    reasonDescription: 'Officer Remarks / Justification',
    confirmStatusChange: 'Apply Status Transition',
    cancel: 'Cancel',
    noTransitionsAvailable: 'No transitions allowed from this terminal state.',
    
    // Tabs
    tabOverview: 'Overview',
    tabTransactions: 'Transactions',
    tabLimits: 'Limits & Security',
    tabAuditLog: 'Activity & Audit Log',
    
    // Limits
    atmDailyLimit: 'ATM Daily Limit',
    posDailyLimit: 'POS Daily Limit',
    ecommerceDailyLimit: 'E-Commerce Limit',
    ecommerceToggle: 'E-Commerce (Online Purchases)',
    internationalToggle: 'International / Dual-Currency Roaming',
    contactlessToggle: 'Contactless (NFC / Tap-to-Pay)',
    saveLimits: 'Save Security Controls',
    
    // Maker-Checker
    makerCheckerTitle: 'Dual-Control Maker-Checker Authorizations',
    makerCheckerDesc: 'All sensitive card requests initiated by a Maker officer require independent verification and approval by a designated Checker officer before taking effect.',
    requestType: 'Request Type',
    requestedBy: 'Initiated By',
    requestDate: 'Date & Time',
    makerRemarks: 'Maker Remarks',
    checkerAction: 'Checker Action',
    approve: 'Approve Request',
    reject: 'Reject Request',
    selfApprovalWarning: 'Maker cannot approve their own submission! Log in as Checker to authorize.',
    noPendingRequests: 'No pending requests in the authorization queue.',
    newServiceRequest: 'New Service Request',
    
    // Security & Compliance
    pciNotice: 'PCI-DSS Level 1 Compliant: Primary Account Numbers (PAN) are masked. CVV codes are never stored.',
    simulationNotice: 'Southeast Bank card operations training environment.',
    resetSeed: 'Reset Factory Data',
  }
};
