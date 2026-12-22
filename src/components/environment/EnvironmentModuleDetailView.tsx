"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, LoadingRows } from "@/components/ui/DataState";
import { DetailRow } from "@/components/ui/DetailRow";
import { Icon } from "@/components/ui/Icon";
import { TruncatedValue } from "@/components/ui/TruncatedValue";
import { backend } from "@/lib/api/backend";
import { ApiError } from "@/lib/api/errors";
import type { EnvironmentModule } from "@/lib/api/types";
import { useApiQuery } from "@/lib/api/useApiQuery";
import { useGateways } from "@/lib/api/useFarmData";
import { useFarmContext } from "@/lib/auth/AuthProvider";
import { formatDate, formatRelative } from "@/lib/format";
import { DEVICE_PRESENCE } from "@/lib/status";
import { gatewayCodeFor } from "./EnvironmentModulesView";

export function EnvironmentModuleDetailView({ moduleId }: { moduleId: string }) {
  const { farm } = useFarmContext();
  const mod = useApiQuery(`${farm.id}:environment-module:${moduleId}`, (signal) =>
    backend.getEnvironmentModule(farm.id, moduleId, signal),
  );

  const backLink = (
    <Link href="/environment" className="backlink">
      <Icon name="arrow-left" />
      All environment modules
    </Link>
  );

  if (mod.status === "loading") {
    return (
      <>
        {backLink}
        <Card>
          <LoadingRows rows={5} />
        </Card>
      </>
    );
  }
  if (mod.status === "error") {
    // A malformed id is rejected with 400 by the backend's UUID check.
    const missing = mod.error instanceof ApiError && (mod.error.kind === "not_found" || mod.error.status === 400);
    return (
      <>
        {backLink}
        <Card>
          {missing ? (
            <EmptyState
              icon="thermometer"
              title="Environment module not found"
              text={`No environment module with this ID exists on ${farm.name}.`}
            />
          ) : (
            <ErrorState error={mod.error} onRetry={mod.reload} />
          )}
        </Card>
      </>
    );
  }
  return (
    <>
      {backLink}
      <ModuleDetail module={mod.data} />
    </>
  );
}

function ModuleDetail({ module: m }: { module: EnvironmentModule }) {
  const gateways = useGateways();
  const meta = DEVICE_PRESENCE[m.presence];

  return (
    <>
      <div className="pagehead">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="staticon t-info size-[52px] shrink-0 text-[24px]">
            <Icon name="thermometer" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="h1 mono break-all">{m.moduleCode}</h1>
              <Badge tone={meta.tone} dot>
                {meta.label}
              </Badge>
            </div>
            <div className="sub">{[m.label ?? "No label", m.location].filter(Boolean).join(" · ")}</div>
          </div>
        </div>
      </div>

      <div className="grid2">
        <Card>
          <h2 className="cardtitle mb-3">Module</h2>
          <DetailRow label="Module code">
            <span className="mono font-semibold">{m.moduleCode}</span>
          </DetailRow>
          <DetailRow label="Label">
            <span className="truncate font-semibold">{m.label ?? "—"}</span>
          </DetailRow>
          <DetailRow label="Location">
            <span className="truncate font-semibold">{m.location ?? "—"}</span>
          </DetailRow>
          <DetailRow label="Device ID">
            <TruncatedValue value={m.deviceUid} label="device ID" />
          </DetailRow>
          <DetailRow label="Firmware">
            {m.firmwareVersion ? (
              <TruncatedValue value={m.firmwareVersion} label="firmware version" />
            ) : (
              <span className="mono font-semibold">—</span>
            )}
          </DetailRow>
        </Card>
        <Card>
          <h2 className="cardtitle mb-3">Connection</h2>
          <DetailRow label="Status">
            <Badge tone={meta.tone} dot>
              {meta.label}
            </Badge>
          </DetailRow>
          <DetailRow label="Gateway">
            <span className="mono font-semibold">{gatewayCodeFor(gateways, m.gatewayId)}</span>
          </DetailRow>
          <DetailRow label="Last report">
            <span className="mono font-semibold" title={new Date(m.lastReportedAt).toLocaleString()}>
              {formatRelative(m.lastReportedAt)}
            </span>
          </DetailRow>
          <DetailRow label="Registered">
            <span className="mono font-semibold">{formatDate(m.createdAt)}</span>
          </DetailRow>
        </Card>
      </div>
    </>
  );
}
