import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  TARGET_DESCRIPTION_MAX_LENGTH,
  TARGET_TITLE_MAX_LENGTH,
} from '@security-check/shared';

export class ErrorResponseDto {
  @ApiProperty({ example: 400 })
  statusCode!: number;

  @ApiProperty({ example: 'Cel jest wymagany' })
  message!: string | string[];

  @ApiProperty({ example: 'Bad Request' })
  error!: string;
}

export class HealthResponseDto {
  @ApiProperty({ enum: ['ok'], example: 'ok' })
  status!: 'ok';

  @ApiProperty({ example: 'api' })
  service!: string;

  @ApiProperty({ format: 'date-time' })
  timestamp!: string;

  @ApiProperty({ enum: ['up', 'down'], example: 'up' })
  database!: 'up' | 'down';
}

export class TargetResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ maxLength: TARGET_TITLE_MAX_LENGTH, example: 'shop.example' })
  name!: string;

  @ApiProperty({ example: 'https://shop.example' })
  baseUrl!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    maxLength: TARGET_DESCRIPTION_MAX_LENGTH,
    example: 'staging przed releasem',
  })
  notes!: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ format: 'date-time' })
  updatedAt!: string;
}

export class CreateTargetRequestDto {
  @ApiProperty({
    example: 'https://shop.example',
    description:
      'Adres lokalny albo publiczny DNS. Nazwa celu powstaje z hosta.',
  })
  baseUrl!: string;
}

export class UpdateTargetRequestDto {
  @ApiPropertyOptional({
    minLength: 1,
    maxLength: TARGET_TITLE_MAX_LENGTH,
    example: 'Sklep testowy',
  })
  name?: string;

  @ApiPropertyOptional({ example: 'https://shop.example' })
  baseUrl?: string;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    maxLength: TARGET_DESCRIPTION_MAX_LENGTH,
    example: 'staging przed releasem',
  })
  notes?: string | null;
}

export class ScanSummaryDto {
  @ApiProperty({ example: 0 })
  findingsCount!: number;

  @ApiProperty({ example: true })
  stub!: boolean;
}

export class ScanResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  targetId!: string;

  @ApiProperty({
    enum: ['queued', 'running', 'completed', 'failed'],
    example: 'queued',
  })
  status!: 'queued' | 'running' | 'completed' | 'failed';

  @ApiProperty({ type: ScanSummaryDto, nullable: true })
  summary!: ScanSummaryDto | null;

  @ApiProperty({ type: String, nullable: true, example: null })
  errorMessage!: string | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  startedAt!: string | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  finishedAt!: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;
}

export class CreateScanRequestDto {
  @ApiProperty({
    format: 'uuid',
    description: 'Identyfikator aktywnego celu.',
  })
  targetId!: string;
}
