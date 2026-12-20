import type { NextConfig } from "next";

// Cache Components is off on purpose: every page reads the session cookie and
// live booking/capacity data, so plain dynamic rendering is the simplest correct model.
const nextConfig: NextConfig = {};

export default nextConfig;
