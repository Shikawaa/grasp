const commonWords = new Set(
  "about after are aux avec before came change changed chez comment dans des down from how into les leurs made more nous once par plus pour pourquoi quand que qui since take than that the them then their these this those tous une was were what when where which who why will with would you your".split(" "),
);

function topicWords(value: string) {
  const words = value.normalize("NFD").toLowerCase().replace(/\p{M}/gu, "").match(/\p{L}{3,}/gu) ?? [];
  return new Set(words.filter((word) => !commonWords.has(word))
    .map((word) => word.length > 4 ? word.replace(/s$/u, "") : word));
}

export function relatesToTopic(topic: string, title: string, opening: string) {
  const wanted = topicWords(topic);
  if (!wanted.size) return false;
  if (wanted.size === 1) return [...wanted].some((word) => topicWords(title).has(word));
  const present = topicWords(`${title} ${opening.slice(0, 1200)}`);
  const matches = [...wanted].filter((word) => present.has(word)).length;
  return matches >= 2;
}

export function topicLookup(value: string) {
  return [...topicWords(value)].join(" ");
}
