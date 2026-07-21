import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StreamingService } from './entities/streaming-service.entity';
import { StreamingAccount } from './entities/streaming-account.entity';
import { StreamingSubscription } from './entities/streaming-subscription.entity';
import { StreamingController } from './streaming.controller';

@Module({
  imports: [TypeOrmModule.forFeature([StreamingService, StreamingAccount, StreamingSubscription])],
  controllers: [StreamingController],
  providers: [],
  exports: [TypeOrmModule],
})
export class StreamingModule {}
