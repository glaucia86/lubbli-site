export const localized: Record<string, 'pt-BR' | 'es'> = { 'pt-br': 'pt-BR', es: 'es' } as const
export type Route = { params: Promise<{ lang: string }> }
