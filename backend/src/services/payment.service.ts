import crypto from 'crypto';
import { PaymentMethod } from '../types';

export interface PaymentInitRequest {
  orderId: string;
  amount: number;
  method: PaymentMethod;
  customerPhone: string;
  walletNumber?: string;
  bankName?: string;
  cardLast4?: string;
}

export interface PaymentInitResponse {
  transactionId: string;
  status: 'PENDING' | 'PAID';
  gatewayUrl?: string;
  instructions: string;
}

export class PaymentService {
  static initiate(req: PaymentInitRequest): PaymentInitResponse {
    const trxId = `MC-${req.method.toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    if (req.method === 'cod') {
      return {
        transactionId: trxId,
        status: 'PENDING',
        instructions: 'Pay cash to the delivery rider upon receiving your medicines.'
      };
    }

    if (req.method === 'bkash' || req.method === 'nagad' || req.method === 'rocket') {
      return {
        transactionId: trxId,
        status: 'PAID',
        gatewayUrl: `https://sandbox.gateway.medicarebd.local/mfs/${req.method}?trx=${trxId}`,
        instructions: `${req.method.toUpperCase()} payment of ৳${req.amount.toFixed(0)} confirmed from ${req.walletNumber || req.customerPhone}.`
      };
    }

    if (req.method === 'internet_banking') {
      return {
        transactionId: trxId,
        status: 'PAID',
        gatewayUrl: `https://sandbox.sslcommerz.com/ibanking/${encodeURIComponent(req.bankName || 'Bank')}?trx=${trxId}`,
        instructions: `Internet Banking (${req.bankName || 'BD Bank'}) authorization completed.`
      };
    }

    return {
      transactionId: trxId,
      status: 'PAID',
      gatewayUrl: `https://sandbox.sslcommerz.com/card?trx=${trxId}`,
      instructions: `Card ending in ${req.cardLast4 || '4242'} charged ৳${req.amount.toFixed(0)} via 3DSecure.`
    };
  }
}
