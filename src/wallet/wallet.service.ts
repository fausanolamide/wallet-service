import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Wallet } from './wallet.entity';
import { Transaction, TransactionType } from '../transaction/transaction.entity';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet) private walletRepo: Repository<Wallet>,
    @InjectRepository(Transaction) private txRepo: Repository<Transaction>,
    private dataSource: DataSource,
  ) {}

  async createWallet() {
    const wallet = this.walletRepo.create({ balance: 0, currency: 'USD' });
    return this.walletRepo.save(wallet);
  }

  async fundWallet(walletId: string, amount: number) {
    const wallet = await this.walletRepo.findOne({ where: { id: walletId } });
    if (!wallet) throw new NotFoundException('Wallet not found');

    wallet.balance += amount;
    await this.walletRepo.save(wallet);

    await this.txRepo.save({
      wallet,
      amount,
      type: TransactionType.FUND,
    });

    return wallet;
  }

  async transfer(fromId: string, toId: string, amount: number) {
    if (fromId === toId) throw new BadRequestException('Cannot transfer to same wallet');

    return this.dataSource.transaction(async (manager) => {
      const from = await manager.findOne(Wallet, { where: { id: fromId } });
      const to = await manager.findOne(Wallet, { where: { id: toId } });

      if (!from || !to) throw new NotFoundException('Wallet not found');
      if (from.balance < amount) throw new BadRequestException('Insufficient balance');

      from.balance -= amount;
      to.balance += amount;

      await manager.save([from, to]);

      await manager.save(Transaction, [
        { wallet: from, amount, type: TransactionType.TRANSFER_OUT },
        { wallet: to, amount, type: TransactionType.TRANSFER_IN },
      ]);

      return { from, to };
    });
  }

  async getWallet(walletId: string) {
    const wallet = await this.walletRepo.findOne({
      where: { id: walletId },
      relations: ['transactions'],
    });

    if (!wallet) throw new NotFoundException('Wallet not found');
    return wallet;
  }
}
