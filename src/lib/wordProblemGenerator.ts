export interface WordProblem {
  text: string;
  answer: number;
  options: number[];
  bonusPoints: number;
}

interface ProblemTemplate {
  generate: (difficulty: 'easy' | 'hard') => WordProblem;
}

const NAMES_BOYS = ['דָּנִי', 'מֹשֶׁה', 'יוֹסִי', 'אָבִי', 'רוֹנִי', 'עִידוֹ', 'נֹעַם', 'אִיתַי', 'אוּרִי', 'גִּיל', 'לִיאָם', 'עֹמֶר', 'אֱיָל', 'תּוֹם', 'שַׁי'];


const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const pickTwo = <T,>(arr: T[]): [T, T] => {
  const i = Math.floor(Math.random() * arr.length);
  let j = Math.floor(Math.random() * (arr.length - 1));
  if (j >= i) j++;
  return [arr[i], arr[j]];
};
const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateOptions = (correct: number): number[] => {
  const opts = new Set<number>([correct]);
  const offsets = [1, 2, 3, 5, 10, -1, -2, -3, -5];
  while (opts.size < 4) {
    const offset = pick(offsets);
    const wrong = correct + offset;
    if (wrong > 0 && wrong !== correct) {
      opts.add(wrong);
    }
  }
  return Array.from(opts).sort(() => Math.random() - 0.5);
};

const templates: ProblemTemplate[] = [
  // 1. Buying items
  {
    generate: (diff) => {
      const [name1, name2] = pickTwo(NAMES_BOYS);
      const items = pick(['סֻכָּרִיּוֹת', 'מַחְבָּרוֹת', 'עֶפְרוֹנוֹת', 'בּוּלִים', 'גּוּלוֹת', 'מַדְבֵּקוֹת']);
      const count = diff === 'easy' ? rand(2, 5) : rand(3, 8);
      const price = diff === 'easy' ? rand(2, 5) : rand(3, 10);
      const answer = count * price;
      return {
        text: `${name1} וְ${name2} קָנוּ ${count} ${items}. כָּל אֶחָד עוֹלֶה ${price} שְׁקָלִים. כַּמָּה שִׁילְּמוּ בְּסַךְ הַכֹּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 2. Sharing equally
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const friends = diff === 'easy' ? rand(2, 4) : rand(3, 6);
      const perPerson = diff === 'easy' ? rand(2, 5) : rand(3, 8);
      const total = friends * perPerson;
      const item = pick(['שׁוֹקוֹלָדִים', 'מַמְתַּקִּים', 'עוּגִיּוֹת', 'סֻכָּרִיּוֹת', 'גּוּלוֹת']);
      return {
        text: `לְ${name} יֵשׁ ${total} ${item} וְהוּא רוֹצֶה לְחַלֵּק אוֹתָם שָׁוֶה בְּשָׁוֶה בֵּין ${friends} חֲבֵרִים. כַּמָּה יְקַבֵּל כָּל חָבֵר?`,
        answer: perPerson,
        options: generateOptions(perPerson),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 3. Collection counting
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const had = diff === 'easy' ? rand(5, 15) : rand(10, 30);
      const got = diff === 'easy' ? rand(3, 8) : rand(5, 15);
      const item = pick(['מַדְבֵּקוֹת', 'גּוּלוֹת', 'קְלָפִים', 'בּוּלִים', 'חֲרוּזִים']);
      const answer = had + got;
      return {
        text: `לְ${name} הָיוּ ${had} ${item}. בְּיוֹם הַהֻלֶּדֶת קִיבֵּל עוֹד ${got}. כַּמָּה ${item} יֵשׁ לוֹ עַכְשָׁיו?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 4. Loss / giving away
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const gave = diff === 'easy' ? rand(2, 5) : rand(3, 10);
      const had = diff === 'easy' ? rand(gave + 3, gave + 10) : rand(gave + 5, gave + 20);
      const item = pick(['צַעֲצוּעִים', 'כַּדּוּרִים', 'סְפָרִים', 'בֻּבּוֹת', 'מְכוֹנִיּוֹת קְטַנּוֹת']);
      const answer = had - gave;
      return {
        text: `לְ${name} הָיוּ ${had} ${item}. הוּא נָתַן ${gave} לַחָבֵר שֶׁלּוֹ. כַּמָּה נִשְׁאֲרוּ לוֹ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 5. Groups/rows arrangement
  {
    generate: (diff) => {
      const rows = diff === 'easy' ? rand(2, 4) : rand(3, 6);
      const perRow = diff === 'easy' ? rand(3, 5) : rand(4, 8);
      const answer = rows * perRow;
      const item = pick(['כִּיסְאוֹת', 'שֻׁלְחָנוֹת', 'עֲצִיצִים', 'יְלָדִים', 'כּוֹסוֹת']);
      return {
        text: `בַּכִּיתָּה סִידְּרוּ ${item} בְּ-${rows} שׁוּרוֹת. בְּכָל שׁוּרָה יֵשׁ ${perRow} ${item}. כַּמָּה ${item} יֵשׁ בְּסַךְ הַכֹּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 6. Money change
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const paid = diff === 'easy' ? pick([10, 20]) : pick([20, 50]);
      const cost = diff === 'easy' ? rand(3, paid - 2) : rand(5, paid - 5);
      const answer = paid - cost;
      const item = pick(['גְּלִידָה', 'כָּרִיךְ', 'מִיץ', 'שׁוֹקוֹלָד', 'עוּגָה']);
      return {
        text: `${name} קָנָה ${item} בְּ-${cost} שְׁקָלִים וְשִׁילֵּם עִם שְׁטָר שֶׁל ${paid} שְׁקָלִים. כַּמָּה עוֹדֵף יְקַבֵּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 7. Time problem
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const startHour = rand(8, 14);
      const duration = diff === 'easy' ? rand(1, 3) : rand(2, 5);
      const answer = startHour + duration;
      const activity = pick(['שִׁיעוּר מוּזִיקָה', 'חוּג צִיּוּר', 'אִימּוּן כַּדּוּרֶגֶל', 'שִׁיעוּר שְׂחִיָּה', 'חוּג רוֹבּוֹטִיקָה']);
      return {
        text: `${name} הִתְחִיל ${activity} בְּשָׁעָה ${startHour}:00. הַשִּׁיעוּר נִמְשַׁךְ ${duration} שָׁעוֹת. בְּאֵיזוֹ שָׁעָה הוּא יְסַיֵּם?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 8. Comparison
  {
    generate: (diff) => {
      const [name1, name2] = pickTwo(NAMES_BOYS);
      const count1 = diff === 'easy' ? rand(5, 12) : rand(10, 25);
      const count2 = diff === 'easy' ? rand(3, count1 - 1) : rand(5, count1 - 2);
      const answer = count1 - count2;
      const item = pick(['גּוּלוֹת', 'מַדְבֵּקוֹת', 'קְלָפִים', 'סְפָרִים', 'צַעֲצוּעִים']);
      return {
        text: `לְ${name1} יֵשׁ ${count1} ${item} וּלְ${name2} יֵשׁ ${count2} ${item}. בְּכַמָּה יוֹתֵר ${item} יֵשׁ לְ${name1}?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 9. Multi-step: buy and share
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const packs = diff === 'easy' ? rand(2, 3) : rand(2, 5);
      const perPack = diff === 'easy' ? rand(4, 6) : rand(5, 10);
      const answer = packs * perPack;
      const item = pick(['נַקְנִיקִיּוֹת', 'לַחְמָנִיּוֹת', 'כַּדּוּרֵי שׁוֹקוֹלָד', 'עוּגִיּוֹת', 'פִּיצוֹת קְטַנּוֹת']);
      return {
        text: `${name} הֵכִין מְסִיבָּה וְקָנָה ${packs} חֲבִילוֹת שֶׁל ${item}. בְּכָל חֲבִילָה יֵשׁ ${perPack}. כַּמָּה ${item} יֵשׁ לוֹ בְּסַךְ הַכֹּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 10. Distance/travel
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const toSchool = diff === 'easy' ? rand(2, 5) : rand(3, 8);
      const answer = toSchool * 2;
      return {
        text: `${name} הוֹלֵךְ לְבֵית הַסֵּפֶר בָּרֶגֶל. הַמֶּרְחָק מֵהַבַּיִת לְבֵית הַסֵּפֶר הוּא ${toSchool} דַּקּוֹת. כַּמָּה דַּקּוֹת הוּא הוֹלֵךְ כָּל יוֹם הָלוֹךְ וָחֲזוֹר?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 11. Garden/planting
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const total = diff === 'easy' ? rand(8, 15) : rand(12, 25);
      const died = diff === 'easy' ? rand(1, 3) : rand(2, 5);
      const answer = total - died;
      return {
        text: `${name} שָׁתַל ${total} פְּרָחִים בַּגִּינָה. ${died} פְּרָחִים הִתְיַבְּשׁוּ. כַּמָּה פְּרָחִים נִשְׁאֲרוּ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 12. Age problem
  {
    generate: (diff) => {
      const [name1, name2] = pickTwo(NAMES_BOYS);
      const age1 = diff === 'easy' ? rand(6, 10) : rand(7, 12);
      const ageDiff = diff === 'easy' ? rand(2, 4) : rand(3, 6);
      const answer = age1 + ageDiff;
      return {
        text: `${name1} בֶּן ${age1}. ${name2} גָּדוֹל מִמֶּנּוּ בְּ-${ageDiff} שָׁנִים. בֶּן כַּמָּה ${name2}?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 13. Fruit basket
  {
    generate: (diff) => {
      const fruit1 = pick(['תַּפּוּחִים', 'תַּפּוּזִים', 'בַּנָּנוֹת', 'אֲגַסִּים']);
      const fruit2 = pick(['אֲבַטִּיחִים', 'מְלוֹנִים', 'אֲנָנָסִים', 'מַנְגּוֹאִים']);
      const count1 = diff === 'easy' ? rand(3, 8) : rand(5, 15);
      const count2 = diff === 'easy' ? rand(2, 6) : rand(4, 12);
      const answer = count1 + count2;
      return {
        text: `בְּסַלַּת הַפֵּירוֹת יֵשׁ ${count1} ${fruit1} וְ-${count2} ${fruit2}. כַּמָּה פֵּירוֹת יֵשׁ בְּסַךְ הַכֹּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 14. Pages in a book
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const read = diff === 'easy' ? rand(10, 20) : rand(15, 40);
      const left = diff === 'easy' ? rand(5, 15) : rand(10, 30);
      const answer = read + left;
      return {
        text: `${name} קוֹרֵא סֵפֶר. הוּא כְּבָר קָרָא ${read} עַמּוּדִים וְנִשְׁאֲרוּ עוֹד ${left} עַמּוּדִים. כַּמָּה עַמּוּדִים יֵשׁ בַּסֵּפֶר?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 15. Classroom
  {
    generate: (diff) => {
      const boys = diff === 'easy' ? rand(8, 14) : rand(10, 18);
      const girls = diff === 'easy' ? rand(8, 14) : rand(10, 18);
      const absent = diff === 'easy' ? rand(2, 4) : rand(3, 6);
      const answer = boys + girls - absent;
      return {
        text: `בַּכִּיתָּה יֵשׁ ${boys} בָּנִים וְ-${girls} בָּנוֹת. הַיּוֹם חֲסֵרִים ${absent} תַּלְמִידִים. כַּמָּה תַּלְמִידִים נִמְצָאִים בַּכִּיתָּה?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 16. Saving money
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const perWeek = diff === 'easy' ? rand(5, 10) : rand(8, 15);
      const weeks = diff === 'easy' ? rand(2, 4) : rand(3, 6);
      const answer = perWeek * weeks;
      return {
        text: `${name} חוֹסֵךְ ${perWeek} שְׁקָלִים כָּל שָׁבוּעַ. כַּמָּה כֶּסֶף יִהְיֶה לוֹ אַחֲרֵי ${weeks} שָׁבוּעוֹת?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 17. Animals in the zoo
  {
    generate: (diff) => {
      const animal1 = pick(['קוֹפִים', 'ג\'ִירָפוֹת', 'פִּילִים', 'זֶבְרוֹת', 'אֲרָיוֹת']);
      const animal2 = pick(['תּוּכִּים', 'פִּינְגְּוִינִים', 'דֻּבִּים', 'נְחָשִׁים', 'צָבִים']);
      const count1 = diff === 'easy' ? rand(3, 8) : rand(5, 12);
      const count2 = diff === 'easy' ? rand(2, 6) : rand(4, 10);
      const answer = count1 + count2;
      return {
        text: `בְּגַן הַחַיּוֹת יֵשׁ ${count1} ${animal1} וְ-${count2} ${animal2}. כַּמָּה חַיּוֹת יֵשׁ בְּיַחַד?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 18. Baking
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const batches = diff === 'easy' ? rand(2, 3) : rand(2, 5);
      const perBatch = diff === 'easy' ? rand(6, 10) : rand(8, 12);
      const ate = diff === 'easy' ? rand(2, 5) : rand(3, 8);
      const total = batches * perBatch;
      const answer = total - ate;
      return {
        text: `${name} אָפָה ${batches} מַגָּשִׁים שֶׁל עוּגִיּוֹת. בְּכָל מַגָּשׁ ${perBatch} עוּגִיּוֹת. הַמִּשְׁפָּחָה אָכְלָה ${ate} עוּגִיּוֹת. כַּמָּה נִשְׁאֲרוּ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 19. Sports score
  {
    generate: (diff) => {
      const team = pick(['הַכְּחֻלִּים', 'הָאֲדֻמִּים', 'הַיְּרֻקִּים', 'הַצְּהֻבִּים']);
      const first = diff === 'easy' ? rand(5, 12) : rand(8, 20);
      const second = diff === 'easy' ? rand(3, 10) : rand(5, 15);
      const answer = first + second;
      return {
        text: `קְבוּצַת ${team} קָלְעָה ${first} נְקֻדּוֹת בַּמַּחֲצִית הָרִאשׁוֹנָה וְ-${second} נְקֻדּוֹת בַּמַּחֲצִית הַשְּׁנִיָּה. כַּמָּה נְקֻדּוֹת קָלְעָה הַקְּבוּצָה בְּסַךְ הַכֹּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 20. Bus passengers
  {
    generate: (diff) => {
      const started = diff === 'easy' ? rand(15, 25) : rand(20, 40);
      const gotOff = diff === 'easy' ? rand(3, 8) : rand(5, 12);
      const gotOn = diff === 'easy' ? rand(2, 6) : rand(4, 10);
      const answer = started - gotOff + gotOn;
      return {
        text: `בָּאוֹטוֹבּוּס הָיוּ ${started} נוֹסְעִים. בַּתַּחֲנָה יָרְדוּ ${gotOff} נוֹסְעִים וְעָלוּ ${gotOn} נוֹסְעִים חֲדָשִׁים. כַּמָּה נוֹסְעִים יֵשׁ בָּאוֹטוֹבּוּס עַכְשָׁיו?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 21. Pizza slices
  {
    generate: (diff) => {
      const pizzas = diff === 'easy' ? rand(2, 3) : rand(2, 4);
      const slicesPerPizza = 8;
      const eaten = diff === 'easy' ? rand(3, 8) : rand(5, 12);
      const total = pizzas * slicesPerPizza;
      const answer = total - eaten;
      return {
        text: `הִזְמִינוּ ${pizzas} פִּיצוֹת. כָּל פִּיצָה חֲתוּכָה לְ-${slicesPerPizza} מְשֻׁלָּשִׁים. אָכְלוּ ${eaten} מְשֻׁלָּשִׁים. כַּמָּה מְשֻׁלָּשִׁים נִשְׁאֲרוּ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 22. Sticker album
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const totalPages = diff === 'easy' ? rand(3, 5) : rand(4, 8);
      const perPage = diff === 'easy' ? rand(4, 6) : rand(6, 10);
      const answer = totalPages * perPage;
      return {
        text: `לְ${name} יֵשׁ אַלְבּוֹם מַדְבֵּקוֹת עִם ${totalPages} דַּפִּים. בְּכָל דַּף מֻדְבָּקוֹת ${perPage} מַדְבֵּקוֹת. כַּמָּה מַדְבֵּקוֹת יֵשׁ בָּאַלְבּוֹם?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 23. Candy bags for party
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const friends = diff === 'easy' ? rand(4, 7) : rand(6, 10);
      const candiesPerBag = diff === 'easy' ? rand(3, 5) : rand(4, 8);
      const answer = friends * candiesPerBag;
      return {
        text: `${name} מֵכִין שַׂקִּיּוֹת מַמְתַּקִּים לִמְסִיבַּת יוֹם הֻלֶּדֶת. הוּא הִזְמִין ${friends} חֲבֵרִים וְרוֹצֶה לָתֵת לְכָל אֶחָד ${candiesPerBag} מַמְתַּקִּים. כַּמָּה מַמְתַּקִּים צָרִיךְ בְּסַךְ הַכֹּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 24. Toy price comparison
  {
    generate: (diff) => {
      const toy1 = pick(['רוֹבּוֹט', 'כַּדּוּר', 'פָּאזֶל', 'מִשְׂחַק קֻפְסָה', 'מְכוֹנִית עַל שֶׁלֶט']);
      const toy2 = pick(['בֻּבָּה', 'לֶגוֹ', 'מִשְׂחַק מַחְשֵׁב', 'דְּמוּת פְּעֻלָּה', 'עֶרְכַּת יְצִירָה']);
      const price1 = diff === 'easy' ? rand(10, 30) : rand(20, 60);
      const price2 = diff === 'easy' ? rand(10, 30) : rand(20, 60);
      const answer = price1 + price2;
      return {
        text: `${toy1} עוֹלֶה ${price1} שְׁקָלִים וְ${toy2} עוֹלֶה ${price2} שְׁקָלִים. כַּמָּה עוֹלִים שְׁנֵיהֶם בְּיַחַד?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 25. Homework pages
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const total = diff === 'easy' ? rand(8, 15) : rand(12, 25);
      const done = diff === 'easy' ? rand(3, total - 2) : rand(5, total - 3);
      const answer = total - done;
      return {
        text: `${name} צָרִיךְ לִפְתֹּר ${total} תַּרְגִּילִים בְּשִׁיעוּרֵי בַּיִת. הוּא כְּבָר פָּתַר ${done}. כַּמָּה תַּרְגִּילִים נִשְׁאֲרוּ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 26. Egg cartons
  {
    generate: (diff) => {
      const cartons = diff === 'easy' ? rand(2, 3) : rand(2, 5);
      const perCarton = diff === 'easy' ? 6 : pick([6, 12]);
      const broken = diff === 'easy' ? rand(1, 3) : rand(2, 5);
      const total = cartons * perCarton;
      const answer = total - broken;
      return {
        text: `אִמָּא קָנְתָה ${cartons} תַּבְנִיּוֹת בֵּיצִים. בְּכָל תַּבְנִית ${perCarton} בֵּיצִים. ${broken} בֵּיצִים נִשְׁבְּרוּ. כַּמָּה בֵּיצִים שְׁלֵמוֹת נִשְׁאֲרוּ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 27. Train cars
  {
    generate: (diff) => {
      const cars = diff === 'easy' ? rand(3, 5) : rand(4, 8);
      const perCar = diff === 'easy' ? rand(6, 10) : rand(10, 20);
      const answer = cars * perCar;
      return {
        text: `רַכֶּבֶת נוֹסַעַת עִם ${cars} קְרוֹנוֹת. בְּכָל קָרוֹן יוֹשְׁבִים ${perCar} נוֹסְעִים. כַּמָּה נוֹסְעִים יֵשׁ בָּרַכֶּבֶת?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 28. Library books
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const borrowed = diff === 'easy' ? rand(3, 5) : rand(4, 7);
      const returned = diff === 'easy' ? rand(1, borrowed - 1) : rand(1, borrowed - 1);
      const newOnes = diff === 'easy' ? rand(1, 3) : rand(2, 5);
      const answer = borrowed - returned + newOnes;
      return {
        text: `${name} לָקַח ${borrowed} סְפָרִים מֵהַסִּפְרִיָּה. הוּא הֶחֱזִיר ${returned} וְהִשְׁאִיל ${newOnes} חֲדָשִׁים. כַּמָּה סְפָרִים יֵשׁ אֶצְלוֹ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 29. Playground teams
  {
    generate: (diff) => {
      const totalKids = diff === 'easy' ? rand(12, 20) : rand(16, 30);
      const teams = diff === 'easy' ? pick([2, 3, 4]) : pick([2, 3, 4, 5, 6]);
      const adjusted = Math.floor(totalKids / teams) * teams;
      const answer = adjusted / teams;
      return {
        text: `${adjusted} יְלָדִים רוֹצִים לְשַׂחֵק וּמִתְחַלְּקִים לְ-${teams} קְבוּצוֹת שָׁווֹת. כַּמָּה יְלָדִים בְּכָל קְבוּצָה?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 30. Coins
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const fives = diff === 'easy' ? rand(2, 4) : rand(3, 6);
      const ones = diff === 'easy' ? rand(1, 5) : rand(2, 8);
      const answer = fives * 5 + ones;
      return {
        text: `לְ${name} יֵשׁ ${fives} מַטְבְּעוֹת שֶׁל 5 שְׁקָלִים וְ-${ones} מַטְבְּעוֹת שֶׁל שֶׁקֶל. כַּמָּה כֶּסֶף יֵשׁ לוֹ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 31. Aquarium fish
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const goldfish = diff === 'easy' ? rand(3, 7) : rand(5, 12);
      const tropical = diff === 'easy' ? rand(2, 5) : rand(4, 8);
      const answer = goldfish + tropical;
      return {
        text: `לְ${name} יֵשׁ אַקְוָרְיוּם. בָּאַקְוָרְיוּם יֵשׁ ${goldfish} דְּגֵי זָהָב וְ-${tropical} דָּגִים טְרוֹפִּיִּים. כַּמָּה דָּגִים יֵשׁ בְּסַךְ הַכֹּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 32. Parking lot
  {
    generate: (diff) => {
      const total = diff === 'easy' ? rand(15, 25) : rand(20, 40);
      const left = diff === 'easy' ? rand(3, 8) : rand(5, 12);
      const arrived = diff === 'easy' ? rand(2, 5) : rand(3, 8);
      const answer = total - left + arrived;
      return {
        text: `בַּחֲנָיוֹן הָיוּ ${total} מְכוֹנִיּוֹת. ${left} מְכוֹנִיּוֹת יָצְאוּ וְ-${arrived} מְכוֹנִיּוֹת חֲדָשׁוֹת נִכְנְסוּ. כַּמָּה מְכוֹנִיּוֹת יֵשׁ עַכְשָׁיו בַּחֲנָיוֹן?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 33. Building floors
  {
    generate: (diff) => {
      const floors = diff === 'easy' ? rand(3, 5) : rand(4, 8);
      const perFloor = diff === 'easy' ? rand(2, 4) : rand(3, 6);
      const answer = floors * perFloor;
      return {
        text: `בַּבִּנְיָן יֵשׁ ${floors} קוֹמוֹת. בְּכָל קוֹמָה יֵשׁ ${perFloor} דִּירוֹת. כַּמָּה דִּירוֹת יֵשׁ בַּבִּנְיָן?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 34. Balloon popping
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const total = diff === 'easy' ? rand(10, 20) : rand(15, 30);
      const popped = diff === 'easy' ? rand(2, 5) : rand(4, 8);
      const answer = total - popped;
      return {
        text: `${name} קִיבֵּל ${total} בַּלּוֹנִים בַּמְּסִיבָּה. ${popped} בַּלּוֹנִים הִתְפּוֹצְצוּ. כַּמָּה בַּלּוֹנִים נִשְׁאֲרוּ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 35. Pencil case
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const pencils = diff === 'easy' ? rand(3, 7) : rand(5, 10);
      const pens = diff === 'easy' ? rand(2, 5) : rand(3, 8);
      const erasers = diff === 'easy' ? rand(1, 3) : rand(2, 4);
      const answer = pencils + pens + erasers;
      return {
        text: `בַּקַּלְמָר שֶׁל ${name} יֵשׁ ${pencils} עֶפְרוֹנוֹת, ${pens} עֵטִים וְ-${erasers} מַחְקִים. כַּמָּה כְּלֵי כְּתִיבָה יֵשׁ בַּקַּלְמָר?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 36. Movie seats
  {
    generate: (diff) => {
      const rows = diff === 'easy' ? rand(3, 5) : rand(5, 8);
      const perRow = diff === 'easy' ? rand(6, 8) : rand(8, 12);
      const answer = rows * perRow;
      return {
        text: `בְּאוּלַם הַקּוֹלְנוֹעַ יֵשׁ ${rows} שׁוּרוֹת שֶׁל כִּיסְאוֹת. בְּכָל שׁוּרָה יֵשׁ ${perRow} כִּיסְאוֹת. כַּמָּה מְקוֹמוֹת יְשִׁיבָה יֵשׁ בָּאוּלָם?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 37. Shelf of toys
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const shelves = diff === 'easy' ? rand(2, 4) : rand(3, 5);
      const perShelf = diff === 'easy' ? rand(3, 6) : rand(5, 9);
      const lost = diff === 'easy' ? rand(1, 3) : rand(2, 5);
      const total = shelves * perShelf;
      const answer = total - lost;
      return {
        text: `לְ${name} יֵשׁ ${shelves} מַדָּפִים שֶׁל צַעֲצוּעִים. בְּכָל מַדָּף יֵשׁ ${perShelf} צַעֲצוּעִים. הוּא אִיבֵּד ${lost} צַעֲצוּעִים. כַּמָּה צַעֲצוּעִים נִשְׁאֲרוּ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 38. Steps counting
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const morning = diff === 'easy' ? rand(10, 20) : rand(20, 50);
      const afternoon = diff === 'easy' ? rand(5, 15) : rand(15, 40);
      const answer = morning + afternoon;
      return {
        text: `${name} סָפַר כַּמָּה מַדְרֵגוֹת הוּא עוֹלֶה כָּל יוֹם. בַּבֹּקֶר הוּא עָלָה ${morning} מַדְרֵגוֹת וְאַחֲרֵי הַצָּהֳרַיִם עוֹד ${afternoon}. כַּמָּה מַדְרֵגוֹת עָלָה בְּסַךְ הַכֹּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 39. Lego bricks
  {
    generate: (diff) => {
      const [name1, name2] = pickTwo(NAMES_BOYS);
      const bricks1 = diff === 'easy' ? rand(10, 20) : rand(15, 35);
      const bricks2 = diff === 'easy' ? rand(8, 18) : rand(12, 30);
      const answer = bricks1 + bricks2;
      return {
        text: `${name1} בָּנָה מִגְדָּל מִ-${bricks1} קֻבִּיּוֹת לֶגוֹ. ${name2} הוֹסִיף עוֹד ${bricks2} קֻבִּיּוֹת. כַּמָּה קֻבִּיּוֹת יֵשׁ בַּמִּגְדָּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 40. Water bottles
  {
    generate: (diff) => {
      const bottles = diff === 'easy' ? rand(3, 6) : rand(4, 8);
      const cups = diff === 'easy' ? rand(3, 5) : rand(4, 7);
      const answer = bottles * cups;
      return {
        text: `בַּמְּקָרֵר יֵשׁ ${bottles} בַּקְבּוּקֵי מַיִם. מִכָּל בַּקְבּוּק אֶפְשָׁר לְמַלֵּא ${cups} כּוֹסוֹת. כַּמָּה כּוֹסוֹת אֶפְשָׁר לְמַלֵּא בְּסַךְ הַכֹּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 41. Birthday candles
  {
    generate: (diff) => {
      const [name1, name2] = pickTwo(NAMES_BOYS);
      const age1 = diff === 'easy' ? rand(5, 9) : rand(7, 12);
      const age2 = diff === 'easy' ? rand(4, 8) : rand(6, 11);
      const answer = age1 + age2;
      return {
        text: `${name1} חוֹגֵג יוֹם הֻלֶּדֶת ${age1} וְ${name2} חוֹגֵג יוֹם הֻלֶּדֶת ${age2}. כַּמָּה נֵרוֹת צְרִיכִים לִקְנוֹת לִשְׁתֵּי הָעוּגוֹת בְּיַחַד?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 42. Marble trading
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const had = diff === 'easy' ? rand(12, 20) : rand(18, 35);
      const traded = diff === 'easy' ? rand(3, 6) : rand(5, 10);
      const received = diff === 'easy' ? rand(4, 8) : rand(6, 12);
      const answer = had - traded + received;
      return {
        text: `לְ${name} הָיוּ ${had} גּוּלוֹת. הוּא הֶחֱלִיף ${traded} גּוּלוֹת עִם חָבֵר וְקִיבֵּל בַּחֲזָרָה ${received}. כַּמָּה גּוּלוֹת יֵשׁ לוֹ עַכְשָׁיו?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 43. School supplies shopping
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const notebooks = diff === 'easy' ? rand(2, 4) : rand(3, 6);
      const priceNotebook = diff === 'easy' ? rand(3, 5) : rand(4, 8);
      const answer = notebooks * priceNotebook;
      return {
        text: `${name} קָנָה ${notebooks} מַחְבָּרוֹת לַשָּׁנָה הַחֲדָשָׁה. כָּל מַחְבֶּרֶת עוֹלָה ${priceNotebook} שְׁקָלִים. כַּמָּה שִׁילֵּם בְּסַךְ הַכֹּל?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 44. Playground swings
  {
    generate: (diff) => {
      const waiting = diff === 'easy' ? rand(8, 14) : rand(12, 20);
      const swings = diff === 'easy' ? rand(2, 4) : rand(3, 5);
      const playing = swings;
      const answer = waiting + playing;
      return {
        text: `בַּמִּגְרָשׁ מִשְׂחָקִים יֵשׁ ${swings} נַדְנְדוֹת. עַל כָּל נַדְנֵדָה יוֹשֵׁב יֶלֶד אֶחָד, וַעוֹד ${waiting} יְלָדִים מְחַכִּים בַּתּוֹר. כַּמָּה יְלָדִים יֵשׁ בַּמִּגְרָשׁ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 45. Sandwich making
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const sandwiches = diff === 'easy' ? rand(3, 6) : rand(5, 10);
      const slices = 2;
      const answer = sandwiches * slices;
      return {
        text: `${name} הֵכִין ${sandwiches} כָּרִיכִים לַטִּיּוּל. לְכָל כָּרִיךְ צְרִיכִים ${slices} פְּרוּסוֹת לֶחֶם. כַּמָּה פְּרוּסוֹת לֶחֶם הִשְׁתַּמֵּשׁ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 46. Rainy day puddles
  {
    generate: (diff) => {
      const morning = diff === 'easy' ? rand(5, 10) : rand(8, 15);
      const noon = diff === 'easy' ? rand(3, 7) : rand(5, 10);
      const dried = diff === 'easy' ? rand(2, 4) : rand(3, 7);
      const answer = morning + noon - dried;
      return {
        text: `בַּבֹּקֶר הָיוּ ${morning} שְׁלוּלִיּוֹת בַּחָצֵר. בַּצָּהֳרַיִם נוֹצְרוּ עוֹד ${noon}. אַחַר כָּךְ ${dried} שְׁלוּלִיּוֹת הִתְיַבְּשׁוּ. כַּמָּה שְׁלוּלִיּוֹת נִשְׁאֲרוּ?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 47. Photo album
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const pages = diff === 'easy' ? rand(4, 7) : rand(6, 10);
      const perPage = diff === 'easy' ? rand(3, 5) : rand(4, 8);
      const answer = pages * perPage;
      return {
        text: `${name} מְסַדֵּר תְּמוּנוֹת בְּאַלְבּוֹם. בְּכָל עַמּוּד אֶפְשָׁר לָשִׂים ${perPage} תְּמוּנוֹת. הוּא מִילֵּא ${pages} עַמּוּדִים. כַּמָּה תְּמוּנוֹת סִידֵּר?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 48. Dog walking
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const minutesPerWalk = diff === 'easy' ? rand(10, 20) : rand(15, 30);
      const walks = diff === 'easy' ? rand(2, 3) : rand(2, 4);
      const answer = minutesPerWalk * walks;
      return {
        text: `${name} מְטַיֵּל עִם הַכֶּלֶב ${walks} פְּעָמִים בְּיוֹם. כָּל טִיּוּל נִמְשָׁךְ ${minutesPerWalk} דַּקּוֹת. כַּמָּה דַּקּוֹת בְּסַךְ הַכֹּל הוּא מְטַיֵּל עִם הַכֶּלֶב כָּל יוֹם?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 49. Watering plants
  {
    generate: (diff) => {
      const name = pick(NAMES_BOYS);
      const indoor = diff === 'easy' ? rand(3, 6) : rand(5, 10);
      const outdoor = diff === 'easy' ? rand(4, 8) : rand(6, 12);
      const answer = indoor + outdoor;
      return {
        text: `${name} מַשְׁקֶה אֶת הַצְּמָחִים. בַּבַּיִת יֵשׁ ${indoor} עֲצִיצִים וּבַגִּינָה יֵשׁ עוֹד ${outdoor}. כַּמָּה צְמָחִים הוּא צָרִיךְ לְהַשְׁקוֹת?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
  // 50. Treasure hunt
  {
    generate: (diff) => {
      const [name1, name2] = pickTwo(NAMES_BOYS);
      const coins1 = diff === 'easy' ? rand(4, 10) : rand(8, 18);
      const coins2 = diff === 'easy' ? rand(3, 8) : rand(6, 15);
      const answer = coins1 + coins2;
      return {
        text: `${name1} וְ${name2} שִׂיחֲקוּ בְּצַיִד אוֹצָרוֹת. ${name1} מָצָא ${coins1} מַטְבְּעוֹת וְ${name2} מָצָא ${coins2}. כַּמָּה מַטְבְּעוֹת מָצְאוּ בְּיַחַד?`,
        answer,
        options: generateOptions(answer),
        bonusPoints: diff === 'easy' ? 3 : 5,
      };
    },
  },
];

export const generateWordProblem = (difficulty: 'easy' | 'hard'): WordProblem => {
  const template = pick(templates);
  return template.generate(difficulty);
};
