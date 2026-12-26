/* scenes.js — static data for the gain app: food database, units, profile defaults, ring layout. */
(function () {
  'use strict';

  // Food database. Values are per 100 g (or 100 ml). "serving" is the default portion in grams.
  // "unit" is the default piece/portion word used in the parser.
  var FOODS = [
    { n: 'Egg', a: ['egg', 'eggs', 'uovo', 'uova', 'boiled egg', 'fried egg'], kcal: 143, p: 13, f: 10, c: 1.1, serving: 50, unit: 'egg' },
    { n: 'Egg white', a: ['egg white', 'egg whites', 'albume'], kcal: 52, p: 11, f: 0.2, c: 0.7, serving: 35, unit: 'egg' },
    { n: 'Chicken breast', a: ['chicken breast', 'chicken', 'pollo', 'petto di pollo'], kcal: 165, p: 31, f: 3.6, c: 0, serving: 150 },
    { n: 'Chicken thigh', a: ['chicken thigh', 'chicken thighs', 'coscia di pollo', 'sovracoscia'], kcal: 209, p: 26, f: 10.9, c: 0, serving: 120 },
    { n: 'Beef', a: ['beef', 'steak', 'manzo', 'bistecca', 'hamburger meat', 'macinato'], kcal: 250, p: 26, f: 15, c: 0, serving: 150 },
    { n: 'Pork', a: ['pork', 'maiale', 'lonza'], kcal: 242, p: 27, f: 14, c: 0, serving: 150 },
    { n: 'Salmon', a: ['salmon', 'salmone'], kcal: 208, p: 20, f: 13, c: 0, serving: 150 },
    { n: 'Tuna', a: ['tuna', 'tonno'], kcal: 132, p: 28, f: 1, c: 0, serving: 100 },
    { n: 'Shrimp', a: ['shrimp', 'prawns', 'gamberi', 'gamberetti'], kcal: 99, p: 24, f: 0.3, c: 0.2, serving: 100 },
    { n: 'Ham', a: ['ham', 'prosciutto', 'prosciutto cotto'], kcal: 145, p: 21, f: 6, c: 1.5, serving: 50 },
    { n: 'Turkey breast', a: ['turkey breast', 'turkey', 'tacchino', 'fesa di tacchino'], kcal: 135, p: 30, f: 1, c: 0, serving: 120 },
    { n: 'Rice', a: ['rice', 'riso', 'white rice', 'brown rice', 'basmati'], kcal: 130, p: 2.7, f: 0.3, c: 28, serving: 158 },
    { n: 'Pasta', a: ['pasta', 'spaghetti', 'penne', 'fusilli', 'macaroni', 'maccheroni', 'tagliatelle'], kcal: 158, p: 5.8, f: 0.9, c: 31, serving: 180 },
    { n: 'Bread', a: ['bread', 'pane', 'whole grain bread', 'toast'], kcal: 265, p: 9, f: 3.2, c: 49, serving: 30, unit: 'slice' },
    { n: 'Oats', a: ['oats', 'oatmeal', 'avena', 'porridge', 'fiocchi d\'avena'], kcal: 389, p: 17, f: 7, c: 66, serving: 40 },
    { n: 'Potato', a: ['potato', 'potatoes', 'patata', 'patate'], kcal: 77, p: 2, f: 0.1, c: 17, serving: 170 },
    { n: 'Sweet potato', a: ['sweet potato', 'patata dolce'], kcal: 86, p: 1.6, f: 0.1, c: 20, serving: 150 },
    { n: 'Banana', a: ['banana', 'bananas'], kcal: 89, p: 1.1, f: 0.3, c: 23, serving: 120 },
    { n: 'Apple', a: ['apple', 'mela', 'mele'], kcal: 52, p: 0.3, f: 0.2, c: 14, serving: 180 },
    { n: 'Orange', a: ['orange', 'arancia', 'arance'], kcal: 47, p: 0.9, f: 0.1, c: 12, serving: 130 },
    { n: 'Berries', a: ['berries', 'strawberries', 'blueberries', 'fragole', 'mirtilli', 'frutti di bosco'], kcal: 57, p: 0.7, f: 0.3, c: 14, serving: 100 },
    { n: 'Avocado', a: ['avocado', 'avocado toast'], kcal: 160, p: 2, f: 15, c: 9, serving: 100 },
    { n: 'Milk', a: ['milk', 'latte', 'whole milk'], kcal: 61, p: 3.2, f: 3.3, c: 4.8, serving: 250 },
    { n: 'Yogurt', a: ['yogurt', 'yoghurt', 'yogurt bianco'], kcal: 61, p: 3.5, f: 3.3, c: 4.7, serving: 170 },
    { n: 'Greek yogurt', a: ['greek yogurt', 'yogurt greco'], kcal: 73, p: 10, f: 0.4, c: 3.6, serving: 170 },
    { n: 'Cottage cheese', a: ['cottage cheese', 'fiocchi di latte'], kcal: 98, p: 11, f: 4.3, c: 3.4, serving: 100 },
    { n: 'Mozzarella', a: ['mozzarella'], kcal: 280, p: 28, f: 17, c: 3, serving: 60 },
    { n: 'Cheddar', a: ['cheddar', 'cheese', 'formaggio', 'parmigiano', 'grana'], kcal: 402, p: 25, f: 33, c: 1.3, serving: 30 },
    { n: 'Olive oil', a: ['olive oil', 'oil', 'olio', 'olio di oliva', 'extra virgin olive oil'], kcal: 884, p: 0, f: 100, c: 0, serving: 10 },
    { n: 'Butter', a: ['butter', 'burro'], kcal: 717, p: 0.9, f: 81, c: 0.1, serving: 10 },
    { n: 'Peanut butter', a: ['peanut butter', 'burro di arachidi'], kcal: 588, p: 25, f: 50, c: 20, serving: 15 },
    { n: 'Almonds', a: ['almonds', 'mandorle'], kcal: 579, p: 21, f: 50, c: 22, serving: 28 },
    { n: 'Walnuts', a: ['walnuts', 'noci'], kcal: 654, p: 15, f: 65, c: 14, serving: 28 },
    { n: 'Lentils', a: ['lentils', 'lenticchie'], kcal: 116, p: 9, f: 0.4, c: 20, serving: 200 },
    { n: 'Beans', a: ['beans', 'fagioli', 'cannellini'], kcal: 127, p: 8.7, f: 0.5, c: 23, serving: 180 },
    { n: 'Chickpeas', a: ['chickpeas', 'ceci'], kcal: 164, p: 8.9, f: 2.6, c: 27, serving: 160 },
    { n: 'Tofu', a: ['tofu'], kcal: 144, p: 17, f: 9, c: 3, serving: 100 },
    { n: 'Broccoli', a: ['broccoli', 'broccolo', 'broccoli'], kcal: 34, p: 2.8, f: 0.4, c: 7, serving: 150 },
    { n: 'Spinach', a: ['spinach', 'spinaci'], kcal: 23, p: 2.9, f: 0.4, c: 3.6, serving: 100 },
    { n: 'Tomato', a: ['tomato', 'tomatoes', 'pomodoro', 'pomodori', 'cherry tomatoes'], kcal: 18, p: 0.9, f: 0.2, c: 3.9, serving: 150 },
    { n: 'Tomato sauce', a: ['tomato sauce', 'salsa di pomodoro', 'passata', 'marinara', 'sugo'], kcal: 60, p: 1.6, f: 2.5, c: 8, serving: 120 },
    { n: 'Salad', a: ['salad', 'lettuce', 'insalata', 'lattuga', 'rucola', 'arugula'], kcal: 15, p: 1.4, f: 0.2, c: 2.9, serving: 80 },
    { n: 'Carrot', a: ['carrot', 'carrots', 'carota', 'carote'], kcal: 41, p: 0.9, f: 0.2, c: 10, serving: 80 },
    { n: 'Zucchini', a: ['zucchini', 'courgette', 'zucchina', 'zucchine'], kcal: 17, p: 1.2, f: 0.3, c: 3.1, serving: 130 },
    { n: 'Mushrooms', a: ['mushrooms', 'mushroom', 'funghi', 'champignon'], kcal: 22, p: 3.1, f: 0.3, c: 3.3, serving: 100 },
    { n: 'Corn', a: ['corn', 'mais', 'mais dolce'], kcal: 96, p: 3.4, f: 1.5, c: 21, serving: 150 },
    { n: 'Pizza margherita', a: ['pizza', 'pizza margherita', 'margherita', 'pizza margarita'], kcal: 268, p: 11, f: 10, c: 33, serving: 120, unit: 'slice' },
    { n: 'Burger', a: ['burger', 'hamburger', 'cheeseburger'], kcal: 295, p: 17, f: 14, c: 25, serving: 200 },
    { n: 'Fries', a: ['fries', 'french fries', 'chips', 'patatine', 'patate fritte'], kcal: 312, p: 3.4, f: 15, c: 41, serving: 120 },
    { n: 'Chocolate', a: ['chocolate', 'cioccolato', 'cioccolata', 'dark chocolate'], kcal: 546, p: 5, f: 31, c: 61, serving: 25 },
    { n: 'Honey', a: ['honey', 'miele'], kcal: 304, p: 0.3, f: 0, c: 82, serving: 20 },
    { n: 'Sugar', a: ['sugar', 'zucchero'], kcal: 387, p: 0, f: 0, c: 100, serving: 5 },
    { n: 'Whey protein', a: ['whey', 'whey protein', 'protein powder', 'protein shake', 'proteine in polvere'], kcal: 400, p: 78, f: 7, c: 8, serving: 30 },
    { n: 'Protein bar', a: ['protein bar', 'barretta proteica'], kcal: 350, p: 30, f: 10, c: 35, serving: 60 },
    { n: 'Couscous', a: ['couscous', 'cuscus'], kcal: 112, p: 3.8, f: 0.2, c: 23, serving: 160 },
    { n: 'Tortilla', a: ['tortilla', 'wrap', 'piadina'], kcal: 306, p: 8, f: 7.5, c: 51, serving: 45 },
    { n: 'Hummus', a: ['hummus', 'hummus di ceci'], kcal: 166, p: 8, f: 10, c: 14, serving: 50 },
    { n: 'Granola', a: ['granola', 'muesli'], kcal: 471, p: 10, f: 20, c: 64, serving: 50 },
    { n: 'Croissant', a: ['croissant', 'cornetto', 'brioche'], kcal: 406, p: 8, f: 21, c: 45, serving: 60 },
    { n: 'Gnocchi', a: ['gnocchi', 'potato gnocchi'], kcal: 140, p: 4.5, f: 1.5, c: 29, serving: 180 },
    { n: 'Focaccia', a: ['focaccia', 'focaccia bread'], kcal: 280, p: 8, f: 10, c: 40, serving: 100 },
    { n: 'Risotto', a: ['risotto'], kcal: 165, p: 5, f: 5, c: 25, serving: 250 },
    { n: 'Lasagna', a: ['lasagna', 'lasagne'], kcal: 160, p: 9, f: 8, c: 13, serving: 250 },
    { n: 'Minestrone', a: ['minestrone', 'vegetable soup', 'zuppa di verdure', 'soup'], kcal: 45, p: 2.5, f: 1.5, c: 6, serving: 300 },
    { n: 'Polenta', a: ['polenta'], kcal: 70, p: 1.6, f: 0.4, c: 15, serving: 200 },
    { n: 'Sushi', a: ['sushi', 'uramaki', 'nigiri', 'rolls'], kcal: 150, p: 8, f: 3, c: 25, serving: 200 },
    { n: 'Gelato', a: ['gelato', 'ice cream', 'icecream'], kcal: 207, p: 3.5, f: 11, c: 24, serving: 100 },
    { n: 'Cookie', a: ['cookie', 'cookies', 'biscotti', 'biscotto', 'biscuit'], kcal: 480, p: 5, f: 22, c: 64, serving: 25 },
    { n: 'Orange juice', a: ['orange juice', 'succo d\'arancia', 'juice', 'succo'], kcal: 45, p: 0.7, f: 0.2, c: 10.4, serving: 250 },
    { n: 'Cappuccino', a: ['cappuccino', 'latte macchiato'], kcal: 40, p: 2, f: 2, c: 3.5, serving: 200 },
    { n: 'Espresso', a: ['espresso', 'coffee', 'caffe', 'caffè'], kcal: 2, p: 0.1, f: 0, c: 0, serving: 30 },
    { n: 'Beer', a: ['beer', 'birra'], kcal: 43, p: 0.5, f: 0, c: 3.6, serving: 330 }
  ];

  // Unit words -> grams (approximate).
  var UNITS = {
    g: 1, gr: 1, gram: 1, grams: 1, grammo: 1, grammi: 1,
    kg: 1000, kilo: 1000, kilos: 1000, chilo: 1000, chili: 1000, chilogrammo: 1000, chilogrammi: 1000,
    ml: 1, millilitro: 1, millilitri: 1,
    l: 1000, litro: 1000, litri: 1000, liter: 1000, liters: 1000,
    tbsp: 15, tablespoon: 15, tablespoons: 15, cucchiaio: 15, cucchiai: 15,
    tsp: 5, teaspoon: 5, teaspoons: 5, cucchiaino: 5, cucchiaini: 5,
    cup: 240, cups: 240, tazza: 240, tazze: 240
  };

  // Count words -> multiplier. Piece/slice words use the food's "serving".
  var COUNT_WORDS = {
    a: 1, an: 1, one: 1, un: 1, uno: 1, una: 1,
    two: 2, due: 2, three: 3, tre: 3, four: 4, quattro: 4,
    half: 0.5, mezzo: 0.5, mezza: 0.5, 'mezzo di': 0.5
  };

  var PIECE_WORDS = ['slice', 'slices', 'fetta', 'fette', 'piece', 'pieces', 'pezzo', 'pezzi', 'pcs', 'unit', 'units', 'egg', 'eggs', 'uovo', 'uova', 'portion', 'portions', 'porzione', 'porzioni', 'serving', 'servings'];

  // Ring segments (degrees, 0 = top, clockwise).
  var RING = [
    { key: 'cal', start: -2, sweep: 104, color: '#22d46a' },
    { key: 'carbs', start: 110, sweep: 56, color: '#2fa8ff' },
    { key: 'protein', start: 230, sweep: 70, color: '#ff2e6e' },
    { key: 'fats', start: 308, sweep: 40, color: '#f5a524' }
  ];

  var ACTIVITY = [
    { v: 1.2, label: 'Sedentary (little exercise)' },
    { v: 1.375, label: 'Light (1-3 days/week)' },
    { v: 1.55, label: 'Moderate (3-5 days/week)' },
    { v: 1.725, label: 'Active (6-7 days/week)' },
    { v: 1.9, label: 'Very active (physical job)' }
  ];

  var DEFAULT_PROFILE = { age: 25, sex: 'male', height: 175, weight: 70, goal: 75, rate: 0.25, activity: 1.375, saved: false };

  window.SCENES = {
    FOODS: FOODS,
    UNITS: UNITS,
    COUNT_WORDS: COUNT_WORDS,
    PIECE_WORDS: PIECE_WORDS,
    RING: RING,
    ACTIVITY: ACTIVITY,
    DEFAULT_PROFILE: DEFAULT_PROFILE
  };
})();
