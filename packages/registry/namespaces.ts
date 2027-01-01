/** The fixed list. Add one deliberately: every ID that starts with it is permanent. */
export const namespaces = {
  bidi: 'Mixed-direction text',
  layout: 'Layout and icons',
  script: 'Fonts and letters',
  i18n: 'Dates, numbers and formats',
  l10n: 'Translation',
  identity: 'Names and facts about people',
  a11y: 'Accessibility',
  ai: 'AI chats and coding agents',
}
export type Namespace = keyof typeof namespaces

/** A module is a set of namespaces that one tool or site serves. */
export const modules = {
  rtl: ['bidi', 'layout', 'script', 'ai'],
} satisfies Record<string, Namespace[]>
