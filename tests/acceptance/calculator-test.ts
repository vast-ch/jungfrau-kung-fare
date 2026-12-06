import { click, fillIn, typeIn, visit } from '@ember/test-helpers';
import { module, test } from 'qunit';

import { setupApplicationTest } from 'jungfrau-kung-fare/tests/helpers';

const total = () =>
  document
    .querySelector('[data-test-total]')!
    .textContent.replace(/\s+/g, ' ')
    .trim();

module('Acceptance | the calculator', function (hooks) {
  setupApplicationTest(hooks);

  test('it starts with one adult skiing 3 days, priced', async function (assert) {
    await visit('/');

    assert.dom('[data-test-person]').exists({ count: 1 });
    assert
      .dom('[data-test-activity="ski"]')
      .hasAttribute('aria-pressed', 'true');
    assert.ok(total().includes('232'), total());
    assert
      .dom('[data-test-result] [data-test-item="pass"]')
      .includesText('Skipass Jungfrau');
  });

  test('a family in a few clicks', async function (assert) {
    await visit('/');
    await click('[data-test-add="adult"]');
    await click('[data-test-add="infant"]');
    await click('[data-test-add="youth"]');

    assert.dom('[data-test-person]').exists({ count: 4 });
    // A new person wants what the one before wanted: skiing
    assert.dom('[data-test-result]').exists({ count: 4 });
    // 232 + 232 + 0 + 131
    assert.ok(total().includes('595'), total());
  });

  test('the Jungfraujoch adds a Top Ticket', async function (assert) {
    await visit('/');
    await click('[data-test-activity="joch"]');

    assert.dom('[data-test-item="topTicket"]').exists();
    assert.ok(total().includes('295'), total());
  });

  test('days, season and residents change the price', async function (assert) {
    await visit('/');
    await click('[data-test-days="7"]');
    assert.ok(total().includes('450'), total());

    await click('[data-test-season="high"]');
    assert.ok(total().includes('473'), total());

    await click('[data-test-days="0"]');
    await click('[data-test-residents]');
    assert.ok(total().includes('570'), total());
  });

  test('a Saturday makes the kids ski free', async function (assert) {
    await visit('/');
    await click('[data-test-add="child"]');
    await click('[data-test-days="1"]');

    assert.dom('[data-test-hint="saturday"]').exists();

    await click('[data-test-saturday]');
    assert.ok(total().includes('79'), total());
    assert.dom('[data-test-hint="saturday"]').doesNotExist();
  });

  test('an empty party costs nothing', async function (assert) {
    await visit('/');
    await click('[data-test-remove]');

    assert.dom('[data-test-person]').doesNotExist();
    assert.ok(total().includes('0'), total());
  });

  test('presets replace the party', async function (assert) {
    await visit('/');
    await click('[data-test-preset="family"]');

    assert.dom('[data-test-person]').exists({ count: 4 });
  });

  test('typing a name keeps the focus in its field', async function (assert) {
    await visit('/');
    await click('[data-test-add="child"]');

    const input = document.querySelector<HTMLInputElement>(
      '[data-test-person="p2"] input',
    )!;

    input.focus();
    await typeIn(input, 'Míša');

    assert.strictEqual(document.activeElement, input, 'the same field');
    assert.dom(input).hasValue('Míša');
    assert.dom('[data-test-result="p2"]').includesText('Míša');
  });

  test('the party is in the URL', async function (assert) {
    await visit('/');
    await click('[data-test-add="child"]');
    await click('[data-test-days="5"]');
    await fillIn('[data-test-person="p1"] input', 'Mum');

    const params = new URLSearchParams(window.location.search);

    assert.strictEqual(params.get('who'), 'A-S.C-S');
    assert.strictEqual(params.get('trip'), '5.a');
    assert.strictEqual(params.get('names'), 'Mum,');
  });

  test('a shared link shows the same party', async function (assert) {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}?who=A-HJ-h.I-L&trip=3.a&names=Mum,Baby`,
    );
    await visit('/');

    assert.dom('[data-test-person]').exists({ count: 2 });
    assert.dom('[data-test-person="p1"] input').hasValue('Mum');
    assert.dom('[data-test-result="p1"]').includesText('Jungfrau Travel Pass');
  });

  test('the language changes the words, Arabic the direction', async function (assert) {
    await visit('/');
    assert.dom('h1').includesText('Kung Fare');
    assert.dom('[data-test-add="adult"]').includesText('Adult');

    // fillIn fires the select's change event
    await fillIn('[data-test-language]', 'de');
    assert.dom('[data-test-add="adult"]').includesText('Erwachsene');
    assert.strictEqual(document.documentElement.lang, 'de');

    await fillIn('[data-test-language]', 'ar');
    assert.strictEqual(document.documentElement.dir, 'rtl');
    assert.dom('[data-test-add="adult"]').includesText('بالغ');
  });
});
