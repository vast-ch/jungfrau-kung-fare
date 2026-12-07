import { click, currentURL, visit } from '@ember/test-helpers';
import { module, test } from 'qunit';

import { setupApplicationTest } from 'jungfrau-kung-fare/tests/helpers';

module('Acceptance | help', function (hooks) {
  setupApplicationTest(hooks);

  test('the header links to the help page and back', async function (assert) {
    await visit('/');
    await click('[data-test-help-link]');

    assert.strictEqual(currentURL(), '/help');
    assert.dom('[data-test-help-why]').includesText('Why we built it');
    assert
      .dom('[data-test-help-data]')
      .includesText('Where the numbers come from');
    assert.dom('[data-test-help-data] a[href*="jungfrau.ch"]').exists();
    assert.dom('[data-test-research]').exists();
    assert
      .dom('[data-test-disclaimer]')
      .includesText('Not affiliated with the Jungfraubahnen');

    await click('[data-test-back]');
    assert.dom('[data-test-person]').exists({ count: 1 });
  });

  test('it links to GitHub, Discord and vast.ch', async function (assert) {
    await visit('/help');

    assert
      .dom('[data-test-link="github"]')
      .hasAttribute('href', 'https://github.com/vast-ch/jungfrau-kung-fare');
    assert
      .dom('[data-test-link="discord"]')
      .hasAttribute('href', /^https:\/\/discord\.gg\//);
    assert
      .dom('[data-test-link="vast"]')
      .hasAttribute('href', 'https://vast.ch');
  });
});
