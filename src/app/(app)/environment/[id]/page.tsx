import type { Metadata } from "next";
import { EnvironmentModuleDetailView } from "@/components/environment/EnvironmentModuleDetailView";

export const metadata: Metadata = { title: "Environment module" };

export default async function EnvironmentModulePage({ params }: PageProps<"/environment/[id]">) {
  const { id } = await params;
  return <EnvironmentModuleDetailView moduleId={id} />;
}
