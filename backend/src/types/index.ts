export type PaymentMethod =
  | 'bkash'
  | 'nagad'
  | 'rocket'
  | 'card'
  | 'internet_banking'
  | 'cod';

export interface Medicine {
  id: string;
  generic: string;
  brand: string;
  strength: string;
  form: string;
  category: string;
  company: string;
  pricePerUnit: number;
  stripSize: number;
  rxRequired: boolean;
  stockStrips: number;
  imageUrl?: string;
  emergency?: boolean;
}

export interface CartItem {
  medicineId: string;
  quantityStrips: number;
}

export interface Order {
  orderId: string;
  sessionId: string;
  items: Array<CartItem & { brand: string; stripPrice: number; lineTotal: number }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
  customer: {
    name: string;
    phone: string;
    address: string;
    prescriptionRef?: string;
  };
  payment: {
    method: PaymentMethod;
    status: 'PENDING' | 'PAID' | 'FAILED';
    transactionId: string;
    gatewayRef?: string;
  };
  createdAt: string;
}
