import { DurableObject } from "cloudflare:workers";

export class TestDurableObject extends DurableObject<Env> {
  getTables(): string[] {
    return this.ctx.storage.sql
      .exec<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
      )
      .toArray()
      .map((row) => row.name);
  }

  getVersion(): string | null {
    const version = this.ctx.storage.kv.get("version");
    return version === undefined ? null : JSON.stringify(version);
  }
}
