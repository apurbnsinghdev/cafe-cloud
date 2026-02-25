import { Test, TestingModule } from '@nestjs/testing';
import { SharedKafkaService } from './shared-kafka.service';

describe('SharedKafkaService', () => {
  let service: SharedKafkaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SharedKafkaService],
    }).compile();

    service = module.get<SharedKafkaService>(SharedKafkaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
