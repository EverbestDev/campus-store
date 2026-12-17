import type { IncomingMessage, RequestListener, ServerResponse } from "node:http";
import { createRateLimiter } from "../src/lib/rate-limit.ts";
import { formsPerMinute, requestsPerMinute, useHttps } from "./config.ts";

const MINUTE_MS = 60 * 1000;
const requests = createRateLimiter(requestsPerMinute, MINUTE_MS);
const forms = createRateLimiter(formsPerMinute, MINUTE_MS);

function isAllowed(request: IncomingMessage, device: string): boolean {
  if (!requests.allow(device)) return false;
  return request.method !== "POST" || forms.allow(device);
}

function refuse(request: IncomingMessage, response: ServerResponse) {
  request.resume();
  response.writeHead(429, { "Content-Type": "text/plain; charset=utf-8", "Retry-After": "60" });
  response.end("Too many requests from this device. Wait one minute and try again.");
}

export function guard(handle: RequestListener): RequestListener {
  return (request, response) => {
    const device = request.socket.remoteAddress ?? "";
    if (!isAllowed(request, device)) return refuse(request, response);
    request.headers["x-forwarded-for"] = device;
    request.headers["x-forwarded-proto"] = useHttps ? "https" : "http";
    handle(request, response);
  };
}
