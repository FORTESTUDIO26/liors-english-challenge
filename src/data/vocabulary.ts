import type { VocabChapter, VocabWord } from '../types';

/**
 * Required vocabulary – Fantastic Five, Grade 5, Unit 1 "All About Me".
 * Exactly 47 words: page 20 (11), page 26 (12), page 34 (12), page 42 (12).
 * Do not add words here that are not on the teacher's list – helper words
 * used in exercises are marked separately (see HELPER_WORDS).
 */

export const CHAPTERS: VocabChapter[] = [
  { page: 20, title: 'Meet Emma', titleHe: 'הכירו את אמה', color: 'orange', icon: 'goal' },
  { page: 26, title: 'Cool Schools', titleHe: 'בתי ספר מגניבים', color: 'blue', icon: 'classroom' },
  { page: 34, title: 'The New Flat', titleHe: 'הדירה החדשה', color: 'purple', icon: 'building' },
  { page: 42, title: 'A Birthday in Brazil', titleHe: 'יום הולדת בברזיל', color: 'green', icon: 'candy' },
];

const P20 = 'Meet Emma';
const P26 = 'Cool Schools';
const P34 = 'The New Flat';
const P42 = 'A Birthday in Brazil';

export const VOCABULARY: VocabWord[] = [
  /* ------------------------------ PAGE 20 ------------------------------ */
  {
    id: 'a-lot-of', page: 20, chapter: P20, en: 'a lot of', he: 'הרבה', heAlt: ['המון'], pos: 'phrase',
    examples: [
      { en: 'I have a lot of books.', he: 'יש לי הרבה ספרים.' },
      { en: 'There are a lot of students in my class.', he: 'יש הרבה תלמידים בכיתה שלי.' },
    ],
    distractors: ['also', 'far', 'goal', 'hobby'], confusables: [], difficulty: 2,
    tip: 'a lot of באים תמיד ביחד – שלוש מילים שאומרות "הרבה".',
    clozes: [{ sentence: 'I have ___ books in my room.', he: 'יש לי הרבה ספרים בחדר.', options: ['a lot of', 'also', 'far', 'goal'] }],
  },
  {
    id: 'also', page: 20, chapter: P20, en: 'also', he: 'גם', heAlt: [], pos: 'adverb',
    examples: [
      { en: 'I like music. I also like sports.', he: 'אני אוהב מוזיקה. אני גם אוהב ספורט.' },
      { en: 'My sister also plays the piano.', he: 'אחותי גם מנגנת בפסנתר.' },
    ],
    distractors: ['far', 'song', 'hobby', 'kick'], confusables: [], difficulty: 2,
    clozes: [{ sentence: 'I play the piano. I ___ play the guitar.', he: 'אני מנגן בפסנתר. אני גם מנגן בגיטרה.', options: ['also', 'far', 'goal', 'song'] }],
  },
  {
    id: 'far', page: 20, chapter: P20, en: 'far', he: 'רחוק', heAlt: ['רחוקה'], pos: 'adjective',
    examples: [
      { en: 'My school is not far from my house.', he: 'בית הספר שלי לא רחוק מהבית שלי.' },
      { en: 'Brazil is far from Israel.', he: 'ברזיל רחוקה מישראל.' },
    ],
    distractors: ['also', 'goal', 'song', 'piano'], confusables: [], difficulty: 1,
    clozes: [{ sentence: 'Brazil is ___ from Israel.', he: 'ברזיל רחוקה מישראל.', options: ['far', 'song', 'goal', 'hobby'] }],
  },
  {
    id: 'goal', page: 20, chapter: P20, en: 'goal', he: 'שער', heAlt: ['גול'], pos: 'noun',
    examples: [
      { en: 'Emma kicks the ball into the goal.', he: 'אמה בועטת בכדור לתוך השער.' },
      { en: 'The goal is big and white.', he: 'השער גדול ולבן.' },
    ],
    distractors: ['piano', 'song', 'subject', 'hobby'], confusables: ['kick'], difficulty: 1,
    tip: 'goal – השער בכדורגל. גם "גול" בעברית מגיע מהמילה הזאת.',
    picture: 'goal',
    clozes: [{ sentence: 'She kicks the ball into the ___.', he: 'היא בועטת בכדור לתוך השער.', options: ['goal', 'piano', 'song', 'subject'] }],
  },
  {
    id: 'hobby', page: 20, chapter: P20, en: 'hobby', he: 'תחביב', heAlt: [], pos: 'noun',
    examples: [
      { en: 'My hobby is music.', he: 'התחביב שלי הוא מוזיקה.' },
      { en: 'Football is a fun hobby.', he: 'כדורגל הוא תחביב כיפי.' },
    ],
    distractors: ['subject', 'song', 'trip', 'goal'], confusables: ['subject'], difficulty: 1,
    tip: 'hobby – מה שאוהבים לעשות בזמן הפנוי.',
    clozes: [{ sentence: 'My favorite ___ is dancing.', he: 'התחביב האהוב עליי הוא ריקוד.', options: ['hobby', 'piano', 'goal', 'far'] }],
  },
  {
    id: 'israel', page: 20, chapter: P20, en: 'Israel', he: 'ישראל', heAlt: [], pos: 'proper noun',
    examples: [
      { en: 'I live in Israel.', he: 'אני גר בישראל.' },
      { en: 'Israel is a small country.', he: 'ישראל היא מדינה קטנה.' },
    ],
    distractors: ['july', 'goal', 'piano', 'far'], confusables: [], difficulty: 1,
    tip: 'שמות של ארצות באנגלית מתחילים תמיד באות גדולה: Israel.',
    picture: 'israel',
    clozes: [{ sentence: 'Tel Aviv is in ___.', he: 'תל אביב נמצאת בישראל.', options: ['Israel', 'July', 'piano', 'goal'] }],
  },
  {
    id: 'kick', page: 20, chapter: P20, en: 'kick', he: 'לבעוט', heAlt: ['בועט', 'בועטת', 'בעיטה'], pos: 'verb',
    examples: [
      { en: 'Kick the ball to me!', he: 'תבעט אליי את הכדור!' },
      { en: 'I kick the ball into the goal.', he: 'אני בועטת בכדור לתוך השער.' },
    ],
    distractors: ['play', 'throw', 'wait', 'teach'], confusables: ['throw'], difficulty: 1,
    tip: 'kick – בועטים ברגל. throw – זורקים ביד.',
    picture: 'kick',
    clozes: [{ sentence: '___ the ball with your foot!', he: 'תבעט בכדור עם הרגל!', options: ['Kick', 'Song', 'Also', 'Far'] }],
  },
  {
    id: 'piano', page: 20, chapter: P20, en: 'piano', he: 'פסנתר', heAlt: [], pos: 'noun',
    examples: [
      { en: 'My mother plays the piano.', he: 'אמא שלי מנגנת בפסנתר.' },
      { en: 'The piano is big and black.', he: 'הפסנתר גדול ושחור.' },
    ],
    distractors: ['guitar', 'song', 'goal', 'sofa'], confusables: ['guitar'], difficulty: 1,
    picture: 'piano',
    clozes: [{ sentence: 'I play the ___ every day.', he: 'אני מנגן בפסנתר כל יום.', options: ['piano', 'goal', 'far', 'hobby'] }],
  },
  {
    id: 'play', page: 20, chapter: P20, en: 'play', he: 'לנגן', heAlt: ['לשחק', 'מנגן', 'מנגנת', 'משחק', 'משחקת'], pos: 'verb',
    examples: [
      { en: 'I play the guitar.', he: 'אני מנגנת בגיטרה.' },
      { en: 'We play football after school.', he: 'אנחנו משחקים כדורגל אחרי בית הספר.' },
    ],
    distractors: ['study', 'teach', 'wait', 'give'], confusables: ['kick'], difficulty: 2,
    tip: 'play the piano / guitar = לנגן. play football = לשחק. ההקשר קובע!',
    clozes: [{ sentence: 'I ___ the piano.', he: 'אני מנגן בפסנתר.', options: ['play', 'far', 'song', 'hobby'] }],
  },
  {
    id: 'song', page: 20, chapter: P20, en: 'song', he: 'שיר', heAlt: [], pos: 'noun',
    examples: [
      { en: 'This is my favorite song.', he: 'זה השיר האהוב עליי.' },
      { en: 'We sing a song in class.', he: 'אנחנו שרים שיר בכיתה.' },
    ],
    distractors: ['piano', 'hobby', 'goal', 'subject'], confusables: [], difficulty: 1,
    picture: 'song',
    clozes: [{ sentence: "Let's sing a ___!", he: 'בואו נשיר שיר!', options: ['song', 'goal', 'far', 'also'] }],
  },
  {
    id: 'subject', page: 20, chapter: P20, en: 'subject', he: 'מקצוע לימוד', heAlt: ['מקצוע'], pos: 'noun',
    examples: [
      { en: 'English is my favorite subject.', he: 'אנגלית היא מקצוע הלימוד האהוב עליי.' },
      { en: 'Math is a hard subject.', he: 'חשבון הוא מקצוע קשה.' },
    ],
    distractors: ['student', 'hobby', 'song', 'trip'], confusables: ['student'], difficulty: 2,
    tip: 'subject = מקצוע בבית הספר (אנגלית, חשבון). student = תלמיד.',
    clozes: [{ sentence: 'My favorite ___ is English.', he: 'מקצוע הלימוד האהוב עליי הוא אנגלית.', options: ['subject', 'sofa', 'candy', 'building'] }],
  },

  /* ------------------------------ PAGE 26 ------------------------------ */
  {
    id: 'about', page: 26, chapter: P26, en: 'about', he: 'על, אודות', heAlt: ['על', 'אודות', 'על אודות'], pos: 'preposition',
    examples: [
      { en: 'This book is about a dog.', he: 'הספר הזה הוא על כלב.' },
      { en: 'Tell me about your school.', he: 'ספר לי על בית הספר שלך.' },
    ],
    distractors: ['every', 'other', 'special', 'wait'], confusables: [], difficulty: 2,
    clozes: [{ sentence: 'The song is ___ a cat.', he: 'השיר הוא על חתול.', options: ['about', 'every', 'forty', 'trip'] }],
  },
  {
    id: 'classroom', page: 26, chapter: P26, en: 'classroom', he: 'כיתה', heAlt: ['חדר כיתה'], pos: 'noun',
    examples: [
      { en: 'Our classroom is big.', he: 'הכיתה שלנו גדולה.' },
      { en: 'There are thirty desks in the classroom.', he: 'יש שלושים שולחנות בכיתה.' },
    ],
    distractors: ['dining-room', 'student', 'trip', 'special'], confusables: [], difficulty: 1,
    picture: 'classroom',
    clozes: [{ sentence: 'The teacher writes on the board in the ___.', he: 'המורה כותבת על הלוח בכיתה.', options: ['classroom', 'trip', 'forty', 'about'] }],
  },
  {
    id: 'dining-room', page: 26, chapter: P26, en: 'dining room', he: 'חדר אוכל', heAlt: [], pos: 'noun',
    examples: [
      { en: 'We eat lunch in the dining room.', he: 'אנחנו אוכלים ארוחת צהריים בחדר האוכל.' },
      { en: 'The dining room is next to the kitchen.', he: 'חדר האוכל נמצא ליד המטבח.' },
    ],
    distractors: ['classroom', 'bathroom', 'trip', 'student'], confusables: ['classroom'], difficulty: 1,
    tip: 'dining = אוכלים, room = חדר.',
    picture: 'dining-room',
    clozes: [{ sentence: 'We eat lunch in the ___.', he: 'אנחנו אוכלים ארוחת צהריים בחדר האוכל.', options: ['dining room', 'trip', 'student', 'about'] }],
  },
  {
    id: 'every', page: 26, chapter: P26, en: 'every', he: 'כל', heAlt: [], pos: 'determiner',
    examples: [
      { en: 'I go to school every day.', he: 'אני הולך לבית הספר כל יום.' },
      { en: 'Every student has a book.', he: 'לכל תלמיד יש ספר.' },
    ],
    distractors: ['other', 'about', 'special', 'forty'], confusables: ['everyone'], difficulty: 2,
    tip: 'every day = כל יום. every week = כל שבוע.',
    clozes: [{ sentence: 'I read ___ day.', he: 'אני קורא כל יום.', options: ['every', 'about', 'trip', 'wait'] }],
  },
  {
    id: 'forty', page: 26, chapter: P26, en: 'forty', he: 'ארבעים', heAlt: ['40'], pos: 'number',
    examples: [
      { en: 'There are forty students on the trip.', he: 'יש ארבעים תלמידים בטיול.' },
      { en: 'My father is forty.', he: 'אבא שלי בן ארבעים.' },
    ],
    distractors: ['every', 'other', 'student', 'about'], confusables: ['fourteen'], difficulty: 2,
    tip: 'forty (40) נכתב בלי u! לא להתבלבל עם fourteen (14).',
    picture: 'forty',
    clozes: [{ sentence: 'Twenty and twenty is ___.', he: 'עשרים ועשרים זה ארבעים.', options: ['forty', 'student', 'every', 'about'] }],
  },
  {
    id: 'other', page: 26, chapter: P26, en: 'other', he: 'אחר', heAlt: ['אחרת', 'אחרים', 'אחרות'], pos: 'adjective',
    examples: [
      { en: 'Where is the other shoe?', he: 'איפה הנעל האחרת?' },
      { en: 'The other students are outside.', he: 'התלמידים האחרים בחוץ.' },
    ],
    distractors: ['every', 'special', 'about', 'same'], confusables: [], difficulty: 2,
    clozes: [{ sentence: 'One hand is up and the ___ hand is down.', he: 'יד אחת למעלה והיד האחרת למטה.', options: ['other', 'forty', 'trip', 'wait'] }],
  },
  {
    id: 'special', page: 26, chapter: P26, en: 'special', he: 'מיוחד', heAlt: ['מיוחדת', 'מיוחדים'], pos: 'adjective',
    examples: [
      { en: 'Today is a special day.', he: 'היום הוא יום מיוחד.' },
      { en: 'This is a special school.', he: 'זה בית ספר מיוחד.' },
    ],
    distractors: ['other', 'every', 'ready', 'same'], confusables: [], difficulty: 1,
    clozes: [{ sentence: "It's my birthday! It's a ___ day.", he: 'זה יום ההולדת שלי! זה יום מיוחד.', options: ['special', 'other', 'forty', 'wait'] }],
  },
  {
    id: 'student', page: 26, chapter: P26, en: 'student', he: 'תלמיד, תלמידה', heAlt: ['תלמיד', 'תלמידה', 'תלמידים'], pos: 'noun',
    examples: [
      { en: 'I am a student in fifth grade.', he: 'אני תלמידה בכיתה ה׳.' },
      { en: 'The students are in the classroom.', he: 'התלמידים בכיתה.' },
    ],
    distractors: ['subject', 'classroom', 'trip', 'teach'], confusables: ['subject'], difficulty: 1,
    tip: 'student = מי שלומד. subject = מה שלומדים.',
    picture: 'student',
    clozes: [{ sentence: 'Lior is a ___ in grade 5.', he: 'ליאור היא תלמידה בכיתה ה׳.', options: ['student', 'subject', 'trip', 'dining room'] }],
  },
  {
    id: 'study', page: 26, chapter: P26, en: 'study', he: 'ללמוד', heAlt: ['לומד', 'לומדת'], pos: 'verb',
    examples: [
      { en: 'I study English at school.', he: 'אני לומדת אנגלית בבית הספר.' },
      { en: 'We study for the test.', he: 'אנחנו לומדים למבחן.' },
    ],
    distractors: ['teach', 'wait', 'play', 'give'], confusables: ['teach'], difficulty: 2,
    tip: 'Students study – תלמידים לומדים. Teachers teach – מורים מלמדים.',
    clozes: [{ sentence: 'I ___ for the English test.', he: 'אני לומד למבחן באנגלית.', options: ['study', 'classroom', 'about', 'special'] }],
  },
  {
    id: 'their', page: 26, chapter: P26, en: 'their', he: 'שלהם, שלהן', heAlt: ['שלהם', 'שלהן'], pos: 'determiner',
    examples: [
      { en: 'The children are with their teacher.', he: 'הילדים נמצאים עם המורה שלהם.' },
      { en: 'Their house is big.', he: 'הבית שלהם גדול.' },
    ],
    distractors: ['her', 'other', 'every', 'about'], confusables: ['her'], difficulty: 3,
    tip: 'their – של כמה אנשים (שלהם/שלהן). her – של בת אחת (שלה).',
    clozes: [{ sentence: 'Dan and Tom are with ___ dog.', he: 'דן ותום נמצאים עם הכלב שלהם.', options: ['their', 'trip', 'wait', 'study'] }],
  },
  {
    id: 'trip', page: 26, chapter: P26, en: 'trip', he: 'טיול', heAlt: [], pos: 'noun',
    examples: [
      { en: 'We go on a school trip.', he: 'אנחנו יוצאים לטיול שנתי.' },
      { en: 'The trip is fun.', he: 'הטיול כיפי.' },
    ],
    distractors: ['student', 'subject', 'hobby', 'classroom'], confusables: [], difficulty: 1,
    picture: 'trip',
    clozes: [{ sentence: 'Our class goes on a ___ to the sea.', he: 'הכיתה שלנו יוצאת לטיול לים.', options: ['trip', 'student', 'subject', 'about'] }],
  },
  {
    id: 'wait', page: 26, chapter: P26, en: 'wait', he: 'לחכות, להמתין', heAlt: ['לחכות', 'להמתין', 'מחכה'], pos: 'verb',
    examples: [
      { en: 'Please wait for me!', he: 'בבקשה חכו לי!' },
      { en: 'We wait for the bus.', he: 'אנחנו מחכים לאוטובוס.' },
    ],
    distractors: ['study', 'teach', 'give', 'throw'], confusables: [], difficulty: 1,
    tip: 'wait for = לחכות ל...',
    clozes: [{ sentence: 'Please ___ for me at the door.', he: 'בבקשה חכה לי ליד הדלת.', options: ['wait', 'trip', 'every', 'forty'] }],
  },

  /* ------------------------------ PAGE 34 ------------------------------ */
  {
    id: 'age', page: 34, chapter: P34, en: 'age', he: 'גיל', heAlt: [], pos: 'noun',
    examples: [
      { en: 'My age is ten.', he: 'הגיל שלי הוא עשר.' },
      { en: 'Dana and I are the same age.', he: 'דנה ואני באותו הגיל.' },
    ],
    distractors: ['date', 'flat', 'soon', 'same'], confusables: [], difficulty: 1,
    clozes: [{ sentence: 'I am ten. My ___ is ten.', he: 'אני בת עשר. הגיל שלי הוא עשר.', options: ['age', 'flat', 'sofa', 'soon'] }],
  },
  {
    id: 'bathroom', page: 34, chapter: P34, en: 'bathroom', he: 'חדר אמבטיה', heAlt: ['אמבטיה', 'שירותים'], pos: 'noun',
    examples: [
      { en: 'The bathroom is next to my bedroom.', he: 'חדר האמבטיה נמצא ליד חדר השינה שלי.' },
      { en: 'I wash my hands in the bathroom.', he: 'אני רוחצת ידיים בחדר האמבטיה.' },
    ],
    distractors: ['building', 'toilet', 'dining-room', 'flat'], confusables: ['toilet'], difficulty: 1,
    tip: 'bath = אמבטיה, room = חדר.',
    picture: 'bathroom',
    clozes: [{ sentence: 'I take a bath in the ___.', he: 'אני מתרחץ באמבטיה בחדר האמבטיה.', options: ['bathroom', 'building', 'sofa', 'guitar'] }],
  },
  {
    id: 'building', page: 34, chapter: P34, en: 'building', he: 'בניין', heAlt: [], pos: 'noun',
    examples: [
      { en: 'Our flat is in a tall building.', he: 'הדירה שלנו נמצאת בבניין גבוה.' },
      { en: 'The building has ten floors.', he: 'בבניין יש עשר קומות.' },
    ],
    distractors: ['flat', 'bathroom', 'sofa', 'classroom'], confusables: ['flat'], difficulty: 1,
    picture: 'building',
    clozes: [{ sentence: 'There are ten floors in the ___.', he: 'יש עשר קומות בבניין.', options: ['building', 'toilet', 'guitar', 'soon'] }],
  },
  {
    id: 'flat', page: 34, chapter: P34, en: 'flat', he: 'דירה', heAlt: [], pos: 'noun',
    examples: [
      { en: 'We live in a new flat.', he: 'אנחנו גרים בדירה חדשה.' },
      { en: 'Our flat has three bedrooms.', he: 'בדירה שלנו יש שלושה חדרי שינה.' },
    ],
    distractors: ['building', 'sofa', 'bathroom', 'age'], confusables: ['building'], difficulty: 2,
    tip: 'flat = דירה (באנגלית בריטית). בבניין אחד יש הרבה דירות.',
    clozes: [{ sentence: 'We live in a new ___ on the fifth floor.', he: 'אנחנו גרים בדירה חדשה בקומה החמישית.', options: ['flat', 'sofa', 'guitar', 'age'] }],
  },
  {
    id: 'guitar', page: 34, chapter: P34, en: 'guitar', he: 'גיטרה', heAlt: [], pos: 'noun',
    examples: [
      { en: 'I play the guitar.', he: 'אני מנגן בגיטרה.' },
      { en: 'Her guitar is red.', he: 'הגיטרה שלה אדומה.' },
    ],
    distractors: ['piano', 'sofa', 'toilet', 'song'], confusables: ['piano'], difficulty: 1,
    picture: 'guitar',
    clozes: [{ sentence: 'My brother plays the ___.', he: 'אחי מנגן בגיטרה.', options: ['guitar', 'sofa', 'toilet', 'age'] }],
  },
  {
    id: 'her', page: 34, chapter: P34, en: 'her', he: 'שלה', heAlt: [], pos: 'determiner',
    examples: [
      { en: 'This is Maya and her dog.', he: 'זאת מאיה והכלב שלה.' },
      { en: 'Her room is pink.', he: 'החדר שלה ורוד.' },
    ],
    distractors: ['their', 'same', 'like', 'other'], confusables: ['their'], difficulty: 2,
    tip: 'her = שלה (של בת אחת). their = שלהם/שלהן.',
    clozes: [{ sentence: 'This is Dana. ___ bag is blue.', he: 'זאת דנה. התיק שלה כחול.', options: ['Her', 'Same', 'Soon', 'Like'] }],
  },
  {
    id: 'like', page: 34, chapter: P34, en: 'like', he: 'כמו', heAlt: [], pos: 'preposition',
    examples: [
      { en: 'She sings like a bird.', he: 'היא שרה כמו ציפור.' },
      { en: 'My room is like your room.', he: 'החדר שלי כמו החדר שלך.' },
    ],
    distractors: ['same', 'her', 'soon', 'about'], confusables: [], difficulty: 3,
    tip: 'בפרק הזה like = כמו. במשפט "I like candy" המשמעות היא "אוהב/ת".',
    clozes: [{ sentence: 'She swims ___ a fish.', he: 'היא שוחה כמו דג.', options: ['like', 'soon', 'same', 'her'] }],
  },
  {
    id: 'same', page: 34, chapter: P34, en: 'same', he: 'אותו הדבר', heAlt: ['אותו', 'אותה', 'זהה'], pos: 'adjective',
    examples: [
      { en: 'We are in the same class.', he: 'אנחנו באותה כיתה.' },
      { en: 'My shirt is the same as your shirt.', he: 'החולצה שלי זהה לחולצה שלך.' },
    ],
    distractors: ['other', 'like', 'special', 'soon'], confusables: ['other'], difficulty: 2,
    tip: 'the same = אותו הדבר. the other = האחר.',
    clozes: [{ sentence: 'Maya and I are ten. We are the ___ age.', he: 'מאיה ואני בנות עשר. אנחנו באותו הגיל.', options: ['same', 'soon', 'sofa', 'her'] }],
  },
  {
    id: 'sofa', page: 34, chapter: P34, en: 'sofa', he: 'ספה', heAlt: [], pos: 'noun',
    examples: [
      { en: 'The cat is on the sofa.', he: 'החתול על הספה.' },
      { en: 'We sit on the sofa.', he: 'אנחנו יושבים על הספה.' },
    ],
    distractors: ['guitar', 'toilet', 'building', 'flat'], confusables: [], difficulty: 1,
    picture: 'sofa',
    clozes: [{ sentence: 'Dad sits on the ___ in the living room.', he: 'אבא יושב על הספה בסלון.', options: ['sofa', 'age', 'soon', 'teach'] }],
  },
  {
    id: 'soon', page: 34, chapter: P34, en: 'soon', he: 'בקרוב', heAlt: [], pos: 'adverb',
    examples: [
      { en: 'See you soon!', he: 'נתראה בקרוב!' },
      { en: 'My birthday is soon.', he: 'יום ההולדת שלי בקרוב.' },
    ],
    distractors: ['same', 'like', 'then', 'far'], confusables: [], difficulty: 2,
    clozes: [{ sentence: 'Bye! See you ___!', he: 'ביי! נתראה בקרוב!', options: ['soon', 'same', 'like', 'her'] }],
  },
  {
    id: 'teach', page: 34, chapter: P34, en: 'teach', he: 'ללמד', heAlt: ['מלמד', 'מלמדת'], pos: 'verb',
    examples: [
      { en: 'Teachers teach.', he: 'המורים מלמדים.' },
      { en: 'My mother teaches music.', he: 'אמא שלי מלמדת מוזיקה.' },
    ],
    distractors: ['study', 'wait', 'give', 'play'], confusables: ['study'], difficulty: 2,
    tip: 'teach – ללמד אחרים (teacher = מורה). study – ללמוד בעצמי.',
    clozes: [{ sentence: 'Teachers ___ students.', he: 'מורים מלמדים תלמידים.', options: ['teach', 'sofa', 'soon', 'age'] }],
  },
  {
    id: 'toilet', page: 34, chapter: P34, en: 'toilet', he: 'אסלה', heAlt: ['שירותים'], pos: 'noun',
    examples: [
      { en: 'The toilet is in the bathroom.', he: 'האסלה נמצאת בחדר האמבטיה.' },
      { en: 'Please flush the toilet.', he: 'בבקשה להוריד את המים באסלה.' },
    ],
    distractors: ['sofa', 'guitar', 'bathroom', 'building'], confusables: ['bathroom'], difficulty: 1,
    picture: 'toilet',
    clozes: [{ sentence: 'Please flush the ___.', he: 'בבקשה להוריד את המים באסלה.', options: ['toilet', 'sofa', 'guitar', 'age'] }],
  },

  /* ------------------------------ PAGE 42 ------------------------------ */
  {
    id: 'candy', page: 42, chapter: P42, en: 'candy', he: 'ממתק', heAlt: ['ממתקים', 'סוכריה', 'סוכריות'], pos: 'noun',
    examples: [
      { en: 'I like candy.', he: 'אני אוהבת ממתקים.' },
      { en: 'The children get candy at the party.', he: 'הילדים מקבלים ממתקים במסיבה.' },
    ],
    distractors: ['flour', 'date', 'july', 'sweet'], confusables: ['sweet'], difficulty: 1,
    picture: 'candy',
    clozes: [{ sentence: 'I eat a ___ after lunch.', he: 'אני אוכל ממתק אחרי ארוחת הצהריים.', options: ['candy', 'July', 'outside', 'then'] }],
  },
  {
    id: 'date', page: 42, chapter: P42, en: 'date', he: 'תאריך', heAlt: [], pos: 'noun',
    examples: [
      { en: "What's the date today?", he: 'מה התאריך היום?' },
      { en: 'The date of the party is the fifth of July.', he: 'התאריך של המסיבה הוא החמישה ביולי.' },
    ],
    distractors: ['age', 'july', 'candy', 'flour'], confusables: ['july'], difficulty: 2,
    clozes: [{ sentence: "Today's ___ is May 10.", he: 'התאריך של היום הוא 10 במאי.', options: ['date', 'candy', 'flour', 'throw'] }],
  },
  {
    id: 'do', page: 42, chapter: P42, en: 'do', he: 'לעשות', heAlt: ['עושה', 'פועל עזר'], pos: 'verb / helping verb',
    examples: [
      { en: 'I do my homework after school.', he: 'אני עושה את שיעורי הבית אחרי בית הספר.' },
      { en: 'What do you do on your birthday?', he: 'מה את עושה ביום ההולדת שלך?' },
    ],
    distractors: ['give', 'throw', 'wait', 'teach'], confusables: [], difficulty: 3,
    tip: 'do = לעשות. לפעמים do עוזר לשאול שאלה: What do you do?',
    clozes: [{ sentence: 'I ___ my homework after school.', he: 'אני עושה את שיעורי הבית אחרי בית הספר.', options: ['do', 'July', 'sweet', 'outside'] }],
  },
  {
    id: 'everyone', page: 42, chapter: P42, en: 'everyone', he: 'כולם', heAlt: ['כל אחד'], pos: 'pronoun',
    examples: [
      { en: 'Everyone is happy.', he: 'כולם שמחים.' },
      { en: 'Everyone sings "Happy Birthday".', he: 'כולם שרים "יום הולדת שמח".' },
    ],
    distractors: ['every', 'then', 'outside', 'ready'], confusables: ['every'], difficulty: 2,
    tip: 'every + one = everyone – כולם. שימו לב: Everyone is (ולא are).',
    clozes: [{ sentence: '___ is at the party: my family and my friends.', he: 'כולם במסיבה: המשפחה שלי והחברים שלי.', options: ['Everyone', 'Then', 'Outside', 'Ready'] }],
  },
  {
    id: 'flour', page: 42, chapter: P42, en: 'flour', he: 'קמח', heAlt: [], pos: 'noun',
    examples: [
      { en: 'We need flour for the cake.', he: 'אנחנו צריכים קמח בשביל העוגה.' },
      { en: 'Flour is white.', he: 'הקמח לבן.' },
    ],
    distractors: ['candy', 'date', 'sweet', 'july'], confusables: ['flower'], difficulty: 2,
    tip: 'flour (קמח) ו-flower (פרח) נשמעות כמעט אותו דבר, אבל נכתבות אחרת!',
    picture: 'flour',
    clozes: [{ sentence: 'Mom makes a cake with eggs and ___.', he: 'אמא מכינה עוגה עם ביצים וקמח.', options: ['flour', 'July', 'outside', 'date'] }],
  },
  {
    id: 'give', page: 42, chapter: P42, en: 'give', he: 'לתת', heAlt: ['נותן', 'נותנת'], pos: 'verb',
    examples: [
      { en: 'Give me the ball, please.', he: 'תן לי את הכדור, בבקשה.' },
      { en: 'I give my friend a present.', he: 'אני נותנת לחברה שלי מתנה.' },
    ],
    distractors: ['throw', 'wait', 'do', 'teach'], confusables: ['throw'], difficulty: 1,
    clozes: [{ sentence: 'I ___ my friend a present on her birthday.', he: 'אני נותן לחבר שלי מתנה ביום ההולדת שלו.', options: ['give', 'ready', 'July', 'then'] }],
  },
  {
    id: 'july', page: 42, chapter: P42, en: 'July', he: 'יולי', heAlt: [], pos: 'proper noun',
    examples: [
      { en: 'My birthday is in July.', he: 'יום ההולדת שלי ביולי.' },
      { en: 'July is a hot month in Israel.', he: 'יולי הוא חודש חם בישראל.' },
    ],
    distractors: ['date', 'israel', 'flour', 'candy'], confusables: ['date'], difficulty: 1,
    tip: 'חודשים באנגלית מתחילים באות גדולה: July.',
    clozes: [{ sentence: "My birthday is in ___. It's hot!", he: 'יום ההולדת שלי ביולי. חם!', options: ['July', 'flour', 'candy', 'everyone'] }],
  },
  {
    id: 'outside', page: 42, chapter: P42, en: 'outside', he: 'בחוץ, החוצה', heAlt: ['בחוץ', 'החוצה'], pos: 'adverb',
    examples: [
      { en: "Let's play outside.", he: 'בואו נשחק בחוץ.' },
      { en: 'It is cold outside.', he: 'קר בחוץ.' },
    ],
    distractors: ['ready', 'then', 'far', 'soon'], confusables: [], difficulty: 1,
    clozes: [{ sentence: "It's sunny. Let's play ___!", he: 'שמשי. בואו נשחק בחוץ!', options: ['outside', 'July', 'flour', 'date'] }],
  },
  {
    id: 'ready', page: 42, chapter: P42, en: 'ready', he: 'מוכן, מוכנה', heAlt: ['מוכן', 'מוכנה', 'מוכנים'], pos: 'adjective',
    examples: [
      { en: 'The cake is ready.', he: 'העוגה מוכנה.' },
      { en: 'I am ready for the party.', he: 'אני מוכנה למסיבה.' },
    ],
    distractors: ['sweet', 'special', 'same', 'outside'], confusables: [], difficulty: 1,
    clozes: [{ sentence: "The cake is ___. Let's eat!", he: 'העוגה מוכנה. בואו נאכל!', options: ['ready', 'flour', 'July', 'throw'] }],
  },
  {
    id: 'sweet', page: 42, chapter: P42, en: 'sweet', he: 'מתוק', heAlt: ['מתוקה', 'מתוקים'], pos: 'adjective',
    examples: [
      { en: 'The cake is very sweet.', he: 'העוגה מאוד מתוקה.' },
      { en: 'Candy is sweet.', he: 'ממתקים הם מתוקים.' },
    ],
    distractors: ['ready', 'candy', 'special', 'same'], confusables: ['candy'], difficulty: 1,
    tip: 'sweet = מתוק (תיאור). candy = ממתק (דבר).',
    clozes: [{ sentence: 'Sugar is ___.', he: 'סוכר הוא מתוק.', options: ['sweet', 'July', 'give', 'then'] }],
  },
  {
    id: 'then', page: 42, chapter: P42, en: 'then', he: 'אז, לאחר מכן', heAlt: ['אז', 'אחר כך', 'לאחר מכן'], pos: 'adverb',
    examples: [
      { en: 'First we eat, then we play.', he: 'קודם אנחנו אוכלים, אחר כך אנחנו משחקים.' },
      { en: 'I wash my hands, then I eat.', he: 'אני שוטפת ידיים, ואז אני אוכלת.' },
    ],
    distractors: ['soon', 'outside', 'every', 'also'], confusables: [], difficulty: 2,
    tip: 'first ... then – קודם ... ואז.',
    clozes: [{ sentence: 'First we sing, ___ we eat the cake.', he: 'קודם אנחנו שרים, ואז אנחנו אוכלים את העוגה.', options: ['then', 'flour', 'July', 'sweet'] }],
  },
  {
    id: 'throw', page: 42, chapter: P42, en: 'throw', he: 'לזרוק', heAlt: ['זורק', 'זורקת'], pos: 'verb',
    examples: [
      { en: 'Throw the ball to me!', he: 'זרוק אליי את הכדור!' },
      { en: 'In Brazil, friends throw flour and eggs on the birthday boy.', he: 'בברזיל, חברים זורקים קמח וביצים על ילד יום ההולדת.' },
    ],
    distractors: ['give', 'kick', 'do', 'wait'], confusables: ['kick'], difficulty: 1,
    tip: 'throw – זורקים ביד. kick – בועטים ברגל.',
    picture: 'throw',
    clozes: [{ sentence: '___ the ball with your hands!', he: 'זרוק את הכדור עם הידיים!', options: ['Throw', 'Sweet', 'July', 'Flour'] }],
  },
];

export const WORD_BY_ID: Record<string, VocabWord> = Object.fromEntries(VOCABULARY.map((w) => [w.id, w]));

export function wordsOnPage(page: number): VocabWord[] {
  return VOCABULARY.filter((w) => w.page === page);
}

/**
 * Picture questions: words that should never appear together as options,
 * because their pictures could be confused.
 */
export const PICTURE_CONFLICTS: string[][] = [
  ['goal', 'kick', 'throw'],
  ['bathroom', 'toilet'],
  ['classroom', 'student'],
  ['piano', 'song', 'guitar'],
  ['building', 'flat'],
];

/** Helper words used in exercises – NOT part of the required list. */
export const HELPER_WORDS: Record<string, string> = {
  fourteen: 'ארבע־עשרה (14) – מילת עזר',
  flower: 'פרח – מילת עזר',
};
