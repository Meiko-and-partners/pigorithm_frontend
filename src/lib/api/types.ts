/**
 * Request and response contracts of the Pigorithm NestJS API (`/api/v1`),
 * mirrored from the backend DTOs. Dates arrive as ISO-8601 strings.
 */

export type Role = "OWNER" | "WORKER" | "VETERINARIAN";
export type UserStatus = "ACTIVE" | "INACTIVE";
export type FarmStatus = "ACTIVE" | "INACTIVE";
export type MembershipStatus = "ACTIVE" | "INACTIVE";
export type GatewayStatus = "ACTIVE" | "INACTIVE" | "OFFLINE";
export type CollarStatus = "ACTIVE" | "INACTIVE" | "OFFLINE";
/** Computed by the backend from the device's last report (DEVICE_THRESHOLD_M, in minutes). */
export type DevicePresence = "ONLINE" | "OFFLINE";
export type PigStatus = "ACTIVE" | "SOLD" | "DECEASED";
export type PigSex = "MALE" | "FEMALE";

/** Error envelope produced by the backend's AllExceptionsFilter. */
export interface ApiErrorBody {
  statusCode: number;
  timestamp: string;
  path: string;
  /** A message, or a list of validation messages for 400 responses. */
  message: string | string[];
}

// ---- auth -----------------------------------------------------------------

/** POST /auth/register */
export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  /** 8–128 characters. */
  password: string;
  phoneNumber?: string;
}

/** POST /auth/login */
export interface LoginRequest {
  email: string;
  password: string;
}

/** POST /auth/login and POST /auth/refresh */
export interface AuthTokensResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
}

/** GET /auth/me, POST /auth/register, GET /users */
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  status: UserStatus;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// ---- farms and memberships ------------------------------------------------

/** POST /farms (the caller becomes the farm's ACTIVE OWNER) */
export interface CreateFarmRequest {
  name: string;
  location?: string;
  address?: string;
  phoneNumber?: string;
  email?: string;
}

/** GET /farms (farms where the caller has an ACTIVE membership) */
export interface Farm {
  id: string;
  farmCode: string;
  name: string;
  location: string | null;
  address: string | null;
  phoneNumber: string | null;
  email: string | null;
  status: FarmStatus;
  createdAt: string;
  updatedAt: string;
}

/** GET /memberships (own memberships, plus all memberships of farms the caller owns) */
export interface Membership {
  id: string;
  userId: string;
  farmId: string;
  role: Role;
  status: MembershipStatus;
  createdAt: string;
  updatedAt: string;
}

// ---- livestock and devices (farm-scoped) ----------------------------------

/** GET /farms/:farmId/pigs */
export interface Pig {
  id: string;
  farmId: string;
  /** Hardware-supplied identifier, unique within the farm. */
  pigTag: string;
  name: string | null;
  breed: string | null;
  sex: PigSex | null;
  dateOfBirth: string | null;
  /** Kilograms. */
  weight: number | null;
  status: PigStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

/** GET /farms/:farmId/collars */
export interface Collar {
  id: string;
  gatewayId: string;
  collarCode: string;
  serialNumber: string | null;
  firmwareVersion: string | null;
  hardwareVersion: string | null;
  status: CollarStatus;
  manufacturedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Device label as reported by the gateway. */
  label: string | null;
  /** Server time the gateway last reported this collar. */
  lastReportedAt: string | null;
  batteryUpdatedAt: string | null;
  presence: DevicePresence;
}

/** GET /farms/:farmId/environment-modules[/:id] (read-only; label and location come from the gateway) */
export interface EnvironmentModule {
  id: string;
  farmId: string;
  gatewayId: string;
  deviceUid: string;
  moduleCode: string;
  label: string | null;
  location: string | null;
  firmwareVersion: string | null;
  batteryUpdatedAt: string | null;
  /** Sync time (gateway clock) of the last batch that reported this module. */
  lastReportedAt: string;
  createdAt: string;
  updatedAt: string;
  presence: DevicePresence;
}

/** GET /farms/:farmId/gateways */
export interface Gateway {
  id: string;
  farmId: string;
  /** Public gateway identifier issued by the backend at registration. Collar.gatewayId refers to Gateway.id, not this. */
  gatewayId: string;
  gatewayCode: string;
  serialNumber: string | null;
  firmwareVersion: string | null;
  status: GatewayStatus;
  lastSeenAt: string | null;
  createdAt: string;
  updatedAt: string;
  installId: string | null;
  localFarmId: string | null;
  farmName: string | null;
  gatewayVersion: string | null;
  reportedSchemaVersion: string | null;
  hardwareModel: string | null;
  hardwareSerial: string | null;
  timezone: string | null;
  reportedCollarCount: number | null;
  reportedEnvironmentModuleCount: number | null;
  reportedRegisteredAt: string | null;
  lastRegisteredAt: string | null;
  /** Server time of the last accepted sync. */
  lastSyncAt: string | null;
  presence: DevicePresence;
}

/** GET /farms/:farmId/collar-assignments/pig/:pigId/current (gateway-reported assignment) */
export interface CollarAssignment {
  id: string;
  collarId: string;
  pigId: string | null;
  pigTag: string | null;
  animalName: string | null;
  from: string;
  to: string | null;
}

/** GET /farms/:farmId/api-keys (OWNER only; the backend lists only non-revoked keys) */
export interface ApiKey {
  id: string;
  name: string;
  /** Public prefix of the key (the part before "_"). */
  identifier: string;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

/** POST /farms/:farmId/api-keys — the only response that ever contains the full key. */
export interface CreatedApiKey {
  id: string;
  name: string;
  plainKey: string;
  createdAt: string;
}
