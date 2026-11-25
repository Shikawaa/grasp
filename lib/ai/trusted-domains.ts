export const trustedDomains = [
  "unesco.org", "bnf.fr", "britishmuseum.org", "metmuseum.org", "pure.manchester.ac.uk",
  "banque-france.fr", "cnrs.fr", "inserm.fr", "who.int", "nasa.gov", "esa.int", "nist.gov",
  "insee.fr", "journals.plos.org",
] as const;

export function trustedSourceUrl(value: string): URL | null {
  if (!URL.canParse(value)) return null;
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port) return null;
  if (!trustedDomains.some((domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`))) return null;
  url.hash = "";
  return url;
}
