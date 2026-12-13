import { Injectable } from '@nestjs/common';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { PlanConfig, PlanResult } from '../domain/planner';

export interface PlanRecord {
  id: string;
  user_id: string;
  status: 'generating' | 'ready' | 'failed';
  created_at: string;
  config: PlanConfig;
  name: string;
  result: PlanResult | null;
  checked: string[];
}

/**
 * Persistencia local en un archivo JSON. Es la pieza que reemplaza Prisma +
 * PostgreSQL (#5) cuando el proyecto se despliegue; la interfaz no cambia.
 */
@Injectable()
export class PlansStore {
  private readonly file = resolve(process.env.PLANS_FILE ?? resolve(process.cwd(), 'data/plans.json'));
  private plans = new Map<string, PlanRecord>();

  constructor() {
    try {
      const list = JSON.parse(readFileSync(this.file, 'utf8')) as PlanRecord[];
      this.plans = new Map(list.map((p) => [p.id, p]));
    } catch {
      this.plans = new Map();
    }
  }

  get(id: string) {
    return this.plans.get(id);
  }

  list(userId: string) {
    return [...this.plans.values()].filter((p) => p.user_id === userId).sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  save(p: PlanRecord) {
    this.plans.set(p.id, p);
    mkdirSync(dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, JSON.stringify([...this.plans.values()], null, 2));
    renameSync(tmp, this.file);
  }
}
