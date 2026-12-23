import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import type { CreateTargetDto, UpdateTargetDto } from '@security-check/shared';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { createTargetSchema, updateTargetSchema } from './targets.schemas';
import { TargetsService } from './targets.service';

@Controller('targets')
export class TargetsController {
  constructor(private readonly targetsService: TargetsService) {}

  @Get()
  list() {
    return this.targetsService.list();
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.targetsService.getById(id);
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(createTargetSchema)) body: CreateTargetDto,
  ) {
    return this.targetsService.create(body);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateTargetSchema)) body: UpdateTargetDto,
  ) {
    return this.targetsService.update(id, body);
  }

  @Delete(':id/permanent')
  @HttpCode(204)
  async hardDelete(@Param('id') id: string) {
    await this.targetsService.hardDelete(id);
  }

  @Delete(':id')
  @HttpCode(204)
  async softDelete(@Param('id') id: string) {
    await this.targetsService.softDelete(id);
  }
}
