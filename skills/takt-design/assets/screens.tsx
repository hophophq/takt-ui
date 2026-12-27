// Adapt the matching exports. The host supplies routes, records and writes.
import { useState, type ReactNode } from "react";
import {
  ActionBar,
  AppShell,
  Button,
  DataToolbar,
  FolderNav,
  FormSection,
  Input,
  List,
  MobileNav,
  Page,
  PageHeader,
  RecordHeader,
  Select,
  Stack,
  type MobileNavItem,
} from "@hophop-ai/takt";
import "@hophop-ai/takt/styles.css";

// Derive activeId from the route. Set .workspace { min-height: 100dvh } for full screens.
export function Workspace({
  items,
  activeId,
  children,
}: {
  items: readonly MobileNavItem[];
  activeId: string;
  children: ReactNode;
}) {
  const nav = { items, activeId };
  return (
    <AppShell
      className="workspace"
      sidebar={<FolderNav {...nav} />}
      mobileNav={<MobileNav {...nav} />}
    >
      <main>{children}</main>
    </AppShell>
  );
}

type Job = { id: string; site: string; crew: string };

// Lift the query and filters to the URL when leaving the queue opens a route.
export function Queue({ jobs }: { jobs: Job[] }) {
  const [query, search] = useState("");
  const [crew, filter] = useState("");
  const rows = jobs.filter(
    (j) =>
      (!crew || crew === j.crew) &&
      (j.id + " " + j.site).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <Page width="wide">
      <Stack gap="lg">
        <PageHeader title="Jobs" />
        <DataToolbar
          query={query}
          onQueryChange={search}
          searchLabel="Search jobs"
        >
          <Select label="Crew" value={crew} onValueChange={filter}>
            <option value="">All</option>
            {[...new Set(jobs.map((j) => j.crew))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </DataToolbar>
        {rows.length ? (
          <List density="compact">
            {rows.map((j) => (
              <List.Item
                key={j.id}
                title={j.site}
                description={j.id}
                meta={j.crew}
                href={"/jobs/" + encodeURIComponent(j.id)}
              />
            ))}
          </List>
        ) : (
          <p role="status">No matching jobs</p>
        )}
      </Stack>
    </Page>
  );
}

// Mount with key={job.id}. Navigate only after the write succeeds.
export function Editor({
  job,
  save,
  cancel,
}: {
  job: Job;
  save: (next: Job) => Promise<void>;
  cancel: () => void;
}) {
  const [site, edit] = useState(job.site);
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState("");
  async function submit() {
    if (busy) return;
    if (!site.trim()) return fail("Enter a site.");
    setBusy(true);
    fail("");
    try {
      await save({ ...job, site: site.trim() });
    } catch {
      fail("Could not save. Check the connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Page width="narrow">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <Stack gap="lg">
          <RecordHeader
            title="Edit job"
            identifier={job.id}
            metadata={job.crew}
          />
          <FormSection title="Location" disabled={busy}>
            <Input
              required
              label="Site"
              value={site}
              onChange={(e) => edit(e.target.value)}
            />
          </FormSection>
          <ActionBar sticky={false} message={error || undefined}>
            <Button disabled={busy} onClick={cancel}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={busy}>
              Save
            </Button>
          </ActionBar>
        </Stack>
      </form>
    </Page>
  );
}
