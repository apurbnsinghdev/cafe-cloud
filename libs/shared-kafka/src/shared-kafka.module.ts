import { Module } from '@nestjs/common';
import { SharedKafkaService } from './shared-kafka.service';

@Module({
  providers: [SharedKafkaService],
  exports: [SharedKafkaService],
})
export class SharedKafkaModule {}
