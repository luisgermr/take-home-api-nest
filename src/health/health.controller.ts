import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';

@ApiTags('health')
@Controller({ path: 'health', version: VERSION_NEUTRAL })
export class HealthController {
  constructor(private readonly db: DataSource) {}

  @Get()
  async check(): Promise<{ status: string; db: string }> {
    await this.db.query('SELECT 1');
    return { status: 'ok', db: 'up' };
  }
}
