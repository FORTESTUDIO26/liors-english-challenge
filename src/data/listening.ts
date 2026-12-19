import type { Passage } from '../types';

/**
 * Original listening texts. Every question can be answered from the
 * transcript; `evidence` holds the index of the line with the answer.
 * Speakers: if a passage has speakers it is read as a dialogue (two voices
 * when available).
 */
export const LISTENING: Passage[] = [
  {
    id: 'l1', kind: 'listening', title: 'Meet Emma', titleHe: 'הכירו את אמה', format: 'תיאור אישי', level: 1, illustration: 'goal',
    lines: [
      { text: 'Hi! My name is Emma.', he: 'היי! קוראים לי אמה.' },
      { text: 'I am eleven years old.', he: 'אני בת אחת־עשרה.' },
      { text: 'I live in a small town in England.', he: 'אני גרה בעיירה קטנה באנגליה.' },
      { text: 'My hobby is football.', he: 'התחביב שלי הוא כדורגל.' },
      { text: 'I kick the ball into the goal every day.', he: 'אני בועטת בכדור לתוך השער כל יום.' },
      { text: 'I also play the piano.', he: 'אני גם מנגנת בפסנתר.' },
      { text: 'My favorite song is about a big red bus.', he: 'השיר האהוב עליי הוא על אוטובוס אדום גדול.' },
    ],
    questions: [
      { id: 'q1', type: 'mc', q: 'How old is Emma?', qHe: 'בת כמה אמה?', options: ['ten', 'eleven', 'twelve'], answer: 1, evidence: [1], explainHe: 'אמה אומרת: I am eleven years old – היא בת 11.' },
      { id: 'q2', type: 'mc', q: "What is Emma's hobby?", qHe: 'מה התחביב של אמה?', options: ['football', 'dancing', 'swimming'], answer: 0, evidence: [3], explainHe: 'My hobby is football – התחביב שלה כדורגל.' },
      { id: 'q3', type: 'tf', q: 'Emma plays the guitar.', qHe: 'אמה מנגנת בגיטרה.', options: ['True', 'False'], answer: 1, evidence: [5], explainHe: 'אמה אומרת I also play the piano – היא מנגנת בפסנתר, לא בגיטרה.' },
      { id: 'q4', type: 'mc', q: 'Where does Emma kick the ball?', qHe: 'לאן אמה בועטת בכדור?', options: ['into the goal', 'into the house', 'into the classroom'], answer: 0, evidence: [4], explainHe: 'I kick the ball into the goal – לתוך השער.' },
      { id: 'q5', type: 'mc', q: 'What is her favorite song about?', qHe: 'על מה השיר האהוב עליה?', options: ['a cat', 'a birthday', 'a big red bus'], answer: 2, evidence: [6], explainHe: 'My favorite song is about a big red bus.' },
      { id: 'q6', type: 'picture', q: 'Which instrument does Emma play?', qHe: 'באיזה כלי נגינה אמה מנגנת?', options: ['piano', 'guitar'], pictures: ['piano', 'guitar'], answer: 0, evidence: [5], explainHe: 'I also play the piano – פסנתר.' },
    ],
  },
  {
    id: 'l2', kind: 'listening', title: 'My School', titleHe: 'בית הספר שלי', format: 'תיאור בית ספר', level: 1, illustration: 'classroom',
    lines: [
      { text: 'My name is Ben.', he: 'קוראים לי בן.' },
      { text: 'My school is a special school.', he: 'בית הספר שלי הוא בית ספר מיוחד.' },
      { text: 'There are forty students in every class.', he: 'יש ארבעים תלמידים בכל כיתה.' },
      { text: 'Our classroom is big and blue.', he: 'הכיתה שלנו גדולה וכחולה.' },
      { text: "We eat lunch in the dining room at twelve o'clock.", he: 'אנחנו אוכלים ארוחת צהריים בחדר האוכל בשעה שתים־עשרה.' },
      { text: 'My favorite subject is art.', he: 'המקצוע האהוב עליי הוא אומנות.' },
      { text: 'On Thursday, we go on a trip to the zoo.', he: 'ביום חמישי אנחנו יוצאים לטיול לגן החיות.' },
    ],
    questions: [
      { id: 'q1', type: 'mc', q: 'How many students are there in every class?', qHe: 'כמה תלמידים יש בכל כיתה?', options: ['fourteen', 'forty', 'four'], answer: 1, evidence: [2], explainHe: 'There are forty students – ארבעים (40). fourteen זה 14.' },
      { id: 'q2', type: 'mc', q: 'What color is the classroom?', qHe: 'באיזה צבע הכיתה?', options: ['red', 'green', 'blue'], answer: 2, evidence: [3], explainHe: 'Our classroom is big and blue – כחולה.' },
      { id: 'q3', type: 'mc', q: 'Where do they eat lunch?', qHe: 'איפה הם אוכלים ארוחת צהריים?', options: ['in the dining room', 'in the classroom', 'outside'], answer: 0, evidence: [4], explainHe: 'We eat lunch in the dining room – בחדר האוכל.' },
      { id: 'q4', type: 'mc', q: "What is Ben's favorite subject?", qHe: 'מה המקצוע האהוב על בן?', options: ['English', 'art', 'math'], answer: 1, evidence: [5], explainHe: 'My favorite subject is art – אומנות.' },
      { id: 'q5', type: 'mc', q: 'What day is the trip?', qHe: 'באיזה יום הטיול?', options: ['Tuesday', 'Friday', 'Thursday'], answer: 2, evidence: [6], explainHe: 'On Thursday – ביום חמישי.' },
      { id: 'q6', type: 'tf', q: 'The trip is to the zoo.', qHe: 'הטיול הוא לגן החיות.', options: ['True', 'False'], answer: 0, evidence: [6], explainHe: 'a trip to the zoo – נכון.' },
    ],
  },
  {
    id: 'l3', kind: 'listening', title: 'My New Flat', titleHe: 'הדירה החדשה שלי', format: 'תיאור דירה', level: 2, illustration: 'building',
    lines: [
      { text: "Hello! I'm Sara.", he: 'שלום! אני שרה.' },
      { text: 'We live in a new flat.', he: 'אנחנו גרים בדירה חדשה.' },
      { text: 'The flat is on the third floor of a tall building.', he: 'הדירה נמצאת בקומה השלישית של בניין גבוה.' },
      { text: 'It has three bedrooms, a kitchen and two bathrooms.', he: 'יש בה שלושה חדרי שינה, מטבח ושני חדרי אמבטיה.' },
      { text: 'My room is pink and white.', he: 'החדר שלי ורוד ולבן.' },
      { text: 'There is a big green sofa in the living room.', he: 'יש ספה ירוקה גדולה בסלון.' },
      { text: 'My dad teaches music, so we have a piano and a guitar.', he: 'אבא שלי מלמד מוזיקה, ולכן יש לנו פסנתר וגיטרה.' },
      { text: 'I like our new flat a lot!', he: 'אני מאוד אוהבת את הדירה החדשה שלנו!' },
    ],
    questions: [
      { id: 'q1', type: 'mc', q: 'The flat is on the ___ floor.', qHe: 'הדירה נמצאת בקומה ה...', options: ['first', 'third', 'tenth'], answer: 1, evidence: [2], explainHe: 'on the third floor – בקומה השלישית.' },
      { id: 'q2', type: 'mc', q: 'How many bathrooms are there?', qHe: 'כמה חדרי אמבטיה יש?', options: ['one', 'two', 'three'], answer: 1, evidence: [3], explainHe: 'two bathrooms – שניים. (three זה מספר חדרי השינה.)' },
      { id: 'q3', type: 'mc', q: 'What color is the sofa?', qHe: 'באיזה צבע הספה?', options: ['green', 'pink', 'blue'], answer: 0, evidence: [5], explainHe: 'a big green sofa – ירוקה.' },
      { id: 'q4', type: 'mc', q: "What does Sara's dad teach?", qHe: 'מה אבא של שרה מלמד?', options: ['English', 'math', 'music'], answer: 2, evidence: [6], explainHe: 'My dad teaches music – מוזיקה.' },
      { id: 'q5', type: 'tf', q: "Sara's room is pink and white.", qHe: 'החדר של שרה ורוד ולבן.', options: ['True', 'False'], answer: 0, evidence: [4], explainHe: 'My room is pink and white – נכון.' },
      { id: 'q6', type: 'tf', q: 'There is a piano in the flat.', qHe: 'יש פסנתר בדירה.', options: ['True', 'False'], answer: 0, evidence: [6], explainHe: 'we have a piano and a guitar – נכון.' },
    ],
  },
  {
    id: 'l4', kind: 'listening', title: 'A Birthday Party', titleHe: 'מסיבת יום הולדת', format: 'סיפור אישי', level: 2, illustration: 'candy',
    lines: [
      { text: 'My name is Lucas, and I live in Brazil.', he: 'קוראים לי לוקאס, ואני גר בברזיל.' },
      { text: 'My birthday is on the tenth of July.', he: 'יום ההולדת שלי בעשרה ביולי.' },
      { text: 'Everyone comes to my party: my family and all my friends.', he: 'כולם באים למסיבה שלי: המשפחה שלי וכל החברים שלי.' },
      { text: 'We eat a lot of candy and a big sweet cake.', he: 'אנחנו אוכלים הרבה ממתקים ועוגה מתוקה גדולה.' },
      { text: 'Then we play games outside.', he: 'אחר כך אנחנו משחקים משחקים בחוץ.' },
      { text: 'In Brazil, my friends throw eggs and flour on me!', he: 'בברזיל, החברים שלי זורקים עליי ביצים וקמח!' },
      { text: 'It is funny, but I am very wet and white!', he: 'זה מצחיק, אבל אני מאוד רטוב ולבן!' },
    ],
    questions: [
      { id: 'q1', type: 'mc', q: "When is Lucas's birthday?", qHe: 'מתי יום ההולדת של לוקאס?', options: ['the tenth of June', 'the tenth of July', 'the seventh of July'], answer: 1, evidence: [1], explainHe: 'on the tenth of July – בעשרה ביולי.' },
      { id: 'q2', type: 'mc', q: 'Where does Lucas live?', qHe: 'איפה לוקאס גר?', options: ['in Israel', 'in England', 'in Brazil'], answer: 2, evidence: [0], explainHe: 'I live in Brazil – בברזיל.' },
      { id: 'q3', type: 'mc', q: 'What do they do after they eat?', qHe: 'מה הם עושים אחרי האוכל?', options: ['They play games outside.', 'They go to school.', 'They sleep.'], answer: 0, evidence: [4], explainHe: 'Then we play games outside – then = אחר כך.' },
      { id: 'q4', type: 'mc', q: 'What do his friends throw on Lucas?', qHe: 'מה החברים זורקים על לוקאס?', options: ['candy', 'eggs and flour', 'water'], answer: 1, evidence: [5], explainHe: 'my friends throw eggs and flour on me – ביצים וקמח.' },
      { id: 'q5', type: 'tf', q: 'Lucas is dry after the party.', qHe: 'לוקאס יבש אחרי המסיבה.', options: ['True', 'False'], answer: 1, evidence: [6], explainHe: 'I am very wet – הוא רטוב מאוד, לא יבש.' },
    ],
  },
  {
    id: 'l5', kind: 'listening', title: 'At the Party Store', titleHe: 'בחנות למסיבות', format: 'שיחה בחנות', level: 2, illustration: 'balloons',
    lines: [
      { speaker: 'Shopkeeper', text: 'Hello! Can I help you?', he: 'שלום! אפשר לעזור לך?' },
      { speaker: 'Tom', text: 'Yes, please. My birthday party is on Friday.', he: 'כן, בבקשה. מסיבת יום ההולדת שלי ביום שישי.' },
      { speaker: 'Shopkeeper', text: 'Do you want balloons?', he: 'אתה רוצה בלונים?' },
      { speaker: 'Tom', text: 'Yes. I want twenty blue balloons.', he: 'כן. אני רוצה עשרים בלונים כחולים.' },
      { speaker: 'Shopkeeper', text: 'Do you want party hats?', he: 'אתה רוצה כובעי מסיבה?' },
      { speaker: 'Tom', text: 'No, thank you. I want ten gift bags and some candy.', he: 'לא, תודה. אני רוצה עשר שקיות הפתעה וקצת ממתקים.' },
      { speaker: 'Shopkeeper', text: "Here you are. That's forty shekels.", he: 'בבקשה. זה ארבעים שקלים.' },
      { speaker: 'Tom', text: 'Thank you!', he: 'תודה!' },
    ],
    questions: [
      { id: 'q1', type: 'tf', q: "Tom's party is on Friday.", qHe: 'המסיבה של תום ביום שישי.', options: ['True', 'False'], answer: 0, evidence: [1], explainHe: 'My birthday party is on Friday – נכון.' },
      { id: 'q2', type: 'tf', q: 'Tom wants red balloons.', qHe: 'תום רוצה בלונים אדומים.', options: ['True', 'False'], answer: 1, evidence: [3], explainHe: 'twenty blue balloons – כחולים, לא אדומים.' },
      { id: 'q3', type: 'tf', q: 'Tom wants twenty balloons.', qHe: 'תום רוצה עשרים בלונים.', options: ['True', 'False'], answer: 0, evidence: [3], explainHe: 'I want twenty blue balloons – עשרים.' },
      { id: 'q4', type: 'tf', q: 'Tom wants party hats.', qHe: 'תום רוצה כובעי מסיבה.', options: ['True', 'False'], answer: 1, evidence: [5], explainHe: 'No, thank you – הוא לא רוצה כובעים.' },
      { id: 'q5', type: 'tf', q: 'Tom wants ten gift bags.', qHe: 'תום רוצה עשר שקיות הפתעה.', options: ['True', 'False'], answer: 0, evidence: [5], explainHe: 'I want ten gift bags – נכון.' },
      { id: 'q6', type: 'tf', q: 'The price is forty shekels.', qHe: 'המחיר הוא ארבעים שקלים.', options: ['True', 'False'], answer: 0, evidence: [6], explainHe: "That's forty shekels – ארבעים." },
      { id: 'q7', type: 'mc', q: 'What does Tom NOT buy?', qHe: 'מה תום לא קונה?', options: ['balloons', 'party hats', 'candy'], answer: 1, evidence: [4, 5], explainHe: 'על כובעי המסיבה תום אומר No, thank you.' },
    ],
  },
  {
    id: 'l6', kind: 'listening', title: 'A School Trip', titleHe: 'טיול שנתי', format: 'שיחה', level: 3, illustration: 'trip',
    lines: [
      { speaker: 'Teacher', text: 'Good morning, class! Today is our class trip to the sea.', he: 'בוקר טוב, כיתה! היום הטיול הכיתתי שלנו לים.' },
      { speaker: 'Dan', text: 'Great! Is the bus here?', he: 'מעולה! האוטובוס כאן?' },
      { speaker: 'Teacher', text: "Not yet. We wait for the bus at eight o'clock, next to the building.", he: 'עוד לא. אנחנו מחכים לאוטובוס בשעה שמונה, ליד הבניין.' },
      { speaker: 'Dan', text: 'I have my water and two sandwiches. I am ready!', he: 'יש לי מים ושני כריכים. אני מוכן!' },
      { speaker: 'Teacher', text: "Good. Please don't forget your hat. It is hot outside.", he: 'יופי. בבקשה אל תשכח את הכובע. חם בחוץ.' },
      { speaker: 'Dan', text: 'Are the other classes on the trip, too?', he: 'גם הכיתות האחרות בטיול?' },
      { speaker: 'Teacher', text: 'Yes. There are forty students on the bus. Everyone is happy!', he: 'כן. יש ארבעים תלמידים באוטובוס. כולם שמחים!' },
    ],
    questions: [
      { id: 'q1', type: 'mc', q: 'Where is the trip?', qHe: 'לאן הטיול?', options: ['to the zoo', 'to the sea', 'to a museum'], answer: 1, evidence: [0], explainHe: 'our class trip to the sea – לים.' },
      { id: 'q2', type: 'mc', q: 'What time do they wait for the bus?', qHe: 'באיזו שעה מחכים לאוטובוס?', options: ["at eight o'clock", "at nine o'clock", "at ten o'clock"], answer: 0, evidence: [2], explainHe: "at eight o'clock – בשמונה." },
      { id: 'q3', type: 'tf', q: 'Dan has two sandwiches.', qHe: 'לדן יש שני כריכים.', options: ['True', 'False'], answer: 0, evidence: [3], explainHe: 'two sandwiches – נכון.' },
      { id: 'q4', type: 'mc', q: 'Why does Dan need a hat?', qHe: 'למה דן צריך כובע?', options: ['It is cold.', 'It is hot outside.', 'It is raining.'], answer: 1, evidence: [4], explainHe: 'It is hot outside – חם בחוץ.' },
      { id: 'q5', type: 'mc', q: 'How many students are on the bus?', qHe: 'כמה תלמידים באוטובוס?', options: ['forty', 'fourteen', 'twenty'], answer: 0, evidence: [6], explainHe: 'There are forty students – ארבעים.' },
      { id: 'q6', type: 'mc', q: 'Where do they wait for the bus?', qHe: 'איפה מחכים לאוטובוס?', options: ['in the classroom', 'in the dining room', 'next to the building'], answer: 2, evidence: [2], explainHe: 'next to the building – ליד הבניין.' },
    ],
  },
  {
    id: 'l7', kind: 'listening', title: 'My Favorite Hobby', titleHe: 'התחביב האהוב עליי', format: 'תיאור תחביב', level: 3, illustration: 'ribbon',
    lines: [
      { text: "Hi, I'm Mia, and I'm ten years old.", he: 'היי, אני מיה, ואני בת עשר.' },
      { text: 'My favorite hobby is rhythmic gymnastics.', he: 'התחביב האהוב עליי הוא התעמלות אומנותית.' },
      { text: 'I train every Monday and Wednesday after school.', he: 'אני מתאמנת כל יום שני ורביעי אחרי בית הספר.' },
      { text: 'My coach, Anna, is kind and very strong.', he: 'המאמנת שלי, אנה, אדיבה וחזקה מאוד.' },
      { text: 'She teaches us to dance with a ribbon and a ball.', he: 'היא מלמדת אותנו לרקוד עם סרט וכדור.' },
      { text: 'My friend Lily and I are in the same group.', he: 'החברה שלי לילי ואני באותה קבוצה.' },
      { text: 'We are not tired after training. We are happy!', he: 'אנחנו לא עייפות אחרי האימון. אנחנו שמחות!' },
      { text: 'Our next show is in July.', he: 'ההופעה הבאה שלנו ביולי.' },
    ],
    questions: [
      { id: 'q1', type: 'mc', q: 'How old is Mia?', qHe: 'בת כמה מיה?', options: ['ten', 'eleven', 'twelve'], answer: 0, evidence: [0], explainHe: "I'm ten years old – בת עשר." },
      { id: 'q2', type: 'mc', q: 'When does Mia train?', qHe: 'מתי מיה מתאמנת?', options: ['every day', 'on Monday and Wednesday', 'on Sunday and Tuesday'], answer: 1, evidence: [2], explainHe: 'every Monday and Wednesday – בימי שני ורביעי.' },
      { id: 'q3', type: 'mc', q: 'Who is Anna?', qHe: 'מי זאת אנה?', options: ["Mia's coach", "Mia's sister", "Mia's teacher at school"], answer: 0, evidence: [3], explainHe: 'My coach, Anna – המאמנת שלה.' },
      { id: 'q4', type: 'tf', q: 'Mia and Lily are in the same group.', qHe: 'מיה ולילי באותה קבוצה.', options: ['True', 'False'], answer: 0, evidence: [5], explainHe: 'Lily and I are in the same group – נכון.' },
      { id: 'q5', type: 'tf', q: 'The girls are tired after training.', qHe: 'הבנות עייפות אחרי האימון.', options: ['True', 'False'], answer: 1, evidence: [6], explainHe: 'We are not tired – הן לא עייפות.' },
      { id: 'q6', type: 'mc', q: 'When is the next show?', qHe: 'מתי ההופעה הבאה?', options: ['in June', 'on Friday', 'in July'], answer: 2, evidence: [7], explainHe: 'Our next show is in July – ביולי.' },
      { id: 'q7', type: 'picture', q: 'What does Anna teach them to dance with?', qHe: 'עם מה אנה מלמדת אותן לרקוד?', options: ['a ribbon and a ball', 'a guitar'], pictures: ['ribbon', 'guitar'], answer: 0, evidence: [4], explainHe: 'with a ribbon and a ball – סרט וכדור.' },
    ],
  },
  {
    id: 'l8', kind: 'listening', title: 'A Special Day', titleHe: 'יום מיוחד', format: 'שיחה בבית', level: 3, illustration: 'gift',
    lines: [
      { speaker: 'Mom', text: 'Ella, today is a special day. Do you know the date?', he: 'אלה, היום יום מיוחד. את יודעת מה התאריך?' },
      { speaker: 'Ella', text: "Yes! It's the fifth of July. It's Grandpa's birthday!", he: 'כן! היום החמישה ביולי. יום ההולדת של סבא!' },
      { speaker: 'Mom', text: "That's right. He is seventy today.", he: 'נכון. הוא בן שבעים היום.' },
      { speaker: 'Ella', text: 'Can I give him a present?', he: 'אני יכולה לתת לו מתנה?' },
      { speaker: 'Mom', text: 'Of course. What is your present?', he: 'ברור. מה המתנה שלך?' },
      { speaker: 'Ella', text: 'A song! I play it on my guitar.', he: 'שיר! אני מנגנת אותו בגיטרה שלי.' },
      { speaker: 'Mom', text: 'Wonderful. Then we eat cake in the dining room.', he: 'נפלא. אחר כך נאכל עוגה בחדר האוכל.' },
      { speaker: 'Ella', text: 'Yummy! I am ready!', he: 'טעים! אני מוכנה!' },
    ],
    questions: [
      { id: 'q1', type: 'mc', q: 'What is the date today?', qHe: 'מה התאריך היום?', options: ['the fifth of July', 'the fifteenth of July', 'the fifth of June'], answer: 0, evidence: [1], explainHe: "It's the fifth of July – החמישה ביולי." },
      { id: 'q2', type: 'mc', q: 'Whose birthday is it?', qHe: 'של מי יום ההולדת?', options: ["Mom's", "Grandpa's", "Ella's"], answer: 1, evidence: [1], explainHe: "It's Grandpa's birthday – של סבא." },
      { id: 'q3', type: 'mc', q: 'How old is Grandpa today?', qHe: 'בן כמה סבא היום?', options: ['seventeen', 'forty', 'seventy'], answer: 2, evidence: [2], explainHe: 'He is seventy today – שבעים.' },
      { id: 'q4', type: 'mc', q: "What is Ella's present?", qHe: 'מה המתנה של אלה?', options: ['a song', 'a cake', 'a book'], answer: 0, evidence: [5], explainHe: 'A song! – שיר.' },
      { id: 'q5', type: 'tf', q: 'Ella plays the piano.', qHe: 'אלה מנגנת בפסנתר.', options: ['True', 'False'], answer: 1, evidence: [5], explainHe: 'I play it on my guitar – בגיטרה, לא בפסנתר.' },
      { id: 'q6', type: 'mc', q: 'Where do they eat cake?', qHe: 'איפה הם אוכלים עוגה?', options: ['outside', 'in the dining room', 'in the classroom'], answer: 1, evidence: [6], explainHe: 'we eat cake in the dining room – בחדר האוכל.' },
    ],
  },

  /* ------------------------- exam-only texts ------------------------- */
  {
    id: 'lxa', kind: 'listening', examOnly: true, title: 'Party in the Park', titleHe: 'מסיבה בפארק', format: 'שיחת טלפון', level: 2, illustration: 'balloons',
    lines: [
      { speaker: 'Dana', text: 'Hi, Maya! My birthday party is on Saturday.', he: 'היי מאיה! מסיבת יום ההולדת שלי בשבת.' },
      { speaker: 'Maya', text: 'Great! Is it at your house?', he: 'מעולה! היא בבית שלך?' },
      { speaker: 'Dana', text: "No, it's in the park, near my building.", he: 'לא, היא בפארק, ליד הבניין שלי.' },
      { speaker: 'Maya', text: 'What do I need?', he: 'מה אני צריכה?' },
      { speaker: 'Dana', text: 'Bring a hat. It is hot outside. We play football and eat candy.', he: 'תביאי כובע. חם בחוץ. אנחנו משחקים כדורגל ואוכלים ממתקים.' },
      { speaker: 'Maya', text: 'Super! I can bring my guitar, too.', he: 'סופר! אני יכולה להביא גם את הגיטרה שלי.' },
      { speaker: 'Dana', text: 'Yes, please! Everyone loves your songs.', he: 'כן, בבקשה! כולם אוהבים את השירים שלך.' },
    ],
    questions: [
      { id: 'q1', type: 'mc', q: 'When is the party?', options: ['on Friday', 'on Saturday', 'on Sunday'], answer: 1, evidence: [0], explainHe: 'My birthday party is on Saturday – בשבת.' },
      { id: 'q2', type: 'mc', q: 'Where is the party?', options: ['at Dana’s house', 'at school', 'in the park'], answer: 2, evidence: [2], explainHe: "it's in the park – בפארק." },
      { id: 'q3', type: 'mc', q: 'Why does Maya need a hat?', options: ['It is hot outside.', 'It is cold.', 'It is a party hat.'], answer: 0, evidence: [4], explainHe: 'It is hot outside – חם בחוץ.' },
      { id: 'q4', type: 'mc', q: 'What can Maya bring?', options: ['her piano', 'her guitar', 'a cake'], answer: 1, evidence: [5], explainHe: 'I can bring my guitar – גיטרה.' },
      { id: 'q5', type: 'tf', q: 'They play football at the party.', options: ['True', 'False'], answer: 0, evidence: [4], explainHe: 'We play football – נכון.' },
    ],
  },
  {
    id: 'lxb', kind: 'listening', examOnly: true, title: 'Mr. Brown’s Class', titleHe: 'הכיתה של מר בראון', format: 'תיאור', level: 2, illustration: 'classroom',
    lines: [
      { text: 'Hello! I am Mr. Brown, and I teach English.', he: 'שלום! אני מר בראון, ואני מלמד אנגלית.' },
      { text: 'My classroom is on the first floor.', he: 'הכיתה שלי בקומה הראשונה.' },
      { text: 'It is big and yellow.', he: 'היא גדולה וצהובה.' },
      { text: 'There are twenty-five students in my class.', he: 'יש עשרים וחמישה תלמידים בכיתה שלי.' },
      { text: 'We study English every Sunday, Tuesday and Thursday.', he: 'אנחנו לומדים אנגלית כל יום ראשון, שלישי וחמישי.' },
      { text: 'The students are funny and smart.', he: 'התלמידים מצחיקים וחכמים.' },
      { text: 'Our class trip is in May.', he: 'הטיול הכיתתי שלנו במאי.' },
    ],
    questions: [
      { id: 'q1', type: 'mc', q: 'What does Mr. Brown teach?', options: ['math', 'English', 'music'], answer: 1, evidence: [0], explainHe: 'I teach English – אנגלית.' },
      { id: 'q2', type: 'tf', q: 'The classroom is yellow.', options: ['True', 'False'], answer: 0, evidence: [2], explainHe: 'It is big and yellow – נכון.' },
      { id: 'q3', type: 'mc', q: 'How many students are in the class?', options: ['twenty', 'forty', 'twenty-five'], answer: 2, evidence: [3], explainHe: 'twenty-five students – 25.' },
      { id: 'q4', type: 'mc', q: 'Which day do they NOT study English?', options: ['Monday', 'Sunday', 'Tuesday'], answer: 0, evidence: [4], explainHe: 'Sunday, Tuesday and Thursday – אין Monday.' },
      { id: 'q5', type: 'mc', q: 'When is the class trip?', options: ['in July', 'in May', 'in June'], answer: 1, evidence: [6], explainHe: 'Our class trip is in May – במאי.' },
    ],
  },
  {
    id: 'lxc', kind: 'listening', examOnly: true, title: 'A Cake for Shir', titleHe: 'עוגה לשיר', format: 'שיחה במטבח', level: 2, illustration: 'flour',
    lines: [
      { speaker: 'Tom', text: 'Grandma, what do we need for the cake?', he: 'סבתא, מה אנחנו צריכים לעוגה?' },
      { speaker: 'Grandma', text: 'We need flour, eggs and sugar.', he: 'אנחנו צריכים קמח, ביצים וסוכר.' },
      { speaker: 'Tom', text: 'How many eggs?', he: 'כמה ביצים?' },
      { speaker: 'Grandma', text: 'Four eggs, please. And two cups of flour.', he: 'ארבע ביצים, בבקשה. ושתי כוסות קמח.' },
      { speaker: 'Tom', text: 'Is the cake for my sister, Shir?', he: 'העוגה בשביל אחותי, שיר?' },
      { speaker: 'Grandma', text: 'Yes. She is nine today!', he: 'כן. היא בת תשע היום!' },
      { speaker: 'Tom', text: 'Then she is ready for a sweet surprise!', he: 'אז היא מוכנה להפתעה מתוקה!' },
    ],
    questions: [
      { id: 'q1', type: 'mc', q: 'How many eggs do they need?', options: ['two', 'four', 'nine'], answer: 1, evidence: [3], explainHe: 'Four eggs – ארבע.' },
      { id: 'q2', type: 'mc', q: 'How many cups of flour do they need?', options: ['two', 'four', 'one'], answer: 0, evidence: [3], explainHe: 'two cups of flour – שתיים.' },
      { id: 'q3', type: 'mc', q: 'Who is the cake for?', options: ['Grandma', 'Tom', "Tom's sister"], answer: 2, evidence: [4, 5], explainHe: 'the cake for my sister, Shir – לאחות של תום.' },
      { id: 'q4', type: 'mc', q: 'How old is Shir today?', options: ['nine', 'ten', 'four'], answer: 0, evidence: [5], explainHe: 'She is nine today – תשע.' },
      { id: 'q5', type: 'tf', q: 'They need candy for the cake.', options: ['True', 'False'], answer: 1, evidence: [1], explainHe: 'flour, eggs and sugar – אין candy.' },
    ],
  },
];

export const LISTENING_PRACTICE = LISTENING.filter((p) => !p.examOnly);
export const LISTENING_BY_ID: Record<string, Passage> = Object.fromEntries(LISTENING.map((p) => [p.id, p]));
