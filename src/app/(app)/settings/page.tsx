import type { Metadata } from "next";
import { DataNote } from "@/components/pigs/PigBits";
import { ApiKeysPanel } from "@/components/settings/ApiKeysPanel";
import { SettingsPanels } from "@/components/settings/SettingsPanels";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" sub="Farm API keys, alert thresholds, notifications and platform preferences" />
      <ApiKeysPanel />
      <DataNote>
        Alert and notification settings can&apos;t be viewed or saved yet: the API has no settings endpoints.
      </DataNote>
      <SettingsPanels />
    </>
  );
}
