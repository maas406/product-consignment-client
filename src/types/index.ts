export type Role = 'CONSIGNOR' | 'CONSIGNEE';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export type ProductStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'DISCONTINUED';

export type ConsignmentStatus =
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'DISPATCHED'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentStatus = 'PAID' | 'PENDING' | 'FAILED';

export type PaymentMethod = 'CASH';

export type PaymentType = 'SETTLEMENT' | 'ADVANCE';

export type PaymentCategory = 'SETTLEMENT' | 'ADVANCE';

export type StockMovementType = 'CONSIGNMENT_OUT' | 'SALE' | 'RETURN' | 'RESTOCK' | 'ADJUSTMENT';

export type ReturnStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';

export interface Profile {
  id: string;
  userId: string;
  gender?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  profileImage?: string | null;
  bankName?: string | null;
  accountNumber?: string | null;
  accountName?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role: Role;
  status: UserStatus;
  isVerified: boolean;
  createdAt?: string;
  updatedAt?: string;
  profile?: Profile | null;
}

export interface Category {
  id: string;
  name: string;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  _count?: {
    products: number;
  };
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  isPrimary: boolean;
  createdAt?: string;
}

export interface Product {
  id: string;
  consignorId: string;
  name: string;
  description?: string | null;
  sku?: string | null;
  barcode?: string | null;
  quantity: number;
  unitPrice: number;
  consignorRate?: number | null;
  consigneeRate?: number | null;
  status: ProductStatus;
  createdAt?: string;
  updatedAt?: string;
  consignor?: User;
  categories?: Category[];
  category?: Category;
  images?: ProductImage[];
}

export interface ConsignmentItem {
  id: string;
  consignmentId: string;
  productId: string;
  quantity: number;
  quantitySold: number;
  quantityReturned: number;
  unitPrice: number;
  createdAt?: string;
  updatedAt?: string;
  product?: Product;
}

export interface Consignment {
  id: string;
  code: string;
  consignorId: string;
  consigneeId: string;
  status: ConsignmentStatus;
  notes?: string | null;
  totalQuantity: number;
  totalAmount: number;
  createdAt?: string;
  updatedAt?: string;
  consignor?: User;
  consignee?: User;
  items?: ConsignmentItem[];
}

export interface SaleItem {
  id: string;
  saleId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  consignorShare: number;
  consigneeShare: number;
  adminShare: number;
  product?: Product;
}

export interface Sale {
  id: string;
  receiptNumber: string;
  consigneeId: string;
  totalAmount: number;
  consignorEarnings: number;
  consigneeEarnings: number;
  adminEarnings: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  customerName?: string | null;
  customerPhone?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
  consignee?: User;
  items?: SaleItem[];
}

export interface Payment {
  id: string;
  reference: string;
  payerId?: string;
  receiverId?: string;
  userId?: string;
  amount: number;
  category?: PaymentCategory;
  type?: PaymentCategory;
  method: PaymentMethod;
  status: PaymentStatus;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
  payer?: User;
  receiver?: User;
  user?: User;
}

export interface PaymentSummary {
  totalSalesValue: number;
  totalCashPaid: number;
  outstandingBalance: number;
  advanceAmount: number;
  paymentStatus: 'PAID' | 'PARTIALLY_PAID' | 'UNPAID' | 'ADVANCE_CREDIT' | 'SETTLED';
}

export interface Commission {
  id: string;
  saleId: string;
  consignorId: string;
  consigneeId: string;
  saleAmount: number;
  consignorShare: number;
  consigneeShare: number;
  adminShare: number;
  isSettled: boolean;
  createdAt?: string;
  updatedAt?: string;
  sale?: Sale;
  consignor?: User;
  consignee?: User;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: StockMovementType;
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  reference?: string | null;
  notes?: string | null;
  createdAt?: string;
  product?: Product;
}

export interface Return {
  id: string;
  returnNumber: string;
  consignmentId?: string | null;
  productId: string;
  quantity: number;
  reason: string;
  status: ReturnStatus;
  requestedBy: string;
  processedBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
  product?: Product;
  consignment?: Consignment;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId?: string | null;
  action: string;
  entity?: string | null;
  entityId?: string | null;
  details?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: string;
  user?: User | null;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}
