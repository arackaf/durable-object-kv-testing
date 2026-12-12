import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [draftId, setDraftId] = useState("");
  const [doIds, setDoIds] = useState<string[]>([]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const id = draftId.trim();
    if (id) {
      setDoIds((current) => [...current, id]);
    }
  }

  return (
    <div className="flex flex-col gap-6 p-8">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <label htmlFor="do-id" className="text-sm font-medium">
          Durable Object ID
        </label>
        <div className="flex max-w-md gap-2">
          <Input id="do-id" value={draftId} onChange={(e) => setDraftId(e.target.value)} />
          <Button type="submit">Go</Button>
        </div>
      </form>

      {doIds.map((id, i) => (
        <section key={i} className="rounded-md border p-4">
          <h2 className="text-lg font-semibold">{id}</h2>
        </section>
      ))}
    </div>
  );
}
