import handler from "@tanstack/react-start/server-entry";

export { TestDurableObject } from "./durable-objects/TestDurableObject";

export default {
  fetch: handler.fetch,
};
