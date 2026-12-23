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
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import type { CreateTargetDto, UpdateTargetDto } from '@security-check/shared';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import {
  CreateTargetRequestDto,
  ErrorResponseDto,
  TargetResponseDto,
  UpdateTargetRequestDto,
} from '../openapi/openapi.dto';
import { createTargetSchema, updateTargetSchema } from './targets.schemas';
import { TargetsService } from './targets.service';

@ApiTags('targets')
@Controller('targets')
export class TargetsController {
  constructor(private readonly targetsService: TargetsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista aktywnych celów' })
  @ApiOkResponse({ type: TargetResponseDto, isArray: true })
  list() {
    return this.targetsService.list();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Szczegóły aktywnego celu' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: TargetResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  getById(@Param('id') id: string) {
    return this.targetsService.getById(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Dodaje cel z samego adresu',
    description:
      'Nazwa powstaje z hosta. Jeśli ten adres należy do wcześniej usuniętego celu, cel wraca na listę.',
  })
  @ApiBody({ type: CreateTargetRequestDto })
  @ApiCreatedResponse({ type: TargetResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiConflictResponse({ type: ErrorResponseDto })
  create(
    @Body(new ZodValidationPipe(createTargetSchema)) body: CreateTargetDto,
  ) {
    return this.targetsService.create(body);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Zmienia nazwę, adres albo notatkę celu' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiBody({ type: UpdateTargetRequestDto })
  @ApiOkResponse({ type: TargetResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiConflictResponse({ type: ErrorResponseDto })
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateTargetSchema)) body: UpdateTargetDto,
  ) {
    return this.targetsService.update(id, body);
  }

  @Delete(':id/permanent')
  @HttpCode(204)
  @ApiOperation({ summary: 'Usuwa cel z bazy na stałe' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  async hardDelete(@Param('id') id: string) {
    await this.targetsService.hardDelete(id);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Ukrywa cel, bez kasowania historii' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  async softDelete(@Param('id') id: string) {
    await this.targetsService.softDelete(id);
  }
}
