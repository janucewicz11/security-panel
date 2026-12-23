import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import type { CreateScanDto } from '@security-check/shared';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import {
  CreateScanRequestDto,
  ErrorResponseDto,
  ScanResponseDto,
} from '../openapi/openapi.dto';
import { createScanSchema } from './scans.schemas';
import { ScansService } from './scans.service';

@ApiTags('scans')
@Controller()
export class ScansController {
  constructor(private readonly scansService: ScansService) {}

  @Get('scans')
  @ApiOperation({ summary: 'Lista wszystkich skanów' })
  @ApiOkResponse({ type: ScanResponseDto, isArray: true })
  list() {
    return this.scansService.list();
  }

  @Get('scans/:id')
  @ApiOperation({ summary: 'Status i wynik jednego skanu' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: ScanResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  getById(@Param('id') id: string) {
    return this.scansService.getById(id);
  }

  @Post('scans')
  @ApiOperation({
    summary: 'Zleca skan aktywnego celu',
    description:
      'Skan startuje jako queued. Atrapa w tle przechodzi przez running do completed z pustym wynikiem.',
  })
  @ApiBody({ type: CreateScanRequestDto })
  @ApiCreatedResponse({ type: ScanResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  create(@Body(new ZodValidationPipe(createScanSchema)) body: CreateScanDto) {
    return this.scansService.create(body);
  }

  @Get('targets/:targetId/scans')
  @ApiOperation({ summary: 'Historia skanów jednego celu' })
  @ApiParam({ name: 'targetId', format: 'uuid' })
  @ApiOkResponse({ type: ScanResponseDto, isArray: true })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  listByTarget(@Param('targetId') targetId: string) {
    return this.scansService.listByTarget(targetId);
  }
}
