import type { NextConfig } from "next";

// NO rewrites. NO redirects. NO catch-all routes.
// The absence of routing tricks is the 404 configuration:
// unmatched routes render app/not-found.tsx with a true HTTP 404.
const nextConfig: NextConfig = {};

export default nextConfig;
