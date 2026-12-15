"use client";

import { useState, type FormEvent } from "react";
import { Field, FormError, FormNote, SubmitButton } from "@/components/auth/FormParts";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardHeader } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState, ErrorState, LoadingRows, StateMessage } from "@/components/ui/DataState";
import { Icon } from "@/components/ui/Icon";
import { backend } from "@/lib/api/backend";
import { ApiError, errorMessage } from "@/lib/api/errors";
import type { ApiKey, CreatedApiKey } from "@/lib/api/types";
import { useApiQuery } from "@/lib/api/useApiQuery";
import { useFarmContext } from "@/lib/auth/AuthProvider";
import { formatDate, formatRelative } from "@/lib/format";
import { canManageApiKeys } from "@/lib/permissions";

const NAME_MIN = 3;
const NAME_MAX = 100;

function messagesOf(error: unknown): string[] {
  return error instanceof ApiError ? error.messages : [errorMessage(error)];
}

/** Farm API keys (OWNER only): list, generate with a one-time reveal, and revoke. */
export function ApiKeysPanel() {
  const { farm, role } = useFarmContext();
  const owner = canManageApiKeys(role);
  const keys = useApiQuery(owner ? `${farm.id}:api-keys` : null, (signal) =>
    backend.listApiKeys(farm.id, signal),
  );
  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <section className="card mb-4" aria-labelledby="api-keys-title">
      <CardHeader
        title={<span id="api-keys-title">API keys</span>}
        sub={`Let your gateways and other devices send data to ${farm.name}. Each key works only for this farm.`}
        action={
          owner ? (
            <Button
              variant="primary"
              icon="key"
              onClick={() => {
                setNotice(null);
                setCreating(true);
              }}
            >
              Generate API key
            </Button>
          ) : undefined
        }
      />

      {notice && <FormNote>{notice}</FormNote>}

      {!owner ? (
        <StateMessage
          icon="lock-simple"
          title="Only the farm owner can manage API keys"
          text="Ask the owner of this farm if a device needs a new key."
        />
      ) : keys.status === "loading" ? (
        <LoadingRows rows={3} />
      ) : keys.status === "error" ? (
        <ErrorState error={keys.error} onRetry={keys.reload} />
      ) : keys.data.length === 0 ? (
        <EmptyState
          icon="key"
          title="No API keys yet"
          text="Generate a key, then enter it in your gateway's settings so it can send data to this farm."
        />
      ) : (
        <div className="tablescroll">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Key starts with</th>
                <th>Created</th>
                <th>Last used</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {keys.data.map((k) => (
                <tr key={k.id}>
                  <td className="font-semibold">{k.name}</td>
                  <td className="mono whitespace-nowrap">{k.identifier}…</td>
                  <td className="whitespace-nowrap">{formatDate(k.createdAt)}</td>
                  <td className="whitespace-nowrap">{formatRelative(k.lastUsedAt)}</td>
                  <td>
                    {k.revokedAt ? (
                      <Badge tone="mut" dot>
                        Revoked
                      </Badge>
                    ) : (
                      <Badge tone="ok" dot>
                        Active
                      </Badge>
                    )}
                  </td>
                  <td className="text-right">
                    {!k.revokedAt && (
                      <Button
                        icon="prohibit"
                        aria-label={`Revoke ${k.name}`}
                        onClick={() => {
                          setNotice(null);
                          setRevoking(k);
                        }}
                      >
                        Revoke
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {creating && (
        <GenerateKeyDialog
          farmId={farm.id}
          onCreated={keys.reload}
          onClose={(created) => {
            setCreating(false);
            if (created) setNotice(`API key "${created}" was created.`);
          }}
        />
      )}
      {revoking && (
        <RevokeKeyDialog
          farmId={farm.id}
          apiKey={revoking}
          onCancel={() => setRevoking(null)}
          onRevoked={() => {
            setNotice(`API key "${revoking.name}" was revoked. Devices using it can no longer send data.`);
            setRevoking(null);
            keys.reload();
          }}
        />
      )}
    </section>
  );
}

function GenerateKeyDialog({
  farmId,
  onCreated,
  onClose,
}: {
  farmId: string;
  onCreated: () => void;
  onClose: (createdName: string | null) => void;
}) {
  const [name, setName] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  // The full key lives only here, and only while this dialog is open.
  const [created, setCreated] = useState<CreatedApiKey | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < NAME_MIN || trimmed.length > NAME_MAX) {
      setFieldError(`Use ${NAME_MIN} to ${NAME_MAX} characters.`);
      return;
    }
    setFieldError(undefined);
    setErrors([]);
    setBusy(true);
    try {
      setCreated(await backend.createApiKey(farmId, trimmed));
      onCreated();
    } catch (error) {
      setErrors(messagesOf(error));
    } finally {
      setBusy(false);
    }
  }

  if (created) {
    return (
      <Dialog title="Copy your new API key">
        <OneTimeKey created={created} onDone={() => onClose(created.name)} />
      </Dialog>
    );
  }

  return (
    <Dialog title="Generate API key" onClose={busy ? undefined : () => onClose(null)}>
      <form onSubmit={submit} noValidate>
        <FormError messages={errors} />
        <Field
          id="api-key-name"
          label="Key name"
          placeholder="e.g. Barn A gateway"
          hint="A name that tells you which device uses this key."
          value={name}
          maxLength={NAME_MAX}
          error={fieldError}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="dialogactions">
          <Button onClick={() => onClose(null)} disabled={busy}>
            Cancel
          </Button>
          <SubmitButton busy={busy}>Generate key</SubmitButton>
        </div>
      </form>
    </Dialog>
  );
}

function OneTimeKey({ created, onDone }: { created: CreatedApiKey; onDone: () => void }) {
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(created.plainKey);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  return (
    <>
      <div className="formerror" role="alert">
        <Icon name="warning" />
        <div>
          This is the only time the full key will be shown. Copy it and store it somewhere safe before you close
          this window. If you lose it, revoke it and generate a new one.
        </div>
      </div>
      <div className="field">
        <label className="label" htmlFor="api-key-value">
          API key for “{created.name}”
        </label>
        <div className="keyrow">
          <input
            id="api-key-value"
            className="input mono"
            value={created.plainKey}
            readOnly
            spellCheck={false}
            autoComplete="off"
            onFocus={(e) => e.currentTarget.select()}
          />
          <Button variant="primary" icon={copy === "copied" ? "check" : "copy"} onClick={copyKey}>
            {copy === "copied" ? "Copied" : "Copy"}
          </Button>
        </div>
        <div className="fieldhint" role="status">
          {copy === "copied"
            ? "Copied to your clipboard."
            : copy === "failed"
              ? "Couldn't copy automatically. Select the key above and copy it manually."
              : ""}
        </div>
      </div>
      <div className="dialogactions">
        <Button variant="primary" onClick={onDone}>
          I&apos;ve saved the key
        </Button>
      </div>
    </>
  );
}

function RevokeKeyDialog({
  farmId,
  apiKey,
  onCancel,
  onRevoked,
}: {
  farmId: string;
  apiKey: ApiKey;
  onCancel: () => void;
  onRevoked: () => void;
}) {
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function revoke() {
    setErrors([]);
    setBusy(true);
    try {
      await backend.revokeApiKey(farmId, apiKey.id);
      onRevoked();
    } catch (error) {
      setErrors(messagesOf(error));
      setBusy(false);
    }
  }

  return (
    <Dialog title="Revoke API key?" onClose={busy ? undefined : onCancel}>
      <FormError messages={errors} />
      <p className="mb-4 text-[13.5px]">
        Any device using <strong>{apiKey.name}</strong> (<span className="mono">{apiKey.identifier}…</span>) will
        stop sending data straight away. This can&apos;t be undone.
      </p>
      <div className="dialogactions">
        <Button onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button variant="primary" className="btn-danger" icon="prohibit" onClick={revoke} disabled={busy} aria-busy={busy}>
          Revoke key
        </Button>
      </div>
    </Dialog>
  );
}
