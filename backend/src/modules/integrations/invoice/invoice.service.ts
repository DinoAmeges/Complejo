import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface InvoiceData {
  id: string;
  number: string;
  client: {
    name: string;
    email: string;
    taxId?: string;
    address?: string;
  };
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  subtotal: number;
  tax: number;
  taxRate: number;
  total: number;
  currency: string;
  status: 'draft' | 'issued' | 'paid' | 'overdue' | 'cancelled';
  issuedAt: Date;
  dueAt: Date;
  paidAt?: Date;
  notes?: string;
}

export interface GenerateInvoiceDto {
  clientId: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
  }>;
  taxRate?: number;
  notes?: string;
  dueDays?: number;
}

@Injectable()
export class InvoiceService {
  private readonly logger = new Logger(InvoiceService.name);
  private invoiceCounter = 0;

  constructor(private configService: ConfigService) {
    this.invoiceCounter = parseInt(this.configService.get('INVOICE_COUNTER', '0'), 10);
  }

  async generateInvoice(data: GenerateInvoiceDto): Promise<InvoiceData> {
    this.invoiceCounter++;
    const invoiceNumber = `FAC-${new Date().getFullYear()}-${String(this.invoiceCounter).padStart(3, '0')}`;

    const subtotal = data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const taxRate = data.taxRate || 21; // IVA Argentina
    const tax = subtotal * (taxRate / 100);
    const total = subtotal + tax;

    const now = new Date();
    const dueAt = new Date(now);
    dueAt.setDate(dueAt.getDate() + (data.dueDays || 30));

    const invoice: InvoiceData = {
      id: `INV-${Date.now()}`,
      number: invoiceNumber,
      client: { name: '', email: '', taxId: '', address: '' },
      items: data.items.map((item) => ({
        ...item,
        total: item.quantity * item.unitPrice,
      })),
      subtotal,
      tax,
      taxRate,
      total,
      currency: 'USD',
      status: 'issued',
      issuedAt: now,
      dueAt,
      notes: data.notes,
    };

    this.logger.log(`Generated invoice ${invoiceNumber}: $${total}`);

    return invoice;
  }

  async getInvoice(invoiceId: string): Promise<InvoiceData | null> {
    this.logger.log(`Fetching invoice: ${invoiceId}`);
    return null; // Fetch from database in production
  }

  async listInvoices(filters?: { status?: string; clientId?: string; from?: Date; to?: Date }) {
    this.logger.log('Listing invoices with filters:', filters);
    return { invoices: [], total: 0 };
  }

  async updateInvoiceStatus(invoiceId: string, status: InvoiceData['status']) {
    this.logger.log(`Updating invoice ${invoiceId} status to ${status}`);
    return { success: true };
  }

  async sendInvoice(invoiceId: string, method: 'email' | 'whatsapp') {
    this.logger.log(`Sending invoice ${invoiceId} via ${method}`);
    return { success: true, sentAt: new Date() };
  }

  async downloadPdf(invoiceId: string) {
    this.logger.log(`Generating PDF for invoice: ${invoiceId}`);
    return {
      success: true,
      url: `https://storage.complejoalfa.com/invoices/${invoiceId}.pdf`,
      filename: `${invoiceId}.pdf`,
    };
  }

  async voidInvoice(invoiceId: string, reason: string) {
    this.logger.log(`Voiding invoice ${invoiceId}: ${reason}`);
    return { success: true, status: 'cancelled' };
  }

  async getInvoiceStats(period?: { from: Date; to: Date }) {
    return {
      totalIssued: 342,
      totalPaid: 310,
      totalPending: 25,
      totalOverdue: 7,
      totalRevenue: 45230,
      averageInvoice: 132.25,
    };
  }

  async exportInvoices(format: 'csv' | 'pdf' | 'excel', filters?: any) {
    this.logger.log(`Exporting invoices as ${format}`);
    return {
      success: true,
      url: `https://storage.complejoalfa.com/exports/invoices.${format}`,
      filename: `invoices.${format}`,
    };
  }
}
