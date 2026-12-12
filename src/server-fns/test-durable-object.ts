import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";
import type { FailMode } from "#/durable-objects/TestDurableObject";

const validateName = (name: string) => name;

export const getTables = createServerFn({ method: "POST" })
  .validator(validateName)
  .handler(async ({ data: name }) => {
    return env.TEST_DO.getByName(name).getTables();
  });

export const getVersion = createServerFn({ method: "POST" })
  .validator(validateName)
  .handler(async ({ data: name }) => {
    return env.TEST_DO.getByName(name).getVersion();
  });

export const setVersion = createServerFn({ method: "POST" })
  .validator(
    (input: { name: string; version: number; fail: FailMode }) => input,
  )
  .handler(async ({ data: { name, version, fail } }) => {
    await env.TEST_DO.getByName(name).setVersion(version, fail);
  });

export const clear = createServerFn({ method: "POST" })
  .validator(validateName)
  .handler(async ({ data: name }) => {
    await env.TEST_DO.getByName(name).clear();
  });
