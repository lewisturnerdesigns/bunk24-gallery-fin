import { Module } from '@nestjs/common';
import { PrintifyController } from './printify.controller';
import { PrintifyService } from './printify.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [PrintifyController],
  providers: [PrintifyService],
})
export class PrintifyModule {}
