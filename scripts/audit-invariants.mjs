#!/usr/bin/env node
/**
 * Shared photo-card audit invariants for render.mjs and tests.
 *
 * Thresholds come from web-app/assets/lengths-6MX4dZLP.js:
 * - _snapToRoutePx snaps the pin at most 4 px onto a nearby route pixel
 * - _measureAnchorToRoutePx then records per-card max (anchor_to_route_px)
 *   and mean (anchor_to_route_mean_px)
 * A correctly projected pin therefore lands at ~0 px after snap. Real 3D
 * curves stay inside the 4 px snap window; 15–40 px detachment cannot.
 */

export const ANCHOR_MAX_PX = 8;
export const ANCHOR_MEAN_PX = 2;

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function cardEntries(audit) {
  const cards = audit?.cards;
  if (!cards || typeof cards !== "object") return [];
  return Object.keys(cards)
    .map((key) => ({ key, card: cards[key] }))
    .sort((a, b) => Number(a.card?.card ?? a.key) - Number(b.card?.card ?? b.key));
}

export function isNoPhotoAudit(audit, photosProvided = 0) {
  if (photosProvided > 0) return false;
  if (!audit) return true;
  if (audit.photosEnabled === false) return true;
  if (audit.photoAuditSkipped === true) return true;
  const schedule = Array.isArray(audit.schedule) ? audit.schedule : [];
  const cards = cardEntries(audit);
  return schedule.length === 0 && cards.length === 0;
}

export function validatePhotoAudit(audit, { photosProvided = 0 } = {}) {
  const violations = [];
  const notes = [];

  if (!audit || typeof audit !== "object") {
    return {
      ok: false,
      skipped: false,
      photosProvided,
      cardCount: 0,
      violations: ["audit.json is missing or is not an object"],
      notes,
    };
  }

  if (isNoPhotoAudit(audit, photosProvided)) {
    notes.push("no-photo mode: photo-card invariants skipped");
    return {
      ok: true,
      skipped: true,
      photosProvided,
      cardCount: 0,
      violations,
      notes,
    };
  }

  if (audit.photosEnabled === false) {
    violations.push("photos were provided but audit.photosEnabled is false");
  }
  if (audit.photoAuditSkipped === true) {
    violations.push("photos were provided but audit.photoAuditSkipped is true");
  }

  const schedule = Array.isArray(audit.schedule) ? audit.schedule : [];
  const cards = cardEntries(audit);
  const cardsComplete = cards.length > 0 && cards.every(({ card }) => Number(card?.totalFrames) > 0);
  if (audit.done !== true && !cardsComplete) violations.push("audit.done is not true");

  if (photosProvided > 0 && schedule.length !== photosProvided) {
    violations.push(
      `100% of photos must be placed/shown: ${schedule.length} of ${photosProvided} photos are in the audit schedule`,
    );
  }
  if (schedule.length === 0) {
    violations.push("photo mode produced an empty audit schedule");
  }
  if (cards.length !== schedule.length) {
    violations.push(
      `audit cards (${cards.length}) do not match schedule entries (${schedule.length})`,
    );
  }

  for (const item of schedule) {
    const cardNo = item?.card ?? "?";
    const photoIndex = num(item?.photoIndex);
    const triggerIndex = num(item?.triggerIndex);
    if (photoIndex == null || triggerIndex == null) {
      violations.push(`card ${cardNo}: missing photoIndex/triggerIndex`);
      continue;
    }
    if (!(triggerIndex >= photoIndex) || item.triggerGePhoto === false) {
      violations.push(
        `card ${cardNo}: triggerIndex ${triggerIndex} < photoIndex ${photoIndex} (forward-only trigger failed)`,
      );
    }
    if (
      item.startDay != null &&
      item.endDay != null &&
      item.photoDay != null &&
      !(item.startDay === item.photoDay && item.endDay === item.photoDay)
    ) {
      violations.push(
        `card ${cardNo}: schedule day span ${item.startDay}–${item.endDay} does not stay on photoDay ${item.photoDay}`,
      );
    }
  }

  for (const { key, card } of cards) {
    const cardNo = card?.card ?? key;
    if (!card || typeof card !== "object") {
      violations.push(`card ${cardNo}: missing card metrics`);
      continue;
    }

    const photoIndex = num(card.photoIndex);
    const triggerIndex = num(card.triggerIndex);
    if (photoIndex == null || triggerIndex == null) {
      violations.push(`card ${cardNo}: missing photoIndex/triggerIndex`);
    } else if (!(triggerIndex >= photoIndex) || card.triggerGePhoto === false) {
      violations.push(
        `card ${cardNo}: triggerIndex ${triggerIndex} < photoIndex ${photoIndex}`,
      );
    }

    for (const field of [
      "clampedFrames",
      "overlapFrames",
      "hudOverlapFrames",
      "dayMismatchFrames",
    ]) {
      const value = num(card[field]);
      if (value == null) violations.push(`card ${cardNo}: missing ${field}`);
      else if (value !== 0) violations.push(`card ${cardNo}: ${field} === ${value} (expected 0)`);
    }

    const maxPx = num(card.anchor_to_route_px);
    const meanPx = num(card.anchor_to_route_mean_px);
    if (maxPx == null) {
      violations.push(`card ${cardNo}: missing anchor_to_route_px`);
    } else if (maxPx > ANCHOR_MAX_PX) {
      violations.push(
        `card ${cardNo}: anchor_to_route_px ${maxPx} > ${ANCHOR_MAX_PX} (leader-line pin detached from the 3D route)`,
      );
    }
    if (meanPx == null) {
      violations.push(`card ${cardNo}: missing anchor_to_route_mean_px`);
    } else if (meanPx > ANCHOR_MEAN_PX) {
      violations.push(
        `card ${cardNo}: anchor_to_route_mean_px ${meanPx} > ${ANCHOR_MEAN_PX}`,
      );
    }
  }

  return {
    ok: violations.length === 0,
    skipped: false,
    photosProvided,
    cardCount: cards.length,
    violations,
    notes,
  };
}

export function formatAuditSummary(result, { auditPath = null } = {}) {
  const lines = [];
  lines.push("======== PHOTO AUDIT GATE ========");
  if (auditPath) lines.push(`audit: ${auditPath}`);
  if (result.skipped) {
    lines.push("mode: no-photo");
    lines.push("result: PASS");
    for (const note of result.notes) lines.push(`note: ${note}`);
    lines.push("=================================");
    return lines.join("\n");
  }
  lines.push(`mode: photos (${result.cardCount} card(s), provided=${result.photosProvided})`);
  lines.push(`thresholds: anchor_to_route_px <= ${ANCHOR_MAX_PX}, anchor_to_route_mean_px <= ${ANCHOR_MEAN_PX}`);
  if (result.ok) {
    lines.push("result: PASS");
    lines.push("invariants: 100% placed, triggerIndex >= photoIndex, clamped/overlap/hud/day = 0, leader-line within snap bounds");
  } else {
    lines.push("result: FAIL");
    for (const v of result.violations) lines.push(`  - ${v}`);
  }
  lines.push("=================================");
  return lines.join("\n");
}

export function enforceAuditGate(audit, { photosProvided = 0, allowFail = false, auditPath = null } = {}) {
  const result = validatePhotoAudit(audit, { photosProvided });
  const summary = formatAuditSummary(result, { auditPath });
  console.log(summary);
  if (!result.ok && !allowFail) {
    const err = new Error(`Photo audit gate failed with ${result.violations.length} violation(s)`);
    err.auditResult = result;
    throw err;
  }
  if (!result.ok && allowFail) {
    console.warn("[audit] --allow-audit-fail set; continuing despite audit violations.");
  }
  return result;
}
