import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WalletModule } from './wallet/wallet.module';
import { Wallet } from './wallet/wallet.entity';
import { Transaction } from './transaction/transaction.entity';
import { TransactionModule } from './transaction/transaction.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'wallet.db',
      entities: [Wallet, Transaction],
      synchronize: true,
    }),
    WalletModule,
    TransactionModule,
  ],
})
export class AppModule {}
