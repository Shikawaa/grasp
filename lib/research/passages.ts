export const minPassageLength = 500;
const maxPassageLength = 1200;

export function splitPassages(text: string, limit = 6): string[] {
  const characters = Array.from(text.normalize("NFC").replace(/^={2,}.*={2,}$/gmu, "").replace(/\s+/gu, " ").trim());
  const passages: string[] = [];

  for (let start = 0; characters.length - start >= minPassageLength && passages.length < limit;) {
    const window = characters.slice(start, start + maxPassageLength).join("");
    const lastSentence = Array.from(window.matchAll(/[.!?] /gu)).at(-1)?.index ?? 0;
    const endOfSentence = Array.from(window.slice(0, lastSentence + 1)).length;
    const endOfWord = Array.from(window.slice(0, Math.max(0, window.lastIndexOf(" ")))).length;
    const cut = characters.length - start <= maxPassageLength ? characters.length - start :
      endOfSentence >= minPassageLength ? endOfSentence : endOfWord >= minPassageLength ? endOfWord : maxPassageLength;
    const passage = characters.slice(start, start + cut).join("").trimEnd();
    if (Array.from(passage).length >= minPassageLength) passages.push(passage);
    start += cut;
    if (characters[start] === " ") start++;
  }

  return passages;
}
