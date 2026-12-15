/** Maps backend enums to the design's badge tones, icons and labels. */
import type {
  DevicePresence,
  MembershipStatus,
  PigSex,
  PigStatus,
  Role,
} from "@/lib/api/types";

/** Status colour family used by badges, dots and icon tints. */
export type Tone = "ok" | "warn" | "err" | "info" | "mut";

interface StatusMeta {
  tone: Tone;
  label: string;
  icon: string;
}

/** Pig record status (not health — the backend doesn't expose health yet). */
export const PIG_STATUS: Record<PigStatus, StatusMeta> = {
  ACTIVE: { tone: "ok", label: "Active", icon: "check-circle" },
  SOLD: { tone: "mut", label: "Sold", icon: "tag" },
  DECEASED: { tone: "mut", label: "Deceased", icon: "x-circle" },
};

/** Device presence as computed by the backend from the last report, not the stored status. */
export const DEVICE_PRESENCE: Record<DevicePresence, StatusMeta> = {
  ONLINE: { tone: "ok", label: "Online", icon: "check-circle" },
  OFFLINE: { tone: "err", label: "Offline", icon: "wifi-slash" },
};

export const MEMBERSHIP_STATUS: Record<MembershipStatus, StatusMeta> = {
  ACTIVE: { tone: "ok", label: "Active", icon: "check-circle" },
  INACTIVE: { tone: "mut", label: "Inactive", icon: "minus-circle" },
};

/** Role names as the design writes them. */
export const ROLE_LABEL: Record<Role, string> = {
  OWNER: "Farm Owner",
  WORKER: "Farm Worker",
  VETERINARIAN: "Veterinarian",
};

export const SEX_LABEL: Record<PigSex, string> = { MALE: "Male", FEMALE: "Female" };

export function initials(firstName: string, lastName: string): string {
  return `${firstName.trim()[0] ?? ""}${lastName.trim()[0] ?? ""}`.toUpperCase() || "?";
}
