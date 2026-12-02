export const DAILY_GOAL = 25
export const STATE_ID = "outreach-state-v1"
export const LOCK_ID = 269101028
export const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
export const excludedBrand = /gracie|\bgb\b|alliance|checkmat|nova uniao|gf ?team|guigo|de la riva|\batos\b|zr ?team|team nogueira|brazilian top team|\bbtt\b|b9|barbosa|zenith|galeb brothers|soul fighters|ribeiro jiu|rmnu|g13|infight|raiz jiu|dream art/i
export interface Prospect {
  nome: string; email: string; cidade: string; estado: string; populacao: number;
  populationSource: string; source: string; checkedAt: string; independent: boolean;
  qualification: string; personalization?: string; personalizationSource?: string;
  personalizedQuestion?: string; additionalSources?: string[]; disabledReason?: string;
}
export function qualified(a: Prospect, now = Date.now()) {
  const age = now - Date.parse(`${a.checkedAt}T12:00:00Z`)
  const source = (() => { try { return new URL(a.source) } catch { return null } })()
  const host = source?.hostname.toLowerCase() || ""
  const cbjjeProfile = /(^|\.)bjj\.international$/.test(host) && /^\/academies\/[^/]+/.test(source?.pathname || "") &&
    /Perfil público individual da CBJJE/.test(a.qualification) && a.personalizationSource === a.source &&
    !!a.personalization && !!a.personalizedQuestion
  const cbjjpIndividualRegistry = /(^|\.)cbjjp\.com$/.test(host) && source?.pathname === "/school-registered-2023" &&
    /Escola de marca própria e contato comercial no registro público CBJJP/.test(a.qualification)
  const fbjjmmaAcademy = host === "fbjjmma.com.br" && source?.pathname === "/filiacao/academias" &&
    /Academia local com email comercial publicado na lista oficial de filiadas da FBJJMMA/.test(a.qualification)
  const fbjjmmaProject = host === "fbjjmma.com.br" && source?.pathname === "/filiacao/projetos-sociais" &&
    /Projeto social de Jiu-Jitsu com contato publicado na lista oficial da FBJJMMA/.test(a.qualification)
  const fbjjmmaSourceAllowed = (fbjjmmaAcademy || fbjjmmaProject) &&
    a.personalizationSource === a.source && !!a.personalization && !!a.personalizedQuestion
  const disallowedFederationSource = /(^|\.)cbjjp\.com$/.test(host) && !cbjjpIndividualRegistry ||
    host === "fbjjmma.com.br" && !fbjjmmaSourceAllowed ||
    /(^|\.)bjj\.international$/.test(host) && !cbjjeProfile
  return a.estado === "MG" && a.independent && !disallowedFederationSource && !a.disabledReason && age > -86400000 && age < 30 * 86400000 && a.populacao > 0 && a.populacao < 500000 &&
    a.source.startsWith("https://") && /^https:\/\/(www\.|servicodados\.)?ibge\.gov\.br\//.test(a.populationSource) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email) && !excludedBrand.test(normalize(a.nome))
}
export function brasiliaDay(now = new Date()) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now)
  return { day, start: new Date(`${day}T00:00:00-03:00`) }
}
