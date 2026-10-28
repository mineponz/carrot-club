import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isNoindexPath, NOINDEX_PATH_PREFIXES, NOINDEX_2026_HORSE_IDS } from '../consts.ts';
import { horses2026 } from '../data/horses2026.ts';

test('isNoindexPath: 既存の転記ページ（旧年度馬個別・ツアー後馬体重・募集申込票数）は noindex', () => {
  assert.equal(isNoindexPath('/2025/horses/93/'), true);
  assert.equal(isNoindexPath('/2026/tour-weight/'), true);
  assert.equal(isNoindexPath('/2026/votes/'), true);
});

test('isNoindexPath: 抽選ステータス一覧 /2026/lottery/ は noindex（2026-09-12追加）', () => {
  assert.equal(isNoindexPath('/2026/lottery/'), true);
  assert.equal(isNoindexPath('/2026/lottery/foo/'), true); // 前方一致
});

test('isNoindexPath: 旧年度一覧 /2025/ は noindex（2026-09-23追加。配下の /2025/horses/ も前方一致で含む）', () => {
  assert.equal(isNoindexPath('/2025/'), true);
  assert.equal(isNoindexPath('/2025/horses/93/'), true);
});

test('isNoindexPath: 出資馬の個別ページ /my-horses/<slug>/ は index（2026-10-21に独自の分析節を足して noindex を外した）', () => {
  assert.equal(isNoindexPath('/my-horses/raging-wave/'), false);
  assert.equal(isNoindexPath('/my-horses/some-other-horse/'), false);
});

test('isNoindexPath: 追加募集の2頭（diogenite・eir）は分析節が出せないので noindex のまま', () => {
  assert.equal(isNoindexPath('/my-horses/diogenite/'), true);
  assert.equal(isNoindexPath('/my-horses/eir/'), true);
});

test('isNoindexPath: /my-horses/ 一覧そのものも index', () => {
  assert.equal(isNoindexPath('/my-horses/'), false);
});

test('isNoindexPath: /my-horses/article/* （自作記事）は index のまま', () => {
  assert.equal(isNoindexPath('/my-horses/article/sweet-lydia/'), false);
  assert.equal(isNoindexPath('/my-horses/article/'), false);
});

test('isNoindexPath: トップ・記事・about・privacy は index のまま', () => {
  assert.equal(isNoindexPath('/'), false);
  assert.equal(isNoindexPath('/2026/'), false);
  assert.equal(isNoindexPath('/articles/height/'), false);
  assert.equal(isNoindexPath('/about/'), false);
  assert.equal(isNoindexPath('/privacy/'), false);
  assert.equal(isNoindexPath('/disclaimer/'), false);
});

test('isNoindexPath: 前方一致だが接頭辞そのものではない紛らわしいパスを誤って拾わない', () => {
  // "/my-horses" は末尾スラッシュ無しなので接頭辞に一致しない（normalizePathを通さない生のpathname判定のため）
  assert.equal(isNoindexPath('/my-horsesx/'), false);
});

test('NOINDEX_PATH_PREFIXES: 2026-10-28時点で期待する接頭辞が揃っている', () => {
  assert.deepEqual(NOINDEX_PATH_PREFIXES, [
    '/2025/',
    '/2026/tour-weight/',
    '/2026/votes/',
    '/2026/lottery/',
    '/my-horses/diogenite/',
    '/my-horses/eir/',
  ]);
});

test('isNoindexPath: 2026年募集馬の個別ページ /2026/horses/<id>/ は馬ごとに判定（2026-10-28・分析節を足して index に戻した）', () => {
  for (const h of horses2026) {
    assert.equal(
      isNoindexPath(`/2026/horses/${h.id}/`),
      NOINDEX_2026_HORSE_IDS.includes(h.id),
      `No.${h.id}`,
    );
  }
  assert.equal(isNoindexPath('/2026/horses/1/'), false);
  assert.equal(isNoindexPath('/2026/horses/1'), false);
});

test('isNoindexPath: /2026/horses/ 一覧そのものと id 以外の配下は noindex のまま', () => {
  assert.equal(isNoindexPath('/2026/horses/'), true);
  assert.equal(isNoindexPath('/2026/horses/1/foo/'), true);
});

test('NOINDEX_2026_HORSE_IDS: 実在する馬の id だけが入っている', () => {
  const ids = new Set(horses2026.map((h) => h.id));
  for (const id of NOINDEX_2026_HORSE_IDS) assert.ok(ids.has(id), `No.${id} は2026年募集馬に無い`);
});
