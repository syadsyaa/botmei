export function randomItem<T>(items: readonly T[]): T | undefined {
    return items[Math.floor(Math.random() * items.length)];
}

export function extractMentions(text: string): string[] {
    return Array.from(text.matchAll(/@(\d{5,16})(?!\d)/g), match => match[1] + '@s.whatsapp.net');
}
