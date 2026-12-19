import { test, expect, type Page } from '@playwright/test';

/* ------------------------------ helpers ------------------------------ */

const errors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const list: string[] = [];
  errors.set(page, list);
  page.on('console', (m) => {
    if (m.type() === 'error') list.push(m.text());
  });
  page.on('pageerror', (e) => list.push(`pageerror: ${e.message}`));
});

test.afterEach(async ({ page }) => {
  expect(errors.get(page) ?? [], 'no console errors').toEqual([]);
});

async function onboard(page: Page) {
  await page.goto('./');
  await page.getByLabel('דילוג על הפתיחה').click();
  await page.getByText('כניסה מהירה בשם ליאור').click();
  await page.getByRole('button', { name: /יוצאים לדרך/ }).click();
  await expect(page.getByRole('heading', { name: 'היי ליאור!' })).toBeVisible();
}

async function go(page: Page, route: string) {
  await page.goto(`./#${route}`);
}

/** finish the current practice round, revealing answers when needed */
async function finishRound(page: Page) {
  for (let i = 0; i < 60; i++) {
    const finish = page.getByRole('button', { name: 'סיום הסבב' });
    if (await finish.isVisible()) {
      await finish.click();
      return;
    }
    const cont = page.getByRole('button', { name: 'המשך', exact: true });
    if (await cont.isVisible()) {
      await cont.click();
      continue;
    }
    const reveal = page.getByRole('button', { name: /הראו לי את התשובה|^תשובה$/ });
    if (await reveal.first().isVisible()) {
      await reveal.first().click();
      continue;
    }
    await page.waitForTimeout(100);
  }
  throw new Error('round did not finish');
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, 'no horizontal scroll').toBeLessThanOrEqual(0);
}

/* ------------------------------ tests ------------------------------ */

test('onboarding creates a profile that survives reload', async ({ page }) => {
  await onboard(page);
  await expect(page.getByRole('button', { name: /התחילי את האימון היומי/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'היי ליאור!' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('neutral wording adapts all texts', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('דילוג על הפתיחה').click();
  await page.getByPlaceholder('שם פרטי או כינוי').fill('Alex');
  await page.getByRole('button', { name: 'המשך' }).click();
  await page.getByRole('button', { name: /ניסוח ניטרלי/ }).click();
  await page.getByRole('button', { name: 'המשך' }).click();
  await page.getByRole('button', { name: /יוצאים לדרך/ }).click();
  await expect(page.getByRole('button', { name: /התחילו את האימון היומי/ })).toBeVisible();
});

test('a wrong answer gets a specific explanation, then a retry', async ({ page }) => {
  await onboard(page);
  // "My friends" → They
  await go(page, '/run/question?id=pr-rep-3');
  await page.getByRole('radio', { name: 'We', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'We כולל אותי' })).toBeVisible();
  await page.getByRole('button', { name: /נסי שוב/ }).click();
  await page.getByRole('radio', { name: 'They', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: /נכון|יפה|מצוין|כל הכבוד|נהדר|בדיוק/ }).first()).toBeVisible();
  // after a mistake a similar question comes back later in the round
  await finishRound(page);
  await expect(page.getByRole('button', { name: 'חזרה' })).toBeVisible();
});

test('a full vocabulary round reaches the summary and is saved', async ({ page }) => {
  await onboard(page);
  await go(page, '/run/vocab?pages=26&mode=en-he');
  await finishRound(page);
  await expect(page.getByRole('button', { name: 'חזרה' })).toBeVisible();
  await go(page, '/vocab/26');
  await expect(page.getByText(/בתהליך למידה|דורש חיזוק|שליטה/).first()).toBeVisible();
});

test('writing checker gives part-by-part feedback', async ({ page }) => {
  await onboard(page);
  await go(page, '/run/question?id=wr-w02');
  await page.getByLabel('המשפט שלך באנגלית').fill('She is hapy.');
  await page.getByRole('button', { name: 'בדיקת המשפט' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'happy' }).first()).toBeVisible();
  await expect(page.getByText(/She/).first()).toBeVisible();
});

test('grammar lesson moves through all stages', async ({ page }) => {
  await onboard(page);
  await go(page, '/grammar');
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: /הבא/ }).click();
  await expect(page.getByRole('link', { name: 'תרגול משפטי שלילה' })).toBeVisible();
  await page.getByRole('button', { name: /שלב 5/ }).click();
  await expect(page.locator('p', { hasText: "amn't" })).toBeVisible();
});

test('reading passage: answer all questions and finish', async ({ page }) => {
  await onboard(page);
  await go(page, '/reading/r1');
  const answer = async (fn: () => Promise<void>) => {
    await page.getByRole('tab', { name: 'השאלה' }).click();
    await fn();
    await page.getByRole('button', { name: 'בדיקה' }).click();
    await page.getByRole('button', { name: /לשאלה הבאה|סיום/ }).click();
  };
  await answer(() => page.getByRole('radio', { name: 'ten' }).click());
  await answer(() => page.getByRole('radio', { name: 'False' }).click());
  await answer(() => page.getByRole('textbox').fill('music'));
  await answer(() => page.getByRole('radio', { name: 'the dog' }).click());
  await answer(() => page.getByRole('radio', { name: 'My Friend Dana' }).click());
  await answer(() => page.getByRole('radio', { name: 'guitar' }).click());
  await expect(page.getByText('6 מתוך 6 נכונות בניסיון הראשון')).toBeVisible();
});

test('quick exam: skip, submit with unanswered warning, see results', async ({ page }) => {
  await onboard(page);
  await go(page, '/exam/quick');
  await page.getByRole('button', { name: /התחילי את המבחן/ }).click();
  for (let i = 0; i < 9; i++) await page.getByRole('button', { name: /דילוג|הבאה/ }).click();
  await page.getByRole('button', { name: 'סיום והגשה' }).click();
  await expect(page.getByText('נשארו 10 שאלות בלי תשובה.')).toBeVisible();
  await page.getByRole('button', { name: 'הגשה וקבלת ציון' }).click();
  await expect(page.getByText('מתוך 100')).toBeVisible();
  await expect(page.getByText('תשובות והסברים')).toBeVisible();
});

test('full exam autosaves and resumes after reload', async ({ page }) => {
  await onboard(page);
  await go(page, '/exam/B');
  await page.getByRole('button', { name: /התחילי את המבחן/ }).click();
  await expect(page.getByText('שאלה 1 מתוך 37')).toBeVisible();
  // answer listening Q1 without audio, flag it, move on
  await page.getByRole('radio').first().click();
  await page.getByRole('button', { name: 'סימון לבדיקה' }).click();
  await page.getByRole('button', { name: /הבאה/ }).click();
  await expect(page.getByText('שאלה 2 מתוך 37')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: /המשיכי מהמקום שעצרת/ }).click();
  await expect(page.getByText('שאלה 2 מתוך 37')).toBeVisible();
  await page.getByLabel('מפת השאלות').click();
  await expect(page.getByText('1 נענו · 36 לא נענו · 1 מסומנות')).toBeVisible();
});

test('profiles are separate and switching keeps progress', async ({ page }) => {
  await onboard(page);
  await go(page, '/run/question?id=pr-rep-1');
  await page.getByRole('radio', { name: 'He', exact: true }).click();
  await finishRound(page);
  await go(page, '/profile');
  await page.getByRole('button', { name: /החלפת משתמש/ }).click();
  await page.getByRole('button', { name: /פרופיל חדש/ }).click();
  await page.getByPlaceholder('שם פרטי או כינוי').fill('Maya');
  await page.getByRole('button', { name: 'המשך' }).click();
  await page.getByRole('button', { name: /לשון נקבה/ }).click();
  await page.getByRole('button', { name: 'המשך' }).click();
  await page.getByRole('button', { name: /יוצאים לדרך/ }).click();
  await expect(page.getByRole('heading', { name: 'היי Maya!' })).toBeVisible();
  await go(page, '/achievements');
  await expect(page.getByText('עוד לא').first()).toBeVisible();
  await expect(page.locator('text=צעד ראשון').locator('..')).not.toContainText('2026');
  await go(page, '/profile');
  await page.getByRole('button', { name: /החלפת משתמש/ }).click();
  await page.getByRole('button', { name: /ליאור/ }).click();
  await expect(page.getByRole('heading', { name: 'היי ליאור!' })).toBeVisible();
  await go(page, '/achievements');
  const first = page.locator('li', { hasText: 'צעד ראשון' });
  await expect(first).not.toContainText('עוד לא');
});

test('parents screen opens behind the gate', async ({ page }) => {
  await onboard(page);
  await go(page, '/parents');
  await page.getByLabel('התשובה').fill('56');
  await page.getByRole('button', { name: 'כניסה' }).click();
  await expect(page.getByText('כל הנתונים נשמרים רק בדפדפן במכשיר הזה', { exact: false })).toBeVisible();
  await expect(page.getByText('עוד לא תרגלנו מספיק כדי להעריך את המוכנות', { exact: false })).toBeVisible();
});

test('every main route renders without errors', async ({ page }) => {
  await onboard(page);
  const routes = [
    '/learn', '/practice', '/exam', '/profile', '/achievements', '/mistakes', '/vocab', '/vocab/20', '/vocab/34/cards', '/vocab/42/spelling',
    '/vocab/confusables', '/pronouns', '/pronouns/dice', '/grammar', '/enrichment', '/phonics', '/writing', '/writing/free', '/listening',
    '/listening/l5', '/reading', '/reading/r7', '/run/daily', '/run/diagnostic', '/run/tobe?focus=neg', '/run/writing?level=3', '/run/confusables',
    '/run/vocab?mode=match', '/run/vocab?pages=42&mode=picture', '/run/vocab?pages=20&mode=spell-scramble', '/run/pronouns', '/exam/A', '/exam/C',
  ];
  for (const r of routes) {
    await go(page, r);
    await expect(page.locator('#root')).not.toBeEmpty();
    await expect(page.getByText('העמוד המבוקש לא נמצא')).toHaveCount(0);
    await noHorizontalScroll(page);
  }
});

test('works without speech synthesis', async ({ page }) => {
  await page.addInitScript(() => {
    // simulate a browser without Web Speech
    Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
  });
  await onboard(page);
  await go(page, '/listening/l1');
  await page.getByRole('tab', { name: 'האזנה' }).click();
  await page.getByRole('button', { name: 'השמעת הקטע' }).click();
  await expect(page.getByText('ההשמעה אינה זמינה בדפדפן הזה', { exact: false })).toBeVisible();
});

test('works offline after the first visit', async ({ page, context }) => {
  await onboard(page);
  // the app registers its service worker itself
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  // visit lazy screens once so their code is cached
  await go(page, '/vocab');
  await expect(page.getByText('בחרו עמוד מהספר')).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('בחרו עמוד מהספר')).toBeVisible();
  await go(page, '/');
  await expect(page.getByRole('heading', { name: 'היי ליאור!' })).toBeVisible();
  await go(page, '/grammar');
  await expect(page.getByText('שלב 1 מתוך 6')).toBeVisible();
  await context.setOffline(false);
});

const VIEWPORTS = [
  [360, 800], [375, 812], [390, 844], [393, 852], [412, 915], [430, 932], [768, 1024], [1440, 900],
] as const;

for (const [w, h] of VIEWPORTS) {
  test(`layout fits at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await onboard(page);
    for (const r of ['/', '/vocab', '/run/vocab?pages=20&mode=he-en', '/reading/r9', '/exam/A', '/writing', '/parents']) {
      await go(page, r);
      await page.waitForTimeout(150);
      await noHorizontalScroll(page);
    }
    await page.screenshot({ path: `test-results/screens/home-${w}x${h}.png` });
  });
}

test('switch profile straight from the home screen', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: /החלפת פרופיל/ }).click();
  await expect(page.getByRole('heading', { name: 'מי מתאמן היום?' })).toBeVisible();
  await page.getByRole('button', { name: /ליאור/ }).click();
  await expect(page.getByRole('heading', { name: 'היי ליאור!' })).toBeVisible();
});

test('word bank: build a sentence by tapping words', async ({ page }) => {
  await onboard(page);
  await go(page, '/run/question?id=wr-w02');
  const bank = page.getByRole('region', { name: 'מחסן מילים' });
  await expect(bank).toBeVisible();
  // the bank also offers wrong words
  await expect(bank.getByRole('button', { name: 'are', exact: true })).toBeVisible();
  for (const w of ['She', 'is', 'happy', '.']) await bank.getByRole('button', { name: w, exact: true }).click();
  await expect(page.getByLabel('המשפט שלך באנגלית')).toHaveValue('She is happy.');
  await bank.getByRole('button', { name: /מחיקת מילה/ }).click();
  await expect(page.getByLabel('המשפט שלך באנגלית')).toHaveValue('She is happy');
  await bank.getByRole('button', { name: '.', exact: true }).click();
  await page.getByRole('button', { name: 'בדיקת המשפט' }).click();
  await expect(page.getByRole('button', { name: 'סיום הסבב' })).toBeVisible();
});

test('word bank can be turned off in the profile', async ({ page }) => {
  await onboard(page);
  await go(page, '/profile');
  await page.getByRole('switch', { name: /מחסן מילים/ }).uncheck();
  await go(page, '/run/question?id=wr-w02');
  await expect(page.getByLabel('המשפט שלך באנגלית')).toBeVisible();
  await expect(page.getByRole('region', { name: 'מחסן מילים' })).toHaveCount(0);
});

/* ------------------------------ beginner lessons ------------------------------ */

const LESSON_IDS = [
  'pronouns', 'tobe', 'negative', 'adjectives', 'sentences', 'reading', 'listening',
  'vocab-20-1', 'vocab-20-2', 'vocab-26-1', 'vocab-26-2', 'vocab-34-1', 'vocab-34-2', 'vocab-42-1', 'vocab-42-2',
];

async function onboardAs(page: Page, name: string, gender: 'לשון זכר' | 'לשון נקבה' | 'ניסוח ניטרלי', theme: RegExp) {
  await page.goto('./');
  await page.getByLabel('דילוג על הפתיחה').click();
  await page.getByPlaceholder('שם פרטי או כינוי').fill(name);
  await page.getByRole('button', { name: 'המשך' }).click();
  await page.getByRole('button', { name: new RegExp(gender) }).click();
  await page.getByRole('button', { name: 'המשך' }).click();
  await page.getByRole('button', { name: theme }).click();
  await page.getByRole('button', { name: /יוצאים לדרך/ }).click();
}

test('every topic offers "learn from the start" and "straight to practice"', async ({ page }) => {
  await onboard(page);
  const topics: [string, RegExp][] = [
    ['/pronouns', /\/run\/pronouns$/],
    ['/grammar', /\/run\/tobe\?focus=aff$/],
    ['/writing', /\/run\/writing\?level=1$/],
    ['/vocab', /\/run\/vocab$/],
    ['/reading', /\/reading$/],
    ['/listening', /\/listening$/],
  ];
  for (const [route, practice] of topics) {
    await go(page, route);
    const entry = page.getByRole('region', { name: 'לומדים מההתחלה' });
    await expect(entry).toBeVisible();
    await expect(entry.getByRole('link', { name: /ישר לתרגול/ })).toHaveAttribute('href', new RegExp(practice.source.replace(/\\\//g, '/').replace('$', '') + '$'));
  }
});

test('pronouns lesson: forward, back, another example, guided question, then practice', async ({ page }) => {
  await onboard(page);
  await go(page, '/pronouns');
  await page.getByRole('region', { name: 'לומדים מההתחלה' }).getByRole('link', { name: 'לומדים מההתחלה' }).click();
  await expect(page.getByText('מסך 1 מתוך 23')).toBeVisible();
  await expect(page.getByText(/שלב 1 מתוך 7/)).toBeVisible();
  await expect(page.getByRole('button', { name: /חזרה/ }).last()).toBeDisabled();
  await page.getByRole('button', { name: 'הבנתי, ממשיכים' }).click();
  await page.getByRole('button', { name: 'הבנתי, ממשיכים' }).click();
  await expect(page.getByText('מסך 3 מתוך 23')).toBeVisible();
  await expect(page.getByText('היא מתאמנת בכל יום.')).toBeVisible();
  await page.getByRole('button', { name: 'אפשר עוד דוגמה?' }).click();
  await expect(page.getByText('הוא בועט בכדור.')).toBeVisible();
  await page.getByRole('button', { name: 'אפשר עוד דוגמה?' }).click();
  await expect(page.getByRole('button', { name: 'אפשר עוד דוגמה?' })).toHaveCount(0);
  await page.getByRole('button', { name: /^חזרה$/ }).click();
  await expect(page.getByText('מסך 2 מתוך 23')).toBeVisible();

  // a worked example is revealed step by step
  await go(page, '/lesson/pronouns?s=12');
  await expect(page.getByRole('heading', { name: 'דוגמה פתורה: My sister and I' })).toBeVisible();
  await page.getByRole('button', { name: /השלב הבא/ }).click();
  await page.getByRole('button', { name: /השלב הבא/ }).click();
  await expect(page.getByText('אני חלק מהקבוצה, לכן התשובה היא We.')).toBeVisible();

  // guided question: hint, a wrong answer is explained, then a retry
  await go(page, '/lesson/pronouns?s=17');
  await page.getByRole('button', { name: 'רמז' }).click();
  await expect(page.getByText('כמה אנשים? בן או בת?')).toBeVisible();
  await page.getByRole('button', { name: 'She', exact: true }).click();
  await expect(page.getByText(/She מתאים לבת/)).toBeVisible();
  await page.getByRole('button', { name: 'He', exact: true }).click();
  await expect(page.getByText('אח הוא ילד אחד – He.')).toBeVisible();

  // the last screen leads to the existing practice
  await go(page, '/lesson/pronouns?s=22');
  await expect(page.getByText('סיימת את השיעור!')).toBeVisible();
  await page.getByRole('link', { name: 'תרגול כינויי גוף' }).click();
  await expect(page).toHaveURL(/#\/run\/pronouns$/);
  await expect(page.getByText(/^1\/\d+$/)).toBeVisible();
});

test('lesson activities: choose where "not" goes and build a sentence', async ({ page }) => {
  await onboard(page);
  await go(page, '/lesson/negative?s=5');
  await page.getByRole('button', { name: 'להכניס את not כאן (מקום 2)' }).click();
  await expect(page.getByText(/לא כאן/)).toBeVisible();
  await page.getByRole('button', { name: 'להכניס את not כאן (מקום 3)' }).click();
  await expect(page.getByText('not מגיעה מיד אחרי are.')).toBeVisible();
  await expect(page.getByText('They are not tired.')).toBeVisible();

  await go(page, '/lesson/sentences?s=2');
  await page.getByRole('button', { name: 'They' }).click();
  await expect(page.getByText(/They = כמה אנשים/)).toBeVisible();
  await page.getByRole('button', { name: 'She' }).click();
  await page.getByRole('button', { name: 'is', exact: true }).click();
  await page.getByRole('button', { name: 'tired' }).click();
  await expect(page.getByText('אות גדולה בהתחלה, נקודה בסוף – והמשפט מוכן!')).toBeVisible();
});

test('every lesson opens and walks to the end on a phone', async ({ page }) => {
  test.setTimeout(240_000);
  await onboard(page);
  for (const id of LESSON_IDS) {
    await go(page, `/lesson/${id}`);
    const counter = page.getByText(/^מסך 1 מתוך \d+$/);
    await expect(counter).toBeVisible();
    const total = Number((await counter.textContent())!.match(/(\d+)$/)![1]);
    for (let i = 1; i < total; i++) {
      await noHorizontalScroll(page);
      await page.getByRole('button', { name: 'הבנתי, ממשיכים' }).click();
      await expect(page.getByText(`מסך ${i + 1} מתוך ${total}`)).toBeVisible();
    }
    await expect(page.getByText('סיימת את השיעור!')).toBeVisible();
    await noHorizontalScroll(page);
  }
});

test('"I need an explanation" opens the lesson and keeps the answer in progress', async ({ page }) => {
  await onboard(page);
  await go(page, '/run/question?id=wr-w35');
  const input = page.getByPlaceholder('Write the sentence here…');
  await input.fill('They are');
  await page.getByRole('button', { name: 'אני צריכה הסבר' }).click();
  const dialog = page.getByRole('dialog', { name: 'הסבר' });
  await expect(dialog.getByText('בונים משפט תיאור')).toBeVisible();
  await dialog.getByRole('button', { name: 'הבנתי, ממשיכים' }).click();
  await expect(dialog.getByText('מסך 2 מתוך')).toBeVisible();
  await dialog.getByRole('button', { name: 'סגירת ההסבר וחזרה לשאלה' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(input).toHaveValue('They are');
  await expect(page.getByText('1/1')).toBeVisible();

  // To Be negative questions open the "not" lesson; "חזרה לשאלה" closes it
  await go(page, '/run/tobe?focus=neg');
  await page.getByRole('button', { name: 'אני צריכה הסבר' }).click();
  await expect(page.getByRole('dialog').getByText('משפטי שלילה מההתחלה')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: /חזרה לשאלה/ }).first().click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // reading practice has it too
  await go(page, '/reading/r1');
  await page.getByRole('button', { name: 'אני צריכה הסבר' }).click();
  await expect(page.getByRole('dialog').getByText('איך קוראים ומבינים טקסט')).toBeVisible();
});

test('no explanations during a mock exam', async ({ page }) => {
  await onboard(page);
  await go(page, '/exam/quick');
  await page.getByRole('button', { name: /התחילי את המבחן/ }).click();
  await expect(page.getByText(/שאלה 1 מתוך 10/)).toBeVisible();
  await expect(page.getByRole('button', { name: /צריכה הסבר/ })).toHaveCount(0);
});

test('lessons follow the chosen wording and every theme', async ({ page }) => {
  await onboardAs(page, 'Dan', 'לשון זכר', /הרפתקה בחלל/);
  await go(page, '/lesson/pronouns?s=3');
  await expect(page.getByText('כשאני מדבר על עצמי, אני משתמש במילה I.')).toBeVisible();
  await page.screenshot({ path: 'test-results/screens/lesson-space.png' });
  await go(page, '/run/pronouns');
  await expect(page.getByRole('button', { name: 'אני צריך הסבר' })).toBeVisible();

  await page.context().clearCookies();
  await page.evaluate(() => localStorage.clear());
  await onboardAs(page, 'Alex', 'ניסוח ניטרלי', /אתגר ספורט/);
  await go(page, '/lesson/sentences?s=0');
  await expect(page.getByText(/בסוף השיעור תדעו/)).toBeVisible();
  await page.screenshot({ path: 'test-results/screens/lesson-sports.png' });
});
