import { useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import type { FailMode } from "#/durable-objects/TestDurableObject";
import {
  clear,
  getTables,
  getVersion,
  setVersion as setVersionOnDo,
} from "#/server-fns/test-durable-object";

export const Route = createFileRoute("/")({ component: Home });

const NO_FAILURE = "NONE";
const failOptions = [
  { value: NO_FAILURE, label: "No failure" },
  { value: "IN-SQL", label: "Fail in SQL" },
  { value: "AFTER-SQL", label: "Fail after SQL" },
  { value: "AFTER-VERSION", label: "Fail after version" },
];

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
  const [tables, setTables] = useState<string[] | null>(null);
  const [version, setVersion] = useState<string | null | undefined>(undefined);

  async function loadTables() {
    setTables(await getTables({ data: doId }));
  }

  async function loadVersion() {
    setVersion(await getVersion({ data: doId }));
  }

  const [targetVersion, setTargetVersion] = useState(1);
  const [failOption, setFailOption] = useState(NO_FAILURE);

  async function applyVersion() {
    const fail = (failOption === NO_FAILURE ? null : failOption) as FailMode;
    try {
      await setVersionOnDo({
        data: { name: doId, version: targetVersion, fail },
      });
    } finally {
      // Refresh even when the call throws, to see whether it rolled back.
      await Promise.all([loadTables(), loadVersion()]);
    }
  }

  async function clearVersion() {
    await clear({ data: doId });
    await Promise.all([loadTables(), loadVersion()]);
  }

  return (
    <section className="flex flex-col gap-4 rounded-md border p-4">
      <h2 className="text-lg font-semibold">{doId}</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex gap-2 rounded-md bg-muted/50 p-3">
          <Input
            type="number"
            min={1}
            max={10}
            value={targetVersion}
            onChange={(e) => setTargetVersion(e.target.valueAsNumber)}
            className="max-w-24"
          />
          <Select
            items={failOptions}
            value={failOption}
            onValueChange={(value) => setFailOption(value ?? NO_FAILURE)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {failOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={applyVersion}>Set version</Button>
        </div>

        <div className="flex rounded-md bg-muted/50 p-3">
          <Button variant="outline" onClick={clearVersion}>
            Clear version
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ResultPanel buttonLabel="Get Tables" onClick={loadTables}>
          {tables != null &&
            (tables.length === 0 ? (
              <EmptyText>No tables</EmptyText>
            ) : (
              <ul className="list-inside list-disc font-mono text-sm">
                {tables.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            ))}
        </ResultPanel>

        <ResultPanel buttonLabel="Get Version" onClick={loadVersion}>
          {version !== undefined &&
            (version === null ? (
              <EmptyText>No version set</EmptyText>
            ) : (
              <code className="font-mono text-sm">{version}</code>
            ))}
        </ResultPanel>
      </div>
    </section>
  );
}

function ResultPanel({
  buttonLabel,
  onClick,
  children,
}: {
  buttonLabel: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-md bg-muted/50 p-3">
      <Button variant="outline" size="sm" onClick={onClick}>
        {buttonLabel}
      </Button>
      {children}
    </div>
  );
}

function EmptyText({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground italic">{children}</p>;
}
