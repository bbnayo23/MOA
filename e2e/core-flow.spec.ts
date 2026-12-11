import { expect, test, type Page } from '@playwright/test';

/** Through the splash (a tap skips it). */
async function open(page: Page) {
  await page.goto('/');
  await page.getByRole('status', { name: '몽글 불러오는 중' }).click();
}

test('draw a friend, make it, care for it, and find it again after a reload', async ({ page }) => {
  await open(page);

  // 1. 캐릭터 선택: a random draw
  await page.getByRole('button', { name: '두근두근 뽑기!' }).click();
  await expect(page.getByRole('heading', { name: /나타났어요/ })).toBeVisible({ timeout: 10_000 });
  await page.getByRole('button', { name: /다음/ }).click();

  // 2. 캐릭터 생성: name, personality, look
  await page.getByRole('textbox', { name: '캐릭터 이름' }).fill('콩떡');
  await page.getByRole('button', { name: /^활발한/ }).click();
  await page.getByRole('button', { name: '랜덤 생성' }).click();
  await page.getByRole('tab', { name: '얼굴' }).click();
  await page.getByRole('button', { name: '웃음' }).click();
  await page.getByRole('button', { name: '콩떡이와 함께하기' }).click();

  // 3. 메인 홈
  await expect(page.getByRole('banner').getByText('콩떡')).toBeVisible();
  const hunger = page.getByRole('progressbar', { name: '포만감' }).first();
  const before = Number(await hunger.getAttribute('aria-valuenow'));

  // 4. 먹이 주기 (tap feeds too; dragging is the touch way)
  await page.getByRole('button', { name: '먹이 주기' }).click();
  await page.getByRole('listitem', { name: '쿠키 주기' }).click();
  await expect(page.getByRole('progressbar', { name: '포만감' }).first()).not.toHaveAttribute('aria-valuenow', String(before));
  const after = Number(await page.getByRole('progressbar', { name: '포만감' }).first().getAttribute('aria-valuenow'));
  expect(after).toBeGreaterThan(before);
  await page.getByRole('button', { name: '돌아가기' }).click();

  // 5. 놀아주기 + 쓰다듬기
  await page.getByRole('button', { name: '놀아주기' }).click();
  await page.getByRole('button', { name: '쓰다듬기', exact: true }).click();
  await expect(page.getByRole('progressbar', { name: '친밀도' })).not.toHaveAttribute('aria-valuenow', '0');

  // 6. 다시 실행해도 그대로 (the same stats, give or take a minute of hunger)
  const kept = Number(await page.getByRole('progressbar', { name: '포만감' }).first().getAttribute('aria-valuenow'));
  const love = await page.getByRole('progressbar', { name: '친밀도' }).getAttribute('aria-valuenow');
  await page.waitForTimeout(400); // the save is batched
  await page.reload();
  await page.getByRole('status', { name: '몽글 불러오는 중' }).click();
  await expect(page.getByRole('banner').getByText('콩떡')).toBeVisible();
  expect(Number(await page.getByRole('progressbar', { name: '포만감' }).first().getAttribute('aria-valuenow'))).toBeGreaterThanOrEqual(kept - 1);
  await expect(page.getByRole('progressbar', { name: '친밀도' })).toHaveAttribute('aria-valuenow', love!);
});

test('daily quests pay out and every tab opens', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: '두근두근 뽑기!' }).click();
  await page.getByRole('button', { name: /다음/ }).click({ timeout: 10_000 });
  await page.getByRole('button', { name: /함께하기/ }).click();

  await page.getByRole('button', { name: '먹이 주기' }).click();
  for (let i = 0; i < 2; i++) await page.getByRole('listitem', { name: '몽글밥 주기' }).click();
  await page.getByRole('button', { name: '돌아가기' }).click();

  await page.getByRole('button', { name: '퀘스트' }).click();
  const feedQuest = page.getByRole('listitem').filter({ hasText: '밥 2번 주기' }).first();
  await feedQuest.getByRole('button', { name: '받기' }).click();
  await expect(page.getByRole('alertdialog', { name: '퀘스트 완료!' })).toBeVisible();
  await page.getByRole('button', { name: '좋아요!' }).click();
  await expect(page.getByLabel('코인 120')).toBeVisible();
  await page.getByRole('button', { name: '닫기' }).click();

  for (const tab of ['꾸미기', '놀이', '도감', '상점', '홈']) {
    await page.getByRole('navigation').getByRole('button', { name: tab }).click();
    await expect(page.getByRole('navigation').getByRole('button', { name: tab })).toHaveAttribute('aria-current', 'page');
  }
});
