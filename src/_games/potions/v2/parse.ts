import { CardRow } from "@/app/lib/CardRow";
import { parseSheet } from "@/app/lib/ParseSheet";
import { Filterable } from "@/app/lib/Filters"
import { GameVersion } from "@/app/lib/GameVersion";

export interface CardData extends CardRow, Filterable {
  name: string
  type: string
  subType: string
  text: string
  grade: string
  starterDeck: string | undefined
  upgrade1: string
  upgrade2: string
  upgrade3: string
  upgrade4: string
  art: string
}

export interface CardProps {
  data: CardData
  gameVer: GameVersion
}

export async function _parseSheet(csv: string) {
  const cards = await parseSheet<CardData>(csv, (data: CardData) => {
    // Translate from reg link to direct link
    if (data.art.startsWith("http")) {
      data.art = data.art
        .replace("https://drive.google.com/file", "https://lh3.googleusercontent.com")
        .replace("/view?usp=drive_link", "")
    }
    return data
  })

  // Copies share a row after parseSheet expands num. Consume the first list
  // for each name in order, keeping exhausted iterators so later rows don't restart it.
  const remainingCodes = new Map<string, IterableIterator<string>>()
  return cards.map((card): CardData => {
    let codes = remainingCodes.get(card.name)
    if (!codes && card.starterDeck !== undefined) {
      codes = card.starterDeck.split(",").values()
      remainingCodes.set(card.name, codes)
    }
    return { ...card, starterDeck: codes?.next().value }
  })
}
