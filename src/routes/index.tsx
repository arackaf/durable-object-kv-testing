import { useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { getTables, getVersion } from "#/server-fns/test-durable-object";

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
          <Input
            id="do-id"
            value={draftId}
            onChange={(e) => setDraftId(e.target.value)}
          />
          <Button type="submit">Go</Button>
        </div>
      </form>

      {doIds.map((id, i) => (
        <DurableObjectSection key={i} doId={id} />
      ))}
    </div>
  );
}

function DurableObjectSection({ doId }: { doId: string }) {
  const tables = useMutation({ mutationFn: () => getTables({ data: doId }) });
  const version = useMutation({ mutationFn: () => getVersion({ data: doId }) });

  return (
    <section className="flex flex-col gap-4 rounded-md border p-4">
      <h2 className="text-lg font-semibold">{doId}</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <ResultPanel
          buttonLabel="Get Tables"
          pending={tables.isPending}
          error={tables.error}
          onClick={() => tables.mutate()}
        >
          {tables.isSuccess &&
            (tables.data.length === 0 ? (
              <EmptyText>No tables</EmptyText>
            ) : (
              <ul className="list-inside list-disc font-mono text-sm">
                {tables.data.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            ))}
        </ResultPanel>

        <ResultPanel
          buttonLabel="Get Version"
          pending={version.isPending}
          error={version.error}
          onClick={() => version.mutate()}
        >
          {version.isSuccess &&
            (version.data === null ? (
              <EmptyText>No version set</EmptyText>
            ) : (
              <code className="font-mono text-sm">{version.data}</code>
            ))}
        </ResultPanel>
      </div>
    </section>
  );
}

function ResultPanel({
  buttonLabel,
  pending,
  error,
  onClick,
  children,
}: {
  buttonLabel: string;
  pending: boolean;
  error: Error | null;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-md bg-muted/50 p-3">
      <Button variant="outline" size="sm" disabled={pending} onClick={onClick}>
        {pending ? "Loading…" : buttonLabel}
      </Button>
      {error ? (
        <p className="text-sm text-destructive">{error.message}</p>
      ) : (
        children
      )}
    </div>
  );
}

function EmptyText({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground italic">{children}</p>;
}
