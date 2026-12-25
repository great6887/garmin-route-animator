/**
 * Polling helpers for --audit-only so a stalled map setup cannot wait silently.
 */

export function resolveAuditTimeoutS({ cliValue, envValue, fallback = 3300 } = {}) {
  const raw = cliValue ?? envValue ?? fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) {
    throw new Error(`Invalid audit timeout "${raw}"`);
  }
  return n;
}

export function summarizeAuditProgress(snapshot, elapsedS) {
  const stage = snapshot?.setupStage || "unknown";
  const audit = snapshot?.audit;
  const done = Boolean(audit && audit.done);
  const cards = audit?.cards && typeof audit.cards === "object" ? Object.keys(audit.cards).length : 0;
  const photos = audit?.photosEnabled ? "photos" : audit ? "no-photo" : "audit-uninitialized";
  const failed = Array.isArray(snapshot?.failedTiles) ? snapshot.failedTiles.length : 0;
  return `[render +${elapsedS}s] audit-only stage=${stage} ${photos} cards=${cards} done=${done} dem404=${failed}`;
}

export function formatAuditTimeoutDiagnostics({
  timeoutS,
  elapsedS,
  snapshot,
  consoleErrors = [],
  pageErrors = [],
  alerts = [],
}) {
  const lines = [
    `Audit timed out after ${timeoutS}s (elapsed ${elapsedS}s).`,
    `Setup/audit stage: ${snapshot?.setupStage || "unknown"}`,
    `window.__AUDIT__: ${snapshot?.audit ? JSON.stringify({
      done: snapshot.audit.done,
      photosEnabled: snapshot.audit.photosEnabled,
      photoAuditSkipped: snapshot.audit.photoAuditSkipped,
      schedule: Array.isArray(snapshot.audit.schedule) ? snapshot.audit.schedule.length : 0,
      cards: snapshot.audit.cards ? Object.keys(snapshot.audit.cards).length : 0,
    }) : "uninitialized"}`,
  ];
  if (alerts.length) lines.push(`Page alerts: ${alerts.join(" | ")}`);
  const failed = snapshot?.failedTiles || [];
  if (failed.length) {
    lines.push("Failed/404 DEM tiles:");
    for (const url of failed.slice(-12)) lines.push(`  - ${url}`);
  } else {
    lines.push("Failed/404 DEM tiles: none recorded");
  }
  const errors = [...pageErrors, ...consoleErrors].slice(-12);
  if (errors.length) {
    lines.push("Recent console/page errors:");
    for (const err of errors) lines.push(`  - ${err}`);
  } else {
    lines.push("Recent console/page errors: none recorded");
  }
  return lines.join("\n");
}
