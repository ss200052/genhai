/** Browser plugin contributing the Session Inspector Log sidebar tab. */

import type { Context } from '@ss200052/cordis'
import type {} from '@ss200052/genhai-client-locale/client'
import type {} from '@ss200052/genhai-client-ui-sidebar-right/client'
import { en, ja, es, fr, de, ru, pt, NS, zh } from './locales.ts'
import { registerInspectorTab } from './views/index.ts'

/** Services required to register the localized Session-bound sidebar tab; `uiResponsive` owns the view's `useMediaQuery` prop. */
export const inject = ['slots', 'locale', 'sessions', 'uiSession', 'uiConversation', 'sidebarRightTabs', 'uiResponsive']

/**
 * Register the Inspector tab for this plugin's lifetime.
 * @param ctx - Client plugin context owning the dictionaries and registrations.
 */
export function apply(ctx: Context): void {
  ctx.effect(() => ctx.locale.register(NS, { en, zh, ja, es, fr, de, ru, pt }), 'session-inspector: dictionaries')
  registerInspectorTab(ctx)
}
