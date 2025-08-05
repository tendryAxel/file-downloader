import { ensureFile } from "https://deno.land/std@0.224.0/fs/mod.ts";
import { randomUUID } from "node:crypto";
import { SetupAble } from "../utils.ts";

async function readJson(filePath: string) {
  return JSON.parse(await Deno.readTextFile(filePath));
}

async function writeJson<T>(
  filePath: string,
  data: T[],
  param3?: Deno.WriteFileOptions,
) {
  await Deno.writeTextFile(filePath, JSON.stringify(data), param3);
}

export class Repository<T extends { id: string }> implements SetupAble {
  private filePath: string;
  private data: T[] = [];

  constructor(private entityName: string) {
    this.filePath = `./db/${entityName}.json`;
  }

  async setup() {
    try {
      await ensureFile(this.filePath);
      const json = await readJson(this.filePath);
      this.data = Array.isArray(json) ? json as T[] : [];
    } catch {
      this.data = [];
    }
  }

  async save(entity: T): Promise<T> {
    if (!entity.id) {
      entity.id = randomUUID();
    }
    const index = this.data.findIndex((e) => e.id === entity.id);
    if (index !== -1) this.data[index] = entity;
    else this.data.push(entity);

    await writeJson(this.filePath, this.data);
    return entity;
  }

  findAll(): T[] {
    return this.data;
  }

  findById(id: string): T | undefined {
    return this.data.find((e) => e.id === id);
  }
}
