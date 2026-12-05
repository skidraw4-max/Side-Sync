import fs from "fs";
import path from "path";

const root = "src";
const exts = new Set([".tsx", ".ts", ".css"]);

function walk(d, acc = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (e.name === "node_modules") continue;
      walk(p, acc);
    } else if (exts.has(path.extname(e.name))) {
      acc.push(p);
    }
  }
  return acc;
}

function toWinLong(p) {
  const abs = path.resolve(p);
  if (process.platform === "win32" && !abs.startsWith("\\\\?\\")) {
    return "\\\\?\\" + abs;
  }
  return abs;
}

function replaceSolidBgWhite(s) {
  return s.replace(/bg-white(?![\\/A-Za-z0-9_-])/g, "bg-[#1A2B42]");
}

const pairs = [
  ["bg-[#F3F5F8]", "bg-[#0F1A2A]"],
  ["bg-[#f3f5f8]", "bg-[#0F1A2A]"],
  ["text-[#14263D]", "text-[#F3F5F8]"],
  ["text-[#0f2744]", "text-[#F3F5F8]"],
  ["border-slate-200", "border-[#2E425C]"],
  ["border-gray-200", "border-[#2E425C]"],
  ["border-gray-100", "border-[#2E425C]"],
  ["border-slate-100", "border-[#2E425C]/80"],
  ["bg-slate-50", "bg-[#223550]"],
  ["bg-slate-100", "bg-[#223550]"],
  ["bg-gray-50", "bg-[#223550]"],
  ["bg-gray-100", "bg-[#223550]"],
  ["hover:bg-slate-50", "hover:bg-[#223550]"],
  ["hover:bg-gray-50", "hover:bg-[#223550]"],
  ["hover:bg-slate-100", "hover:bg-[#223550]"],
  ["text-slate-900", "text-[#F3F5F8]"],
  ["text-gray-900", "text-[#F3F5F8]"],
  ["text-slate-800", "text-[#E2E8F0]"],
  ["text-gray-800", "text-[#E2E8F0]"],
  ["text-slate-700", "text-slate-300"],
  ["text-gray-700", "text-slate-300"],
  ["text-slate-600", "text-slate-400"],
  ["text-gray-600", "text-slate-400"],
];

let updated = 0;
let failed = 0;
for (const file of walk(root)) {
  const readPath = toWinLong(file);
  let t = fs.readFileSync(readPath, "utf8");
  const o = t;
  for (const [a, b] of pairs) t = t.split(a).join(b);
  t = replaceSolidBgWhite(t);
  if (t === o) continue;
  try {
    fs.writeFileSync(readPath, t);
    updated++;
    console.log(file);
  } catch (err) {
    failed++;
    console.error("FAIL", file, err.message);
  }
}
console.log("updated", updated, "failed", failed);
