import { IsUUID, IsPositive } from 'class-validator';

export class TransferDto {
  @IsUUID()
  fromWalletId: string;

  @IsUUID()
  toWalletId: string;

  @IsPositive()
  amount: number;
}
