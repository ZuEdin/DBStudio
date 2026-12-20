import React from 'react';

/**
 * Helper to create a typed React.lazy component from a module with named exports.
 * Preserves full component prop typing without manual `.then(m => ({ default: m.X }))` boilerplate.
 */
export function lazyNamed<
  TModule extends Record<string, any>,
  TKey extends keyof TModule
>(
  factory: () => Promise<TModule>,
  exportName: TKey
): React.LazyExoticComponent<TModule[TKey]> {
  return React.lazy(async () => {
    const mod = await factory();
    return { default: mod[exportName] };
  });
}
