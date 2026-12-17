export const useHttps = !process.argv.includes("--http");
export const httpPort = Number(process.env.PORT ?? 8080);
export const httpsPort = Number(process.env.HTTPS_PORT ?? 8443);
export const requestsPerMinute = Number(process.env.REQUESTS_PER_MINUTE ?? 900);
export const formsPerMinute = Number(process.env.FORMS_PER_MINUTE ?? 120);
