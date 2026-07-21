import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from './entities/invoice.entity';
import { Payment } from './entities/payment.entity';
import { PaymentMethod } from './entities/payment-method.entity';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { invoice_status, payment_status } from '../../common/enums';

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(PaymentMethod)
    private paymentMethodRepository: Repository<PaymentMethod>,
  ) {}

  async createInvoice(dto: CreateInvoiceDto): Promise<Invoice> {
    const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const invoice = this.invoiceRepository.create({
      ...dto,
      invoice_number: invoiceNumber,
      issued_date: dto.status === invoice_status.ISSUED ? new Date() : undefined,
    });
    return this.invoiceRepository.save(invoice);
  }

  async findAllInvoices(): Promise<Invoice[]> {
    return this.invoiceRepository.find({
      relations: ['user', 'payments'],
      order: { created_at: 'DESC' },
    });
  }

  async findOneInvoice(id: string): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id },
      relations: ['user', 'payments'],
    });
    if (!invoice) throw new NotFoundException('Factura no encontrada');
    return invoice;
  }

  async updateInvoiceStatus(id: string, status: invoice_status): Promise<Invoice> {
    const invoice = await this.findOneInvoice(id);
    invoice.status = status;
    if (status === invoice_status.ISSUED) invoice.issued_date = new Date();
    if (status === invoice_status.PAID) invoice.paid_date = new Date();
    return this.invoiceRepository.save(invoice);
  }

  async createPayment(dto: CreatePaymentDto): Promise<Payment> {
    const payment = this.paymentRepository.create({
      ...dto,
      payment_date: new Date(),
    });
    const saved = await this.paymentRepository.save(payment);

    if (dto.status === payment_status.COMPLETED) {
      await this.recalculateInvoiceTotal(dto.invoice_id);
    }

    return saved;
  }

  async findPaymentsByInvoice(invoiceId: string): Promise<Payment[]> {
    return this.paymentRepository.find({
      where: { invoice_id: invoiceId },
      order: { created_at: 'DESC' },
    });
  }

  async createPaymentMethod(userId: string, dto: Partial<PaymentMethod>): Promise<PaymentMethod> {
    const method = this.paymentMethodRepository.create({ ...dto, user_id: userId });
    return this.paymentMethodRepository.save(method);
  }

  async findPaymentMethods(userId: string): Promise<PaymentMethod[]> {
    return this.paymentMethodRepository.find({
      where: { user_id: userId, is_active: true },
    });
  }

  private async recalculateInvoiceTotal(invoiceId: string): Promise<void> {
    const payments = await this.paymentRepository.find({
      where: { invoice_id: invoiceId, status: payment_status.COMPLETED },
    });
    const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const invoice = await this.findOneInvoice(invoiceId);
    if (totalPaid >= Number(invoice.total)) {
      invoice.status = invoice_status.PAID;
      invoice.paid_date = new Date();
      await this.invoiceRepository.save(invoice);
    }
  }
}
