type GenerateParams = {
  hour: number
  period: string
  restrictions: string[]
  excludeNames: string[]
}

const STYLE = ['Herbed', 'Roasted', 'Seared', 'Steamed', 'Crispy', 'Light', 'Warm']
const BASE: Record<string, { names: string[]; desc: string }[]> = {
  Breakfast: [
    { names: ['oat skillet', 'egg wrap', 'yogurt cup'], desc: 'Balanced morning plate' },
    { names: ['toast stack', 'fruit plate', 'protein bowl'], desc: 'Quick, satisfying start' },
  ],
  Lunch: [
    { names: ['grain bowl', 'power salad', 'wrap box'], desc: 'Midday fuel, easy prep' },
    { names: ['soup & side', 'bento box', 'market plate'], desc: 'Fresh, light lunch' },
  ],
  Dinner: [
    { names: ['sheet-pan dinner', 'stir-fry plate', 'roast & greens'], desc: 'Simple evening meal' },
    { names: ['bowl night', 'skillet supper', 'plate & veg'], desc: 'Comforting, unfussy' },
  ],
  Snack: [
    { names: ['protein bite', 'crunch cup', 'mini bowl'], desc: 'Small bite between meals' },
    { names: ['trail cup', 'dip & veg', 'smoothie cup'], desc: 'Light, grab-and-go' },
  ],
  Brunch: [
    { names: ['brunch plate', 'savory bowl', 'late-morning spread'], desc: 'Relaxed weekend-style' },
  ],
  'Pre-dinner': [
    { names: ['small plate', 'tasting trio', 'appetizer bowl'], desc: 'Light bite before dinner' },
  ],
}

function pickPeriodKey(period: string): string {
  if (period in BASE) return period
  if (period.toLowerCase().includes('snack')) return 'Snack'
  if (period.toLowerCase().includes('breakfast')) return 'Breakfast'
  if (period.toLowerCase().includes('lunch')) return 'Lunch'
  if (period.toLowerCase().includes('dinner')) return 'Dinner'
  return 'Snack'
}

function buildName(
  period: string,
  restrictions: string[],
  exclude: Set<string>,
): { name: string; description: string } {
  const key = pickPeriodKey(period)
  const options = BASE[key] ?? BASE.Snack
  for (let attempt = 0; attempt < 24; attempt++) {
    const style = STYLE[Math.floor(Math.random() * STYLE.length)]
    const group = options[Math.floor(Math.random() * options.length)]
    const base = group.names[Math.floor(Math.random() * group.names.length)]
    const name = `${style} ${base}`
    if (!exclude.has(name.toLowerCase())) {
      const dietNote =
        restrictions.length > 0
          ? ` (${restrictions.join(', ').toLowerCase()}-friendly)`
          : ''
      return {
        name,
        description: `${group.desc}${dietNote}`,
      }
    }
  }
  return {
    name: `Fresh ${period.toLowerCase()} idea`,
    description: 'AI-suggested option for this hour',
  }
}

export async function generateSuggestion(
  params: GenerateParams,
): Promise<{ name: string; description: string }> {
  const exclude = new Set(params.excludeNames.map((n) => n.toLowerCase()))
  await new Promise((r) => setTimeout(r, 350))
  return buildName(params.period, params.restrictions, exclude)
}
