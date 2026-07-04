/**
 * Barrel export עבור מודול האימות (src/auth) — נקודת כניסה יחידה עבור שאר האפליקציה.
 */
export { AuthProvider, useAuth } from './AuthProvider';
export type { AuthContextValue } from './AuthProvider';

export { AuthGate } from './AuthGate';

export { LinkedProviderModal } from './LinkedProviderModal';

export { diffProviders, syncProfileAfterSignIn } from './profileSync';
export type { ProfileSyncResult } from './profileSync';

export { AuthPage } from '../routes/AuthPage';
