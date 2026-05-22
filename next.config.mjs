import { withSentryConfig } from "@sentry/nextjs";

/** @type {import('next').NextConfig} */
const config = { reactStrictMode: true };

export default withSentryConfig(config, {
  org: "pangera",
  project: "pangera-os",
  silent: true,
  widenClientFileUpload: true,
  hideSourceMaps: true,
  disableLogger: true,
  automaticVercelMonitors: false,
});
