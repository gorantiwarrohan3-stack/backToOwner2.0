'use strict';

/**
 * Brand fills — plain JS so app.config.ts can import without a TS loader.
 * Keep hex values here; colors.ts re-exports `brand` for the rest of the app.
 */
const brand = Object.freeze({
  crimson: '#AC2B37',
  crimsonInk: '#7E1F28',
  found: '#146C5E',
  lost: '#F2A93B',
  lostText: '#8A5E10',
  safeZone: '#3550A0',
  aiViolet: '#6A4BC4',
});

module.exports = { brand };
