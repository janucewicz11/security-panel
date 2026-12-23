import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  CreateScanDto,
  ScanDto,
  ScanSummary,
  ScanStatus,
} from '@security-check/shared';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ScansService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<ScanDto[]> {
    const scans = await this.prisma.scan.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return scans.map((scan) => this.toDto(scan));
  }

  async listByTarget(targetId: string): Promise<ScanDto[]> {
    await this.findActiveTarget(targetId);

    const scans = await this.prisma.scan.findMany({
      where: { targetId },
      orderBy: { createdAt: 'desc' },
    });

    return scans.map((scan) => this.toDto(scan));
  }

  async getById(id: string): Promise<ScanDto> {
    const scan = await this.prisma.scan.findUnique({ where: { id } });
    if (!scan) {
      throw new NotFoundException('Nie znaleziono skanu');
    }

    return this.toDto(scan);
  }

  async create(input: CreateScanDto): Promise<ScanDto> {
    await this.findActiveTarget(input.targetId);

    const created = await this.prisma.scan.create({
      data: {
        targetId: input.targetId,
        status: 'queued',
        config: { stub: true },
      },
    });

    void this.runStub(created.id);

    return this.toDto(created);
  }

  private async runStub(scanId: string): Promise<void> {
    try {
      const stepMs = this.stubStepMs();
      await this.wait(stepMs);

      const started = await this.prisma.scan.updateMany({
        where: { id: scanId, status: 'queued' },
        data: { status: 'running', startedAt: new Date() },
      });

      if (started.count === 0) {
        return;
      }

      await this.wait(stepMs);

      await this.prisma.scan.updateMany({
        where: { id: scanId, status: 'running' },
        data: {
          status: 'completed',
          finishedAt: new Date(),
          summary: { findingsCount: 0, stub: true },
        },
      });
    } catch (error) {
      await this.prisma.scan.updateMany({
        where: { id: scanId, status: { in: ['queued', 'running'] } },
        data: {
          status: 'failed',
          finishedAt: new Date(),
          errorMessage:
            error instanceof Error ? error.message : 'Skan nie powiódł się',
        },
      });
    }
  }

  private async findActiveTarget(targetId: string) {
    const target = await this.prisma.target.findFirst({
      where: { id: targetId, deletedAt: null },
    });

    if (!target) {
      throw new NotFoundException('Nie znaleziono celu');
    }

    return target;
  }

  private stubStepMs() {
    const parsed = Number(process.env.SCAN_STUB_STEP_MS ?? 400);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 400;
  }

  private wait(ms: number) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }

  private toDto(scan: {
    id: string;
    targetId: string;
    status: ScanStatus;
    summary: unknown;
    errorMessage: string | null;
    startedAt: Date | null;
    finishedAt: Date | null;
    createdAt: Date;
  }): ScanDto {
    return {
      id: scan.id,
      targetId: scan.targetId,
      status: scan.status,
      summary: this.toSummary(scan.summary),
      errorMessage: scan.errorMessage,
      startedAt: scan.startedAt?.toISOString() ?? null,
      finishedAt: scan.finishedAt?.toISOString() ?? null,
      createdAt: scan.createdAt.toISOString(),
    };
  }

  private toSummary(value: unknown): ScanSummary | null {
    if (!value || typeof value !== 'object') {
      return null;
    }

    const summary = value as Partial<ScanSummary>;
    if (
      typeof summary.findingsCount !== 'number' ||
      typeof summary.stub !== 'boolean'
    ) {
      return null;
    }

    return {
      findingsCount: summary.findingsCount,
      stub: summary.stub,
    };
  }
}
