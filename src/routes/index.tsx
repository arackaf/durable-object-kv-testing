import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [draftId, setDraftId] = useState("");
  const [doId, setDoId] = useState<string | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const id = draftId.trim();
    if (id) {
      setDoId(id);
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

      {doId && (
        <section>
          <h2 className="text-lg font-semibold">{doId}</h2>
        </section>
      )}
    </div>
  );
}
