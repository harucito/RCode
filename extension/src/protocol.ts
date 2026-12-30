export const PROTOCOL_VERSION = 1;

/** Parses one engine response and rejects unknown protocol versions. */
export function parseResponse(json: string): Record<string, unknown> {
  const value: unknown = JSON.parse(json);
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The engine response is not a JSON object.");
  }
  const response = value as Record<string, unknown>;
  if (response.protocol !== PROTOCOL_VERSION) {
    throw new Error(`Unsupported protocol: ${String(response.protocol)}`);
  }
  return response;
}
