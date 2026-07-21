import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from './entities/transaction.entity';
import { Account } from './entities/account.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { transaction_type } from '../../common/enums';

@Injectable()
export class FinancialService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(Account)
    private accountRepository: Repository<Account>,
  ) {}

  async createTransaction(dto: CreateTransactionDto): Promise<Transaction> {
    const transaction = this.transactionRepository.create({
      ...dto,
      transaction_date: new Date(),
    });
    const saved = await this.transactionRepository.save(transaction);

    if (dto.account_id) {
      await this.updateAccountBalance(dto.account_id, dto.type, dto.amount);
    }

    return saved;
  }

  async findAllTransactions(): Promise<Transaction[]> {
    return this.transactionRepository.find({
      relations: ['user'],
      order: { created_at: 'DESC' },
    });
  }

  async findOneTransaction(id: string): Promise<Transaction> {
    const transaction = await this.transactionRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!transaction) throw new NotFoundException('Transacción no encontrada');
    return transaction;
  }

  async findTransactionsByType(type: transaction_type): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: { type },
      relations: ['user'],
      order: { created_at: 'DESC' },
    });
  }

  async createAccount(dto: Partial<Account>): Promise<Account> {
    const account = this.accountRepository.create(dto);
    return this.accountRepository.save(account);
  }

  async findAllAccounts(): Promise<Account[]> {
    return this.accountRepository.find({
      relations: ['user'],
      order: { created_at: 'DESC' },
    });
  }

  async findOneAccount(id: string): Promise<Account> {
    const account = await this.accountRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!account) throw new NotFoundException('Cuenta no encontrada');
    return account;
  }

  async getFinancialSummary(): Promise<{
    totalIncome: number;
    totalExpenses: number;
    netBalance: number;
    transactionCount: number;
  }> {
    const transactions = await this.transactionRepository.find();
    const totalIncome = transactions
      .filter((t) => t.type === transaction_type.INCOME)
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalExpenses = transactions
      .filter((t) => t.type === transaction_type.EXPENSE)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      transactionCount: transactions.length,
    };
  }

  private async updateAccountBalance(
    accountId: string,
    type: transaction_type,
    amount: number,
  ): Promise<void> {
    const account = await this.findOneAccount(accountId);
    if (type === transaction_type.INCOME || type === transaction_type.REFUND) {
      account.balance = Number(account.balance) + Number(amount);
    } else {
      account.balance = Number(account.balance) - Number(amount);
    }
    await this.accountRepository.save(account);
  }
}
