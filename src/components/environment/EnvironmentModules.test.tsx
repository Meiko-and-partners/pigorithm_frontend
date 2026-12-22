import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";

const backend = {
  listEnvironmentModules: vi.fn(),
  getEnvironmentModule: vi.fn(),
  listGateways: vi.fn(),
};
vi.mock("@/lib/api/backend", () => ({ backend }));
vi.mock("@/lib/auth/AuthProvider", () => ({
  useFarmContext: () => ({ farm: { id: "f1", name: "Green Valley" }, role: "WORKER" }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const { EnvironmentModulesView } = await import("./EnvironmentModulesView");
const { EnvironmentModuleDetailView } = await import("./EnvironmentModuleDetailView");

const mod = (over: Record<string, unknown> = {}) => ({
  id: "m1",
  farmId: "f1",
  gatewayId: "g1",
  deviceUid: "env-a1b2c3d4e5f6",
  moduleCode: "ENV-00001",
  label: "Barn A sensor",
  location: "Barn A, north wall",
  firmwareVersion: "1.4.2",
  batteryUpdatedAt: null,
  lastReportedAt: new Date(Date.now() - 5 * 60000).toISOString(),
  createdAt: "2026-12-04T10:00:00.000Z",
  updatedAt: "2026-12-21T10:00:00.000Z",
  presence: "ONLINE",
  ...over,
});

describe("Environment modules", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    backend.listGateways.mockResolvedValue([{ id: "g1", gatewayCode: "GTW-00001" }]);
  });
  afterEach(cleanup);

  it("lists each module with code, label, location, gateway, presence and last report", async () => {
    backend.listEnvironmentModules.mockResolvedValue([
      mod(),
      mod({ id: "m2", moduleCode: "ENV-00002", label: null, location: null, presence: "OFFLINE" }),
    ]);
    render(<EnvironmentModulesView />);
    expect(await screen.findByText("ENV-00001")).toBeTruthy();
    expect(backend.listEnvironmentModules).toHaveBeenCalledWith("f1", expect.anything());
    expect(screen.getByText("Barn A sensor")).toBeTruthy();
    expect(screen.getByText("Barn A, north wall")).toBeTruthy();
    expect(await screen.findAllByText("GTW-00001")).toHaveLength(2);
    expect(screen.getAllByText("5m ago")).toHaveLength(2);
    expect(screen.getByText("Online")).toBeTruthy();
    expect(screen.getByText("Offline")).toBeTruthy();
    expect(screen.getByText("No label")).toBeTruthy();
    expect(screen.getByText(/1 of 2 online/)).toBeTruthy();
    expect(screen.getByText("ENV-00002").closest("a")?.getAttribute("href")).toBe("/environment/m2");
  });

  it("shows empty and error states", async () => {
    backend.listEnvironmentModules.mockResolvedValueOnce([]);
    render(<EnvironmentModulesView />);
    expect(await screen.findByText("No environment modules yet")).toBeTruthy();
    cleanup();

    backend.listEnvironmentModules.mockRejectedValueOnce(new ApiError("server", 500, []));
    backend.listEnvironmentModules.mockResolvedValueOnce([mod()]);
    render(<EnvironmentModulesView />);
    fireEvent.click(await screen.findByRole("button", { name: /Try again/ }));
    expect(await screen.findByText("ENV-00001")).toBeTruthy();
  });

  it("shows one module's details", async () => {
    backend.getEnvironmentModule.mockResolvedValue(mod());
    render(<EnvironmentModuleDetailView moduleId="m1" />);
    expect(await screen.findByRole("heading", { name: "ENV-00001" })).toBeTruthy();
    expect(backend.getEnvironmentModule).toHaveBeenCalledWith("f1", "m1", expect.anything());
    expect(screen.getByText("Barn A sensor · Barn A, north wall")).toBeTruthy();
    expect(screen.getByText("env-a1b2c3d4e5f6")).toBeTruthy();
    expect(await screen.findByText("GTW-00001")).toBeTruthy();
    expect(screen.getByText("5m ago")).toBeTruthy();
    expect(screen.getAllByText("Online").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /All environment modules/ }).getAttribute("href")).toBe("/environment");
  });

  it("explains a module that doesn't exist on this farm", async () => {
    backend.getEnvironmentModule.mockRejectedValue(new ApiError("not_found", 404, ["Environment module not found"]));
    render(<EnvironmentModuleDetailView moduleId="other-farm-module" />);
    expect(await screen.findByText("Environment module not found")).toBeTruthy();
  });
});
