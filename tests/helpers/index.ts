import {
  setupApplicationTest as upstreamSetupApplicationTest,
  setupRenderingTest as upstreamSetupRenderingTest,
  setupTest as upstreamSetupTest,
  type SetupTestOptions,
} from 'ember-qunit';

/** A clean start: no party and no language left in the URL or storage. */
function forget() {
  const url = new URL(window.location.href);

  for (const key of ['who', 'trip', 'names', 'lang']) {
    url.searchParams.delete(key);
  }
  window.history.replaceState(null, '', url);
  try {
    window.localStorage.removeItem('jungfrau-kung-fare:locale');
  } catch {
    // No storage, nothing to forget
  }
  document.documentElement.dir = 'ltr';
}

function setupApplicationTest(hooks: NestedHooks, options?: SetupTestOptions) {
  hooks.beforeEach(forget);
  upstreamSetupApplicationTest(hooks, options);
  hooks.afterEach(forget);
}

function setupRenderingTest(hooks: NestedHooks, options?: SetupTestOptions) {
  upstreamSetupRenderingTest(hooks, options);
}

function setupTest(hooks: NestedHooks, options?: SetupTestOptions) {
  upstreamSetupTest(hooks, options);
}

export { setupApplicationTest, setupRenderingTest, setupTest };
