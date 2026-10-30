import { createFileRoute } from "@tanstack/react-router";
import { getBridgeHttpHandler } from "../../../../../bridge/runtime.js";

export const Route = createFileRoute("/api/v1/session/qr/begin")({
  server: {
    handlers: {
      // Preserve method denial in the policy layer instead of falling into page rendering.
      ANY: async ({ request }) => (await getBridgeHttpHandler())(request, "session.qr.begin"),
    },
  },
});
