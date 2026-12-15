import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const backend = {
  listPigs: vi.fn(),
  listCollars: vi.fn(),
  listGateways: vi.fn(),
};
vi.mock("@/lib/api/backend", () => ({ backend }));
vi.mock("@/lib/auth/AuthProvider", () => ({
  useFarmContext: () => ({ farm: { id: "f1", name: "Green Valley" }, role: "OWNER" }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const { DashboardView } = await import("./DashboardView");

const collar = (id: string, presence: "ONLINE" | "OFFLINE", status: string) => ({
  id,
  gatewayId: "g1",
  collarCode: `COL-${id}`,
  status,
  presence,
  lastReportedAt: null,
});

describe("dashboard device presence", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    backend.listPigs.mockResolvedValue([]);
    backend.listGateways.mockResolvedValue([
      { id: "g1", gatewayId: "pub-1", gatewayCode: "GTW-00001", status: "OFFLINE", presence: "ONLINE", lastSeenAt: null, lastSyncAt: null },
    ]);
  });
  afterEach(cleanup);

  it("counts collars by backend presence, not by the stored status", async () => {
    backend.listCollars.mockResolvedValue([
      collar("1", "ONLINE", "OFFLINE"),
      collar("2", "ONLINE", "OFFLINE"),
      collar("3", "OFFLINE", "ACTIVE"),
    ]);
    render(<DashboardView />);
    expect(await screen.findByText(/2 online collars/)).toBeTruthy();
    expect(screen.getByText("2/3 collars")).toBeTruthy();
    expect(screen.getByText("Online")).toBeTruthy();
  });

  it("shows zero online collars when none has reported recently", async () => {
    backend.listCollars.mockResolvedValue([collar("1", "OFFLINE", "ACTIVE")]);
    render(<DashboardView />);
    expect(await screen.findByText(/0 online collars/)).toBeTruthy();
    expect(screen.getByText("0/1 collars")).toBeTruthy();
  });
});
