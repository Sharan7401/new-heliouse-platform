export type Role = 'super_admin' | 'seller' | 'driver' | 'customer' | 'admin_staff';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'seller';
  portalLabel: string;
  shopId?: string;
  shopName?: string;
  avatarInitial: string;
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Customer' | 'Shop Manager' | 'Driver' | 'Admin Staff';
  shopOrArea: string;
  status: 'Active' | 'Inactive' | 'Blocked';
  joined: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email: string;
  vehicle: 'Refrigerated Van' | 'Chilled Bike' | 'Cold Box Car';
  plate: string;
  area: string;
  status: 'Active' | 'On Delivery' | 'Offline' | 'Inactive' | 'Blocked';
  rating: number;
  deliveries: number;
  documents: 'Verified' | 'Pending' | 'Expired';
}

export interface Shop {
  id: string;
  code: string;
  name: string;
  owner: string;
  phone: string;
  email: string;
  area: string;
  type: 'Flagship Butcher' | 'Cold-Chain Hub' | 'Partner Shop';
  status: 'Active' | 'Pending Approval' | 'Inactive' | 'Blocked';
  verification: 'Verified' | 'Pending' | 'Rejected';
  joined: string;
  rating: number;
  ordersCount: number;
  revenue: number;
  online: boolean;
}

export interface ProductItem {
  id: string;
  name: string;
  sku: string;
  category: 'Poultry' | 'Beef' | 'Mutton';
  subCategory: string;
  unit: string;
  price: number;
  cost: number;
  stock: number;
  openingStock: number;
  stockIn: number;
  sold: number;
  wastage: number;
  reorderLevel: number;
  supplier: string;
  expiryDays: number;
  status: 'Active' | 'Low Stock' | 'Out of Stock' | 'Inactive';
}

export type OrderStatus =
  | 'New'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface OrderTimelineStep {
  status: string;
  time: string;
  note: string;
  completed: boolean;
}

export interface Order {
  id: string;
  customer: string;
  phone: string;
  shop: string;
  itemsCount: number;
  itemsSummary: string;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  amount: number;
  payment: 'Paid' | 'COD' | 'Card';
  slot: 'Morning' | 'Afternoon' | 'Evening';
  deliveryType: 'Home Delivery' | 'Pickup';
  address: string;
  driver: string;
  status: OrderStatus;
  time: string;
  notes: string;
  timeline: OrderTimelineStep[];
}

export interface Category {
  id: string;
  name: string;
  visible: boolean;
  subcategories: string[];
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  placement: 'Home Hero' | 'Category Strip' | 'Checkout Promo' | 'App Splash';
  type: 'Seasonal' | 'Flash Sale' | 'Category' | 'Announcement';
  schedule: string;
  status: 'Active' | 'Scheduled' | 'Inactive';
  ctaText: string;
  clicks: number;
}

export interface Coupon {
  id: string;
  code: string;
  name: string;
  type: 'Percentage' | 'Fixed Amount' | 'Free Delivery';
  discount: string;
  minOrder: number;
  usage: number;
  limit: number;
  validUntil: string;
  status: 'Active' | 'Scheduled' | 'Expired';
}

export interface Quotation {
  id: string;
  customerOrShop: string;
  created: string;
  expiry: string;
  items: number;
  amount: number;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Expired';
}

export interface Invoice {
  id: string;
  customer: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  paid: number;
  balance: number;
  status: 'Draft' | 'Sent' | 'Paid' | 'Partially Paid' | 'Overdue' | 'Cancelled';
}

export interface Purchase {
  id: string;
  supplier: string;
  date: string;
  items: number;
  amount: number;
  payment: 'Paid' | 'Pending' | 'Partial';
  receiving: 'Received' | 'In Transit' | 'Pending';
}

export interface Expense {
  id: string;
  category: 'Cold Chain' | 'Logistics' | 'Utilities' | 'Packaging' | 'Staffing';
  description: string;
  date: string;
  amount: number;
  method: 'Bank Transfer' | 'Corporate Card' | 'Cash';
  status: 'Approved' | 'Pending' | 'Paid';
}

export interface BankAccount {
  id: string;
  name: string;
  accountNumber: string;
  balance: number;
  incoming7d: number;
  outgoing7d: number;
}

export interface BankTransaction {
  id: string;
  date: string;
  reference: string;
  account: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
}

export interface ActivityLog {
  id: string;
  user: string;
  action: string;
  module: string;
  description: string;
  ipAddress: string;
  date: string;
  time: string;
  critical?: boolean;
}

export interface SellerTransaction {
  id: string;
  date: string;
  orderId: string;
  customer: string;
  gross: number;
  commission: number;
  net: number;
  status: 'Settled' | 'Pending' | 'Refunded';
}

export interface Payout {
  id: string;
  period: string;
  gross: number;
  commission: number;
  adjustments: number;
  netPayout: number;
  status: 'Paid' | 'Pending' | 'Processing';
  paymentDate: string;
}

export interface ComplianceDocument {
  id: string;
  title: string;
  subtitle: string;
  status: 'Verified' | 'Pending' | 'Expired';
  expiryDate: string;
  fileName: string;
}

export interface OperatingHour {
  day: string;
  open: string;
  close: string;
  enabled: boolean;
  note?: string;
}

export interface DeliveryArea {
  id: string;
  name: string;
  enabled: boolean;
  minOrder: number;
  deliveryFee: number;
  prepTime: number;
}

export interface DatabaseState {
  users: ManagedUser[];
  drivers: Driver[];
  shops: Shop[];
  items: ProductItem[];
  orders: Order[];
  categories: Category[];
  banners: Banner[];
  coupons: Coupon[];
  quotations: Quotation[];
  invoices: Invoice[];
  purchases: Purchase[];
  expenses: Expense[];
  bankAccounts: BankAccount[];
  bankTransactions: BankTransaction[];
  activityLogs: ActivityLog[];
  sellerTransactions: SellerTransaction[];
  payouts: Payout[];
  documents: ComplianceDocument[];
  operatingHours: OperatingHour[];
  deliveryAreas: DeliveryArea[];
  accountSettings: {
    companyName: string;
    legalName: string;
    crNumber: string;
    vatNumber: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
  };
  sellerSettings: {
    shopOnline: boolean;
    orderAlerts: boolean;
    lowStockAlerts: boolean;
    payoutAlerts: boolean;
    autoAcceptOrders: boolean;
    requireDriverPin: boolean;
    defaultPrepTime: number;
    language: 'EN' | 'AR';
    twoFactorEnabled: boolean;
  };
}
