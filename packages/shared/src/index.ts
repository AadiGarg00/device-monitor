export type DeviceOs = "android" | "ios" | "windows";

export interface Device {
  id: string;
  name: string;
  os: DeviceOs;
  model: string;
  lastSeenAt: string | null;
}