import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { TransferDto } from './dto/transfer.dto';

@Controller('wallets')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Post()
  create() {
    return this.walletService.createWallet();
  }

  @Post(':id/fund')
  fund(@Param('id') id: string, @Body() dto: FundWalletDto) {
    return this.walletService.fundWallet(id, dto.amount);
  }

  @Post('transfer')
  transfer(@Body() dto: TransferDto) {
    return this.walletService.transfer(dto.fromWalletId, dto.toWalletId, dto.amount);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.walletService.getWallet(id);
  }
}
