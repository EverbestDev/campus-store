import type { RequestListener } from "node:http";
import { httpsPort } from "./config.ts";

export const redirectToHttps: RequestListener = (request, response) => {
  const address = request.socket.localAddress?.replace("::ffff:", "") ?? "localhost";
  response.writeHead(307, { Location: `https://${address}:${httpsPort}${request.url ?? "/"}` });
  response.end();
};
