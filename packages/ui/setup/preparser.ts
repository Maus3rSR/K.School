function cleanInline(text: string): string {
  return text
    .replace(/`([^`]*)`/g, '$1')
    .replace(/<\/?code[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractObjectives(content: string): string[] {
  const lines = content.split(/\r?\n/)
  const h1 = lines.findIndex((line) => /^#\s+\S/.test(line))
  if (h1 === -1) return []
  const objectives: string[] = []
  for (let i = h1 + 1; i < lines.length; i++) {
    const line = lines[i]
    if (!line.trim()) continue
    const match = line.match(/^-\s+(.+)$/)
    if (!match) break
    objectives.push(cleanInline(match[1]))
  }
  return objectives
}

export default function slidevPreparserSetup() {
  return [
    {
      name: 'k-school:chapter-objectives',
      async transformSlide(content: string, frontmatter: Record<string, any>) {
        if (frontmatter?.layout !== 'chapter') return
        const objectives = extractObjectives(content)
        if (objectives.length) frontmatter.objectives = objectives
      },
    },
  ]
}
