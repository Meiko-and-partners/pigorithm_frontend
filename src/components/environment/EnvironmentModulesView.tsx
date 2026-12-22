"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, LoadingRows } from "@/components/ui/DataState";
import { DetailRow } from "@/components/ui/DetailRow";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import type { Gateway } from "@/lib/api/types";
import type { QueryState } from "@/lib/api/useApiQuery";
import { useEnvironmentModules, useGateways } from "@/lib/api/useFarmData";
import { formatCount, formatRelative } from "@/lib/format";
import { DEVICE_PRESENCE } from "@/lib/status";

/** "GTW-00001" for a gateway row id, "…" while gateways load, "—" when unknown. */
export function gatewayCodeFor(gateways: QueryState<Gateway[]>, gatewayRowId: string): string {
  if (gateways.status === "loading") return "…";
  if (gateways.status === "error") return "—";
  return gateways.data.find((g) => g.id === gatewayRowId)?.gatewayCode ?? "—";
}

export function EnvironmentModulesView() {
  const modules = useEnvironmentModules();
  const gateways = useGateways();
  const list = modules.status === "success" ? modules.data : [];
  const online = list.filter((m) => m.presence === "ONLINE").length;

  return (
    <>
      <PageHeader
        title="Environment Modules"
        sub={
          modules.status === "success" && list.length > 0
            ? `Barn sensors for temperature, humidity and CO₂ · ${formatCount(online)} of ${formatCount(list.length)} online`
            : "Barn sensors for temperature, humidity and CO₂"
        }
        actions={
          <Button
            icon="arrows-clockwise"
            onClick={() => {
              modules.reload();
              gateways.reload();
            }}
          >
            Refresh
          </Button>
        }
      />

      {modules.status === "loading" ? (
        <Card>
          <LoadingRows rows={4} />
        </Card>
      ) : modules.status === "error" ? (
        <Card>
          <ErrorState error={modules.error} onRetry={modules.reload} />
        </Card>
      ) : list.length === 0 ? (
        <Card>
          <EmptyState
            icon="thermometer"
            title="No environment modules yet"
            text="Modules are registered automatically when a gateway first syncs their readings."
          />
        </Card>
      ) : (
        <div className="devgrid">
          {list.map((m) => {
            const meta = DEVICE_PRESENCE[m.presence];
            return (
              <Link
                href={`/environment/${encodeURIComponent(m.id)}`}
                className="devcard card devlink"
                key={m.id}
              >
                <div className="devhead">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="staticon t-info size-10 text-xl">
                      <Icon name="thermometer" />
                    </div>
                    <div className="min-w-0">
                      <div className="mono truncate font-semibold">{m.moduleCode}</div>
                      <div className="muted truncate text-xs">{m.label ?? "No label"}</div>
                    </div>
                  </div>
                  <Badge tone={meta.tone} dot>
                    {meta.label}
                  </Badge>
                </div>
                <DetailRow label="Location">
                  <span className="truncate font-semibold">{m.location ?? "—"}</span>
                </DetailRow>
                <DetailRow label="Gateway">
                  <span className="mono font-semibold">{gatewayCodeFor(gateways, m.gatewayId)}</span>
                </DetailRow>
                <DetailRow label="Last report">
                  <span className="mono font-semibold">{formatRelative(m.lastReportedAt)}</span>
                </DetailRow>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
