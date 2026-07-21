import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { Account } from './entities/account.entity';
import { FinancialService } from './financial.service';
import { FinancialController } from './financial.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Transaction, Account])],
  controllers: [FinancialController],
  providers: [FinancialService],
  exports: [FinancialService, TypeOrmModule],
})
export class FinancialModule {}
