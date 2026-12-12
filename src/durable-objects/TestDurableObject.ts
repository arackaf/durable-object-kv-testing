import { DurableObject } from "cloudflare:workers";

export type FailMode = "IN-SQL" | "AFTER-SQL" | "AFTER-VERSION" | null;

const migrationLookup: Record<number, () => Promise<{ default: string }>> = {
  1: () => import("./migrations/version1.sql?raw"),
  2: () => import("./migrations/version2.sql?raw"),
  3: () => import("./migrations/version3.sql?raw"),
  4: () => import("./migrations/version4.sql?raw"),
  5: () => import("./migrations/version5.sql?raw"),
  6: () => import("./migrations/version6.sql?raw"),
  7: () => import("./migrations/version7.sql?raw"),
  8: () => import("./migrations/version8.sql?raw"),
  9: () => import("./migrations/version9.sql?raw"),
  10: () => import("./migrations/version10.sql?raw"),
};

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

  async setVersion(version: number, fail: FailMode = null): Promise<void> {
    const kv = this.ctx.storage.kv;
    const currentVersion = kv.get<number>("version") ?? 0;
    if (currentVersion > version) {
      return;
    }

    // Load every migration's SQL first: transactionSync can't await.
    const migrations: string[] = [];
    for (let v = currentVersion + 1; v <= version; v++) {
      const { default: sql } = await migrationLookup[v]();
      migrations.push(sql);
    }

    this.ctx.storage.transactionSync(() => {
      for (const sql of migrations) {
        this.ctx.storage.sql.exec(sql);
        if (fail === "IN-SQL") {
          throw new Error("Simulated failure: IN-SQL (after first migration)");
        }
      }
      if (fail === "AFTER-SQL") {
        throw new Error("Simulated failure: AFTER-SQL (after all migrations)");
      }

      kv.put("version", version);
      if (fail === "AFTER-VERSION") {
        throw new Error(
          "Simulated failure: AFTER-VERSION (after version was set)",
        );
      }
    });
  }

  clear(): void {
    this.ctx.storage.transactionSync(() => {
      for (let v = 1; v <= 10; v++) {
        this.ctx.storage.sql.exec(`DROP TABLE IF EXISTS version${v}`);
      }
      this.ctx.storage.kv.delete("version");
    });
  }
}
