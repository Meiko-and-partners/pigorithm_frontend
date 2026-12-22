import type { Metadata } from "next";
import { EnvironmentModulesView } from "@/components/environment/EnvironmentModulesView";

export const metadata: Metadata = { title: "Environment modules" };

export default function EnvironmentModulesPage() {
  return <EnvironmentModulesView />;
}
