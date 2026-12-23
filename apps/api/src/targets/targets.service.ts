import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  TARGET_TITLE_MAX_LENGTH,
  type CreateTargetDto,
  type TargetDto,
  type UpdateTargetDto,
} from '@security-check/shared';
import { PrismaService } from '../prisma/prisma.service';
import { parseTargetUrl } from './target-url';

@Injectable()
export class TargetsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<TargetDto[]> {
    const targets = await this.prisma.target.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    return targets.map((target) => this.toDto(target));
  }

  async getById(id: string): Promise<TargetDto> {
    const target = await this.findActive(id);
    return this.toDto(target);
  }

  async create(input: CreateTargetDto): Promise<TargetDto> {
    const parsed = this.parseOrThrow(input.baseUrl);
    const existing = await this.prisma.target.findUnique({
      where: { baseUrl: parsed.baseUrl },
    });

    if (existing && existing.deletedAt === null) {
      throw new ConflictException('Ten adres jest już zapisany jako cel');
    }

    if (existing?.deletedAt) {
      const restored = await this.prisma.target.update({
        where: { id: existing.id },
        data: { deletedAt: null },
      });
      return this.toDto(restored);
    }

    const created = await this.prisma.target.create({
      data: {
        name: parsed.hostname.slice(0, TARGET_TITLE_MAX_LENGTH),
        baseUrl: parsed.baseUrl,
        notes: null,
      },
    });

    return this.toDto(created);
  }

  async update(id: string, input: UpdateTargetDto): Promise<TargetDto> {
    await this.findActive(id);

    const data: { name?: string; baseUrl?: string; notes?: string | null } = {};

    if (input.name !== undefined) {
      data.name = input.name;
    }

    if (input.notes !== undefined) {
      data.notes = input.notes === '' ? null : input.notes;
    }

    if (input.baseUrl !== undefined) {
      const parsed = this.parseOrThrow(input.baseUrl);
      const duplicate = await this.prisma.target.findUnique({
        where: { baseUrl: parsed.baseUrl },
      });

      if (duplicate && duplicate.id !== id && duplicate.deletedAt === null) {
        throw new ConflictException('Ten adres jest już zapisany jako cel');
      }

      if (duplicate && duplicate.id !== id && duplicate.deletedAt) {
        throw new ConflictException(
          'Ten adres należy do wcześniej usuniętego celu',
        );
      }

      data.baseUrl = parsed.baseUrl;
    }

    const updated = await this.prisma.target.update({
      where: { id },
      data,
    });

    return this.toDto(updated);
  }

  async softDelete(id: string): Promise<void> {
    await this.findActive(id);
    await this.prisma.target.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async hardDelete(id: string): Promise<void> {
    const existing = await this.prisma.target.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Nie znaleziono celu');
    }

    await this.prisma.target.delete({ where: { id } });
  }

  private async findActive(id: string) {
    const target = await this.prisma.target.findFirst({
      where: { id, deletedAt: null },
    });

    if (!target) {
      throw new NotFoundException('Nie znaleziono celu');
    }

    return target;
  }

  private parseOrThrow(baseUrl: string) {
    try {
      return parseTargetUrl(baseUrl);
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Niepoprawny adres',
      );
    }
  }

  private toDto(target: {
    id: string;
    name: string;
    baseUrl: string;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): TargetDto {
    return {
      id: target.id,
      name: target.name,
      baseUrl: target.baseUrl,
      notes: target.notes,
      createdAt: target.createdAt.toISOString(),
      updatedAt: target.updatedAt.toISOString(),
    };
  }
}
