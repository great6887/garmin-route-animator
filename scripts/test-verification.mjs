#!/usr/bin/env node
/**
 * Fixture tests for the photo audit gate and rendered-pixel alignment checker.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { validatePhotoAudit } from "./audit-invariants.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const RENDER = path.join(__dirname, "render.mjs");
const VERIFY = path.join(__dirname, "verify-alignment.mjs");

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function runNode(args) {
  return spawnSync(process.execPath, args, { encoding: "utf8" });
}

function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function passingAudit() {
  return {
    done: true,
    photosEnabled: true,
    photoAuditSkipped: false,
    photosProvided: 1,
    photosPlaced: 1,
    W: 720,
    H: 1280,
    schedule: [
      {
        card: 1,
        photoIndex: 40,
        triggerIndex: 40.2,
        triggerGePhoto: true,
        photoDay: 1,
        startDay: 1,
        endDay: 1,
        start: 0.3,
        end: 1.7,
        duration: 1.4,
      },
    ],
    cards: {
      1: {
        card: 1,
        photoIndex: 40,
        triggerIndex: 40.2,
        triggerGePhoto: true,
        photoDay: 1,
        clampedFrames: 0,
        overlapFrames: 0,
        hudOverlapFrames: 0,
        dayMismatchFrames: 0,
        anchor_to_route_px: 0.4,
        anchor_to_route_mean_px: 0.1,
        cardX: 36,
        cardY: 230,
        cardW: 280,
        cardH: 220,
        anchors: {
          head: { t: 0.55, x: 360, y: 640 },
          mid: { t: 1.0, x: 360, y: 640 },
          tail: { t: 1.25, x: 360, y: 640 },
        },
      },
    },
  };
}

function failingAudit() {
  const audit = passingAudit();
  audit.cards[1].overlapFrames = 3;
  audit.cards[1].anchor_to_route_px = 28.5;
  audit.cards[1].anchor_to_route_mean_px = 19.2;
  audit.schedule[0].triggerIndex = 12;
  audit.schedule[0].triggerGePhoto = false;
  audit.cards[1].triggerIndex = 12;
  audit.cards[1].triggerGePhoto = false;
  return audit;
}

function noPhotoAudit() {
  return {
    done: true,
    photosEnabled: false,
    photoAuditSkipped: true,
    photosProvided: 0,
    photosPlaced: 0,
    schedule: [],
    cards: {},
  };
}

function makeVideo(outPath, pinY) {
  // Dark satellite-like background, orange route, orange pin with white core.
  const pinX = 360;
  const vf = [
    `drawbox=x=80:y=636:w=560:h=8:color=0xFF6A2B:t=fill`,
    `drawbox=x=${pinX - 8}:y=${pinY - 8}:w=16:h=16:color=0xFF6A2B:t=fill`,
    `drawbox=x=${pinX - 3}:y=${pinY - 3}:w=6:h=6:color=white:t=fill`,
  ].join(",");
  execFileSync("ffmpeg", [
    "-y", "-v", "error",
    "-f", "lavfi",
    "-i", "color=c=0x1b241c:s=720x1280:d=2:r=30",
    "-vf", vf,
    "-c:v", "libx264",
    "-pix_fmt", "yuv420p",
    "-movflags", "+faststart",
    outPath,
  ]);
}

function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "garmin-align-"));
  const results = [];

  const passAuditPath = path.join(tmp, "audit-pass.json");
  const failAuditPath = path.join(tmp, "audit-fail.json");
  const noneAuditPath = path.join(tmp, "audit-none.json");
  writeJson(passAuditPath, passingAudit());
  writeJson(failAuditPath, failingAudit());
  writeJson(noneAuditPath, noPhotoAudit());

  const unitPass = validatePhotoAudit(passingAudit(), { photosProvided: 1 });
  assert(unitPass.ok, `unit PASS audit failed: ${unitPass.violations.join("; ")}`);
  const unitFail = validatePhotoAudit(failingAudit(), { photosProvided: 1 });
  assert(!unitFail.ok, "unit FAIL audit unexpectedly passed");
  const unitNone = validatePhotoAudit(noPhotoAudit(), { photosProvided: 0 });
  assert(unitNone.ok && unitNone.skipped, "unit no-photo audit did not skip/pass");
  results.push("audit-invariants unit PASS/FAIL/no-photo");

  const gatePass = runNode([RENDER, "--check-audit", passAuditPath, "--photos-provided", "1"]);
  assert(gatePass.status === 0, `render.mjs PASS gate exited ${gatePass.status}: ${gatePass.stdout}\n${gatePass.stderr}`);
  assert(/result: PASS/.test(gatePass.stdout), "render.mjs PASS gate did not print PASS");
  results.push("render.mjs --check-audit PASS");

  const gateFail = runNode([RENDER, "--check-audit", failAuditPath, "--photos-provided", "1"]);
  assert(gateFail.status !== 0, "render.mjs FAIL gate exited 0");
  assert(/result: FAIL/.test(gateFail.stdout), "render.mjs FAIL gate did not print FAIL");
  results.push("render.mjs --check-audit FAIL (non-zero)");

  const gateAllow = runNode([
    RENDER, "--check-audit", failAuditPath, "--photos-provided", "1", "--allow-audit-fail",
  ]);
  assert(gateAllow.status === 0, `render.mjs --allow-audit-fail exited ${gateAllow.status}`);
  results.push("render.mjs --allow-audit-fail continues");

  const gateNone = runNode([RENDER, "--check-audit", noneAuditPath, "--photos-provided", "0"]);
  assert(gateNone.status === 0, `render.mjs no-photo gate exited ${gateNone.status}: ${gateNone.stderr}`);
  assert(/no-photo/.test(gateNone.stdout), "render.mjs no-photo gate did not report no-photo mode");
  results.push("render.mjs --check-audit no-photo PASS");

  const passVideo = path.join(tmp, "pass.mp4");
  const failVideo = path.join(tmp, "fail.mp4");
  makeVideo(passVideo, 640);
  makeVideo(failVideo, 580);

  const passOut = path.join(tmp, "verify-pass");
  const verifyPass = runNode([VERIFY, "--video", passVideo, "--audit", passAuditPath, "--out-dir", passOut]);
  assert(verifyPass.status === 0, `verify-alignment PASS exited ${verifyPass.status}: ${verifyPass.stdout}\n${verifyPass.stderr}`);
  const passSheet = path.join(passOut, "pin-closeups.png");
  assert(fs.existsSync(passSheet) && fs.statSync(passSheet).size > 1000, "PASS run did not write pin-closeups.png");
  results.push("verify-alignment PASS + pin-closeups.png");

  const failAuditForVideo = passingAudit();
  failAuditForVideo.cards[1].anchors = {
    head: { t: 0.55, x: 360, y: 580 },
    mid: { t: 1.0, x: 360, y: 580 },
    tail: { t: 1.25, x: 360, y: 580 },
  };
  const failAuditVideoPath = path.join(tmp, "audit-fail-video.json");
  writeJson(failAuditVideoPath, failAuditForVideo);
  const failOut = path.join(tmp, "verify-fail");
  const verifyFail = runNode([VERIFY, "--video", failVideo, "--audit", failAuditVideoPath, "--out-dir", failOut]);
  assert(verifyFail.status !== 0, `verify-alignment FAIL exited 0: ${verifyFail.stdout}`);
  assert(fs.existsSync(path.join(failOut, "pin-closeups.png")), "FAIL run did not write pin-closeups.png");
  results.push("verify-alignment FAIL (non-zero) + pin-closeups.png");

  const noneOut = path.join(tmp, "verify-none");
  const verifyNone = runNode([VERIFY, "--video", passVideo, "--audit", noneAuditPath, "--out-dir", noneOut]);
  assert(verifyNone.status === 0, `verify-alignment no-photo exited ${verifyNone.status}: ${verifyNone.stderr}`);
  assert(/no-photo mode/i.test(verifyNone.stdout), "verify-alignment no-photo did not print skip message");
  results.push("verify-alignment no-photo PASS");

  console.log("All verification fixture tests passed:");
  for (const line of results) console.log(`  - ${line}`);
  console.log(`artifacts: ${tmp}`);
}

try {
  main();
} catch (err) {
  console.error(`[test-verification] ${err?.stack || err}`);
  process.exit(1);
}
