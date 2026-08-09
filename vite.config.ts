import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Bind to the IPv4 wildcard so the port is discoverable by the
    // Cloud Agent port-forwarder. `host: true` binds IPv6-only (`::`),
    // which the forwarder does not attach to, causing ERR_CONNECTION_REFUSED
    // in the browser even though the server is up.
    host: '0.0.0.0',
    port: 5173,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    css: true,
  },
});
