import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";

const backend = {
  listApiKeys: vi.fn(),
  createApiKey: vi.fn(),
  revokeApiKey: vi.fn(),
};
vi.mock("@/lib/api/backend", () => ({ backend }));
const context = { farm: { id: "f1", name: "Green Valley" }, role: "OWNER" as string };
vi.mock("@/lib/auth/AuthProvider", () => ({ useFarmContext: () => context }));

const { ApiKeysPanel } = await import("./ApiKeysPanel");

const PLAIN = "d3f8a91cb72e_Ha9XrN6LqP2mK7TsW4YvZ8BcD1EfGhJ";
const key = (over: Partial<Record<string, unknown>> = {}) => ({
  id: "k1",
  name: "Barn A gateway",
  identifier: "d3f8a91cb72e",
  createdAt: "2026-12-01T10:00:00.000Z",
  lastUsedAt: null,
  revokedAt: null,
  ...over,
});

describe("ApiKeysPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    context.role = "OWNER";
    backend.listApiKeys.mockResolvedValue([key()]);
  });
  afterEach(cleanup);

  it("lists the farm's keys by name and prefix, never a secret", async () => {
    backend.listApiKeys.mockResolvedValue([
      key(),
      key({ id: "k2", name: "Old key", identifier: "aaaabbbbcccc", revokedAt: "2026-12-02T00:00:00.000Z" }),
    ]);
    render(<ApiKeysPanel />);
    expect(await screen.findByText("Barn A gateway")).toBeTruthy();
    expect(backend.listApiKeys).toHaveBeenCalledWith("f1", expect.anything());
    expect(screen.getByText("d3f8a91cb72e…")).toBeTruthy();
    expect(screen.getAllByText("Never")).toHaveLength(2);
    expect(screen.getByText("Active")).toBeTruthy();
    expect(screen.getByText("Revoked")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Revoke Old key" })).toBeNull();
  });

  it("shows an empty state and a load error with retry", async () => {
    backend.listApiKeys.mockResolvedValueOnce([]);
    render(<ApiKeysPanel />);
    expect(await screen.findByText("No API keys yet")).toBeTruthy();
    cleanup();

    backend.listApiKeys.mockRejectedValueOnce(new ApiError("server", 500, []));
    render(<ApiKeysPanel />);
    fireEvent.click(await screen.findByRole("button", { name: /Try again/ }));
    expect(await screen.findByText("Barn A gateway")).toBeTruthy();
  });

  it("generates a key, shows it once with a warning, copies it, and forgets it on close", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    backend.createApiKey.mockResolvedValue({ id: "k9", name: "Barn B gateway", plainKey: PLAIN, createdAt: "2026-12-15T00:00:00.000Z" });
    render(<ApiKeysPanel />);
    await screen.findByText("Barn A gateway");

    fireEvent.click(screen.getByRole("button", { name: /Generate API key/ }));
    const dialog = screen.getByRole("dialog", { name: "Generate API key" });
    fireEvent.change(within(dialog).getByLabelText("Key name"), { target: { value: "  Barn B gateway  " } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Generate key" }));

    const reveal = await screen.findByRole("dialog", { name: "Copy your new API key" });
    expect(backend.createApiKey).toHaveBeenCalledWith("f1", "Barn B gateway");
    expect((within(reveal).getByLabelText(/API key for/) as HTMLInputElement).value).toBe(PLAIN);
    expect(within(reveal).getByRole("alert").textContent).toMatch(/only time the full key will be shown/);
    expect(backend.listApiKeys).toHaveBeenCalledTimes(2);

    fireEvent.keyDown(reveal, { key: "Escape" });
    expect(screen.getByRole("dialog", { name: "Copy your new API key" })).toBeTruthy();

    fireEvent.click(within(reveal).getByRole("button", { name: "Copy" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(PLAIN));
    expect(await within(reveal).findByText("Copied to your clipboard.")).toBeTruthy();

    fireEvent.click(within(reveal).getByRole("button", { name: "I've saved the key" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.textContent).not.toContain(PLAIN);
    expect(screen.getByText('API key "Barn B gateway" was created.')).toBeTruthy();
    expect(JSON.stringify({ ...localStorage })).not.toContain(PLAIN);
    expect(JSON.stringify({ ...sessionStorage })).not.toContain(PLAIN);
  });

  it("explains a failed copy so the key can be copied by hand", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
      configurable: true,
    });
    backend.createApiKey.mockResolvedValue({ id: "k9", name: "Barn B", plainKey: PLAIN, createdAt: "2026-12-15T00:00:00.000Z" });
    render(<ApiKeysPanel />);
    await screen.findByText("Barn A gateway");
    fireEvent.click(screen.getByRole("button", { name: /Generate API key/ }));
    fireEvent.change(screen.getByLabelText("Key name"), { target: { value: "Barn B" } });
    fireEvent.click(screen.getByRole("button", { name: "Generate key" }));
    fireEvent.click(await screen.findByRole("button", { name: "Copy" }));
    expect(await screen.findByText(/Couldn't copy automatically/)).toBeTruthy();
  });

  it("validates the name locally and shows backend errors", async () => {
    backend.createApiKey.mockRejectedValue(new ApiError("validation", 400, ["name must be shorter than or equal to 100 characters"]));
    render(<ApiKeysPanel />);
    await screen.findByText("Barn A gateway");
    fireEvent.click(screen.getByRole("button", { name: /Generate API key/ }));
    fireEvent.change(screen.getByLabelText("Key name"), { target: { value: " a " } });
    fireEvent.click(screen.getByRole("button", { name: "Generate key" }));
    expect(screen.getByText("Use 3 to 100 characters.")).toBeTruthy();
    expect(backend.createApiKey).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Key name"), { target: { value: "Valid name" } });
    fireEvent.click(screen.getByRole("button", { name: "Generate key" }));
    expect(await screen.findByText(/shorter than or equal to 100/)).toBeTruthy();
  });

  it("revokes only after confirmation, then refreshes the list", async () => {
    backend.revokeApiKey.mockResolvedValue(undefined);
    render(<ApiKeysPanel />);
    fireEvent.click(await screen.findByRole("button", { name: "Revoke Barn A gateway" }));

    const dialog = screen.getByRole("dialog", { name: "Revoke API key?" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(backend.revokeApiKey).not.toHaveBeenCalled();

    backend.listApiKeys.mockResolvedValue([]);
    fireEvent.click(screen.getByRole("button", { name: "Revoke Barn A gateway" }));
    fireEvent.click(screen.getByRole("button", { name: "Revoke key" }));
    await waitFor(() => expect(backend.revokeApiKey).toHaveBeenCalledWith("f1", "k1"));
    expect(await screen.findByText(/was revoked/)).toBeTruthy();
    expect(await screen.findByText("No API keys yet")).toBeTruthy();
  });

  it("keeps the confirmation open with the error when revocation fails", async () => {
    backend.revokeApiKey.mockRejectedValue(new ApiError("conflict", 409, ["API key is already revoked"]));
    render(<ApiKeysPanel />);
    fireEvent.click(await screen.findByRole("button", { name: "Revoke Barn A gateway" }));
    fireEvent.click(screen.getByRole("button", { name: "Revoke key" }));
    expect(await screen.findByText("API key is already revoked")).toBeTruthy();
    expect(screen.getByRole("dialog", { name: "Revoke API key?" })).toBeTruthy();
  });

  it("does not request or offer key management to non-owners", async () => {
    context.role = "WORKER";
    render(<ApiKeysPanel />);
    expect(screen.getByText("Only the farm owner can manage API keys")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Generate API key/ })).toBeNull();
    expect(backend.listApiKeys).not.toHaveBeenCalled();
  });
});
