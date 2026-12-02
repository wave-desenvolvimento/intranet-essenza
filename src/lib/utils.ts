import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isAssetVisible(a: { published_at?: string | null; expires_at?: string | null }): boolean {
  const now = new Date();
  if (a.published_at && new Date(a.published_at) > now) return false;
  if (a.expires_at && new Date(a.expires_at) <= now) return false;
  return true;
}

export function getAssetScheduleStatus(a: { published_at?: string | null; expires_at?: string | null }): "visible" | "scheduled" | "expired" {
  const now = new Date();
  if (a.published_at && new Date(a.published_at) > now) return "scheduled";
  if (a.expires_at && new Date(a.expires_at) <= now) return "expired";
  return "visible";
}

// Aplica um padrão com "#" no lugar dos dígitos; para ao acabar os dígitos digitados.
function applyPattern(digits: string, pattern: string): string {
  let out = "";
  let i = 0;
  for (const ch of pattern) {
    if (i >= digits.length) break;
    out += ch === "#" ? digits[i++] : ch;
  }
  return out;
}

const onlyDigits = (v: string) => v.replace(/\D/g, "");

export const maskCnpj = (v: string) => applyPattern(onlyDigits(v).slice(0, 14), "##.###.###/####-##");

export const maskCep = (v: string) => applyPattern(onlyDigits(v).slice(0, 8), "#####-###");

export function maskPhone(v: string): string {
  let d = onlyDigits(v).replace(/^0+/, "");
  const ddi = d.length > 11 && d.startsWith("55");
  if (ddi) d = d.slice(2);
  d = d.slice(0, 11);
  const local = applyPattern(d, d.length > 10 ? "(##) #####-####" : "(##) ####-####");
  return ddi ? `+55 ${local}` : local;
}

// shortcut: máscara de IE só para as UFs com franquias hoje (+MG); demais UFs ficam como digitado.
const IE_PATTERNS: Record<string, string> = {
  RS: "###/#######",
  SC: "###.###.###",
  SP: "###.###.###.###",
  PR: "########-##",
  MG: "###.###.###/####",
};

export function maskIe(v: string, uf: string): string {
  if (/[a-z]/i.test(v)) return v.toUpperCase(); // permite "ISENTO"
  const pattern = IE_PATTERNS[uf.trim().toUpperCase()];
  const d = onlyDigits(v);
  return pattern ? applyPattern(d.slice(0, pattern.split("#").length - 1), pattern) : v;
}
