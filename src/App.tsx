import React, { useEffect, useMemo, useState } from 'react';
import WebApp from '@twa-dev/sdk';
import {
  Refrigerator,
  ChefHat,
  ShoppingCart,
  Plus,
  Check,
  RotateCcw,
  Trash2,
  X,
  BookOpen,
  ArrowRight,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Beef,
  Drumstick,
  Fish,
  Wheat,
  Carrot,
  Apple,
  Leaf,
  Milk,
  Egg,
  Flame,
  Cookie,
  Droplets,
  Nut,
  Package,
  Soup,
  Utensils,
  Layers,
  CircleDot,
  Sparkles as SparklesIcon,
  BookmarkCheck,
  Bookmark,
  Heart,
  Pencil,
  Search,
} from 'lucide-react';
import './App.css';

type CategoryId =
  | 'meat_fish'
  | 'grains_pasta'
  | 'produce'
  | 'dairy'
  | 'spices'
  | 'baking'
  | 'pantry_staples';

interface CategoryMeta {
  id: CategoryId;
  title: string;
  subtitle: string;
}

interface ProductItem {
  id: string;
  name: string;
  category: CategoryId;
  inStock: boolean;
  regular: boolean;
}

interface ShoppingItem {
  id: string;
  name: string;
  bought: boolean;
}

interface RecipeItem {
  id: string;
  title: string;
  ingredients: string[];
  recipeExtras?: string[];
  time: string;
  steps: string[];
}

type RecipeMode = 'all' | 'can_cook' | 'almost_ready' | 'favorites';
type TimeFilter = 'all' | 'fast' | 'medium' | 'long';
type ActiveTab = 'pantry' | 'recipes' | 'shopping' | 'all_recipes';

const ONBOARDING_STORAGE_KEY = 'tma_onboarding_done_v5';
const PRODUCTS_STORAGE_KEY = 'tma_products_v5';
const RECIPES_STORAGE_KEY = 'tma_recipes_v9';
const PLANNED_STORAGE_KEY = 'tma_planned_recipes_v5';
const FAVORITES_STORAGE_KEY = 'tma_favorite_recipes_v5';

const CATEGORIES: CategoryMeta[] = [
  { id: 'meat_fish', title: '1. Мясные и рыбные продукты', subtitle: 'Мясо, птица, фарш, колбасы, рыба и морепродукты' },
  { id: 'grains_pasta', title: '2. Крупы и макаронные изделия', subtitle: 'Крупы, макароны, лапша' },
  { id: 'produce', title: '3. Овощи, фрукты и зелень', subtitle: 'Свежие и замороженные овощи, фрукты, зелень' },
  { id: 'dairy', title: '4. Молочные продукты и яйца', subtitle: 'Молоко, кисломолочка, сыры, масло, яйца' },
  { id: 'spices', title: '5. Специи и приправы', subtitle: 'Соль, перец, травы, специи' },
  { id: 'baking', title: '6. Выпечка и ингредиенты для неё', subtitle: 'Мука, сахар, разрыхлитель, дрожжи, какао' },
  { id: 'pantry_staples', title: '7. Бакалея, масла и соусы', subtitle: 'Масла, соусы, консервы, орехи, семечки' },
];

const INITIAL_PRODUCTS: ProductItem[] = [
  // 1. Мясные и рыбные продукты
  { id: 'p1', name: 'Свиная лопатка', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p2', name: 'Свиная вырезка', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p3', name: 'Свиная шея', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p4', name: 'Свиной окорок / тазобедренная часть', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p5', name: 'Свиные рёбра', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p6', name: 'Свиная грудинка', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p7', name: 'Куриные бёдра', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p8', name: 'Филе бедра куриного', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p9', name: 'Куриное филе', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p10', name: 'Куриные крылья', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p11', name: 'Куриные голени', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p12', name: 'Куриные окорочка', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p13', name: 'Куриная печень / сердечки', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p14', name: 'Говядина', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p15', name: 'Говяжья вырезка / стейк', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p16', name: 'Говяжьи рёбра', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p17', name: 'Фарш куриный', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p18', name: 'Фарш свиной', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p19', name: 'Фарш говяжий', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p20', name: 'Фарш смешанный', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p21', name: 'Колбаса сыровяленая / сырокопчёная', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p22', name: 'Колбаса варёная', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p23', name: 'Колбаса куриная', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p24', name: 'Колбаса свиная', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p25', name: 'Колбаски куриные', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p26', name: 'Колбаски свиные', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p27', name: 'Ветчина', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p28', name: 'Сосиски', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p29', name: 'Бекон', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p30', name: 'Суповой набор', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p31', name: 'Белая рыба (филе/стейки)', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p32', name: 'Белое филе рыбы', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p33', name: 'Красное филе рыбы', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p34', name: 'Скумбрия / сельдь', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p35', name: 'Морской коктейль', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p36', name: 'Мидии', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p37', name: 'Кальмар', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p38', name: 'Гребешки', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p39', name: 'Осьминоги', category: 'meat_fish', inStock: false, regular: false },
  { id: 'p40', name: 'Креветки', category: 'meat_fish', inStock: false, regular: false },

  // 2. Крупы и макаронные изделия (один вариант риса — «Рис»)
  { id: 'g1', name: 'Гречка', category: 'grains_pasta', inStock: false, regular: false },
  { id: 'g2', name: 'Рис', category: 'grains_pasta', inStock: false, regular: false },
  { id: 'g3', name: 'Овсянка / овсяные хлопья', category: 'grains_pasta', inStock: false, regular: false },
  { id: 'g4', name: 'Булгур', category: 'grains_pasta', inStock: false, regular: false },
  { id: 'g5', name: 'Кускус', category: 'grains_pasta', inStock: false, regular: false },
  { id: 'g6', name: 'Перловка', category: 'grains_pasta', inStock: false, regular: false },
  { id: 'g7', name: 'Пшено', category: 'grains_pasta', inStock: false, regular: false },
  { id: 'g8', name: 'Манная крупа', category: 'grains_pasta', inStock: false, regular: false },
  { id: 'g9', name: 'Макароны', category: 'grains_pasta', inStock: false, regular: false },
  { id: 'g10', name: 'Спагетти', category: 'grains_pasta', inStock: false, regular: false },
  { id: 'g11', name: 'Вермишель / лапша', category: 'grains_pasta', inStock: false, regular: false },
  { id: 'g12', name: 'Лапша удон / соба / яичная', category: 'grains_pasta', inStock: false, regular: false },

  // 3. Овощи, фрукты и зелень
  { id: 'v1', name: 'Картофель', category: 'produce', inStock: false, regular: false },
  { id: 'v2', name: 'Морковь', category: 'produce', inStock: false, regular: false },
  { id: 'v3', name: 'Лук репчатый', category: 'produce', inStock: false, regular: false },
  { id: 'v4', name: 'Лук красный / зелёный', category: 'produce', inStock: false, regular: false },
  { id: 'v5', name: 'Чеснок', category: 'produce', inStock: false, regular: false },
  { id: 'v6', name: 'Помидоры', category: 'produce', inStock: false, regular: false },
  { id: 'v7', name: 'Огурцы', category: 'produce', inStock: false, regular: false },
  { id: 'v8', name: 'Перец болгарский', category: 'produce', inStock: false, regular: false },
  { id: 'v9', name: 'Капуста белокочанная', category: 'produce', inStock: false, regular: false },
  { id: 'v10', name: 'Капуста пекинская', category: 'produce', inStock: false, regular: false },
  { id: 'v11', name: 'Брокколи', category: 'produce', inStock: false, regular: false },
  { id: 'v12', name: 'Цветная капуста', category: 'produce', inStock: false, regular: false },
  { id: 'v13', name: 'Кабачок', category: 'produce', inStock: false, regular: false },
  { id: 'v14', name: 'Баклажан', category: 'produce', inStock: false, regular: false },
  { id: 'v15', name: 'Шампиньоны', category: 'produce', inStock: false, regular: false },
  { id: 'v16', name: 'Свёкла', category: 'produce', inStock: false, regular: false },
  { id: 'v17', name: 'Тыква', category: 'produce', inStock: false, regular: false },
  { id: 'v18', name: 'Зелень', category: 'produce', inStock: false, regular: false },
  { id: 'v19', name: 'Укроп / петрушка', category: 'produce', inStock: false, regular: false },
  { id: 'v20', name: 'Листовой салат / руккола', category: 'produce', inStock: false, regular: false },
  { id: 'v21', name: 'Яблоки', category: 'produce', inStock: false, regular: false },
  { id: 'v22', name: 'Бананы', category: 'produce', inStock: false, regular: false },
  { id: 'v23', name: 'Лимон', category: 'produce', inStock: false, regular: false },
  { id: 'v24', name: 'Апельсины / мандарины', category: 'produce', inStock: false, regular: false },
  { id: 'v25', name: 'Груши', category: 'produce', inStock: false, regular: false },

  // 4. Молочные продукты и яйца (кефир и ряженка раздельно без дубля)
  { id: 'd1', name: 'Молоко', category: 'dairy', inStock: false, regular: false },
  { id: 'd2', name: 'Кефир', category: 'dairy', inStock: false, regular: false },
  { id: 'd3', name: 'Ряженка', category: 'dairy', inStock: false, regular: false },
  { id: 'd4', name: 'Сметана', category: 'dairy', inStock: false, regular: false },
  { id: 'd5', name: 'Сливки', category: 'dairy', inStock: false, regular: false },
  { id: 'd6', name: 'Творог', category: 'dairy', inStock: false, regular: false },
  { id: 'd7', name: 'Сыр твёрдый', category: 'dairy', inStock: false, regular: false },
  { id: 'd8', name: 'Сыр мягкий / моцарелла / фета', category: 'dairy', inStock: false, regular: false },
  { id: 'd9', name: 'Сыр творожный', category: 'dairy', inStock: false, regular: false },
  { id: 'd10', name: 'Масло сливочное', category: 'dairy', inStock: false, regular: false },
  { id: 'd11', name: 'Йогурт натуральный', category: 'dairy', inStock: false, regular: false },
  { id: 'd12', name: 'Яйца', category: 'dairy', inStock: false, regular: false },

  // 5. Специи и приправы
  { id: 's1', name: 'Соль', category: 'spices', inStock: false, regular: false },
  { id: 's2', name: 'Перец чёрный', category: 'spices', inStock: false, regular: false },
  { id: 's3', name: 'Перец красный / чили', category: 'spices', inStock: false, regular: false },
  { id: 's4', name: 'Паприка', category: 'spices', inStock: false, regular: false },
  { id: 's5', name: 'Паприка копчёная', category: 'spices', inStock: false, regular: false },
  { id: 's6', name: 'Куркума', category: 'spices', inStock: false, regular: false },
  { id: 's7', name: 'Карри', category: 'spices', inStock: false, regular: false },
  { id: 's8', name: 'Итальянские травы', category: 'spices', inStock: false, regular: false },
  { id: 's9', name: 'Лавровый лист', category: 'spices', inStock: false, regular: false },
  { id: 's10', name: 'Корица', category: 'spices', inStock: false, regular: false },
  { id: 's11', name: 'Чеснок сушёный', category: 'spices', inStock: false, regular: false },
  { id: 's12', name: 'Приправа для курицы / мяса', category: 'spices', inStock: false, regular: false },

  // 6. Выпечка и ингредиенты для неё
  { id: 'b1', name: 'Мука', category: 'baking', inStock: false, regular: false },
  { id: 'b2', name: 'Сахар', category: 'baking', inStock: false, regular: false },
  { id: 'b3', name: 'Сахарная пудра', category: 'baking', inStock: false, regular: false },
  { id: 'b4', name: 'Разрыхлитель теста', category: 'baking', inStock: false, regular: false },
  { id: 'b5', name: 'Сода пищевая', category: 'baking', inStock: false, regular: false },
  { id: 'b6', name: 'Ванильный сахар', category: 'baking', inStock: false, regular: false },
  { id: 'b7', name: 'Дрожжи сухие', category: 'baking', inStock: false, regular: false },
  { id: 'b8', name: 'Какао-порошок', category: 'baking', inStock: false, regular: false },
  { id: 'b9', name: 'Крахмал кукурузный / картофельный', category: 'baking', inStock: false, regular: false },
  { id: 'b10', name: 'Кокосовая стружка', category: 'baking', inStock: false, regular: false },

  // 7. Бакалея, масла и соусы
  { id: 'pantry1', name: 'Масло подсолнечное', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry2', name: 'Масло оливковое', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry3', name: 'Масло кунжутное', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry4', name: 'Томатная паста', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry5', name: 'Томаты в собственном соку / пюре', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry6', name: 'Соевый соус', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry7', name: 'Соус терияки', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry8', name: 'Соус барбекю', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry9', name: 'Сырный соус', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry10', name: 'Кисло-сладкий соус', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry11', name: 'Горчица', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry12', name: 'Майонез', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry13', name: 'Кетчуп', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry14', name: 'Уксус', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry15', name: 'Консервированная кукуруза', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry16', name: 'Консервированный горошек / фасоль', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry17', name: 'Оливки / маслины', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry18', name: 'Тунец / консервы', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry19', name: 'Грецкий орех', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry20', name: 'Миндаль', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry21', name: 'Арахис', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry22', name: 'Кешью / фундук', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry23', name: 'Семечки подсолнечника / тыквы', category: 'pantry_staples', inStock: false, regular: false },
  { id: 'pantry24', name: 'Кунжут', category: 'pantry_staples', inStock: false, regular: false },
];

const DEFAULT_RECIPES: RecipeItem[] = [
  {
    id: 'r1',
    title: 'Куриные бёдра с гречкой и луком',
    ingredients: ['Куриные бёдра', 'Гречка', 'Лук репчатый', 'Соль', 'Перец чёрный', 'Лавровый лист', 'Масло подсолнечное'],
    time: '35 мин',
    steps: [
      'Промой гречку, залей водой в пропорции 1:2, добавь соль и лавровый лист, доведи до кипения и вари на слабом огне под крышкой до готовности.',
      'Нарежь репчатый лук полукольцами и обжарь на сковороде с маслом подсолнечным до мягкости и лёгкого золотистого оттенка.',
      'Посоли и поперчи куриные бёдра, выложи в сковороду к луку, обжарь с обеих сторон и туши под крышкой 20–25 минут до полной готовности.',
    ],
  },
  {
    id: 'r2',
    title: 'Куриное филе с рисом и морковью',
    ingredients: ['Куриное филе', 'Рис', 'Морковь', 'Соль', 'Перец чёрный', 'Куркума', 'Масло подсолнечное'],
    time: '30 мин',
    steps: [
      'Нарежь куриное филе кусочками, приправь солью, чёрным перцем и щепоткой куркумы; морковь натри на крупной тёрке.',
      'Обжарь куриное филе на разогретом масле подсолнечном до светло-золотистой корочки, добавь морковь и прогрей 3–4 минуты.',
      'Всыпь промытый рис, посоли по вкусу, залей горячей водой так, чтобы вода покрывала крупу на 1–1,5 см, накрой крышкой и томи на медленном огне до впитывания жидкости.',
    ],
  },
  {
    id: 'r3',
    title: 'Макароны с сыром и сметаной',
    ingredients: ['Макароны', 'Сыр твёрдый', 'Сметана', 'Соль', 'Перец чёрный', 'Масло сливочное'],
    time: '20 мин',
    steps: [
      'Отвари макароны в подсоленной воде до состояния аль денте и откинь на дуршлаг.',
      'Натри твёрдый сыр на мелкой или средней тёрке.',
      'Верни макароны в кастрюлю, добавь кусочек сливочного масла, сметану, чёрный перец и сыр, перемешай на слабом огне до однородного соуса и подавай.',
    ],
  },
  {
    id: 'r4',
    title: 'Булгур с овощами и зеленью',
    ingredients: ['Булгур', 'Помидоры', 'Лук репчатый', 'Зелень', 'Соль', 'Перец чёрный', 'Итальянские травы', 'Масло оливковое'],
    time: '25 мин',
    steps: [
      'Нарежь лук кубиками, помидоры — небольшими дольками, измельчи зелень.',
      'На оливковом масле обжарь лук, добавь помидоры и итальянские травы, туши 2 минуты, затем всыпь булгур, посоли и поперчи.',
      'Влей воду в пропорции примерно 1:2 к булгуру, накрой крышкой и готовь на слабом огне 12–15 минут, в конце вмешивая свежую зелень.',
    ],
  },
  {
    id: 'r5',
    title: 'Салат из помидоров, огурцов и зелени',
    ingredients: ['Помидоры', 'Огурцы', 'Зелень', 'Масло оливковое', 'Соль', 'Перец чёрный'],
    time: '10 мин',
    steps: [
      'Промой помидоры, огурцы и зелень под холодной водой и обсуши.',
      'Нарежь помидоры и огурцы удобными кусочками, мелко поруби зелень.',
      'Сложи всё в миску, добавь соль, чёрный перец и оливковое масло, аккуратно перемешай перед подачей.',
    ],
  },
  {
    id: 'r6',
    title: 'Сырники со сметаной',
    ingredients: ['Творог', 'Яйца', 'Мука', 'Сметана', 'Соль', 'Сахар', 'Ванильный сахар', 'Масло подсолнечное'],
    time: '25 мин',
    steps: [
      'Разомни творог вилкой, добавь яйцо, щепотку соли, сахар и ванильный сахар по вкусу, затем подмешай муку до мягкой массы.',
      'Сформируй из творожной массы аккуратные сырники и слегка припыли мукой.',
      'Жарь на разогретой сковороде с маслом по 3–4 минуты с каждой стороны до румяной корочки и подавай со сметаной.',
    ],
  },
  {
    id: 'r7',
    title: 'Курица терияки с рисом (азиатская кухня)',
    ingredients: ['Филе бедра куриного', 'Рис', 'Соус терияки', 'Перец болгарский', 'Перец чёрный', 'Масло подсолнечное'],
    recipeExtras: ['кунжут (по желанию)'],
    time: '30 мин',
    steps: [
      'Отвари рис в подсоленной воде до готовности; нарежь филе бедра и болгарский перец полосками.',
      'Обжарь кусочки курицы на сильном огне с маслом и чёрным перцем до золотистости, затем добавь болгарский перец и жарь ещё 3–4 минуты.',
      'Влей соус терияки, перемешай и прогрей 1–2 минуты, чтобы соус слегка загустел и обволок мясо с перцем, подавай с рисом.',
    ],
  },
  {
    id: 'r8',
    title: 'Куриные крылья в соусе барбекю',
    ingredients: ['Куриные крылья', 'Соус барбекю', 'Картофель', 'Соль', 'Паприка', 'Масло подсолнечное'],
    time: '40 мин',
    steps: [
      'Нарежь картофель дольками, смешай с солью, паприкой и маслом и отправь запекаться или жарь на сковороде до готовности.',
      'Смажь куриные крылья соусом барбекю и приправь солью при необходимости.',
      'Запекай или туши крылья под крышкой до готовности мяса, а в последние минуты дай соусу красиво подрумяниться.',
    ],
  },
  {
    id: 'r9',
    title: 'Фарш с макаронами и томатной пастой',
    ingredients: ['Фарш говяжий', 'Макароны', 'Лук репчатый', 'Томатная паста', 'Соль', 'Перец чёрный', 'Итальянские травы', 'Масло подсолнечное'],
    time: '30 мин',
    steps: [
      'Отвари макароны до готовности и откинь на дуршлаг; нарежь репчатый лук мелкими кубиками.',
      'Обжарь лук на масле до прозрачности, добавь фарш, посоли, поперчи, всыпь итальянские травы и разбей комочки лопаткой до изменения цвета мяса.',
      'Добавь томатную пасту и немного воды, туши соус 5–7 минут, затем соедини с макаронами и прогрей вместе.',
    ],
  },
  {
    id: 'r10',
    title: 'Свиная вырезка с картофелем и чесноком',
    ingredients: ['Свиная вырезка', 'Картофель', 'Чеснок', 'Масло подсолнечное', 'Соль', 'Перец чёрный', 'Паприка'],
    time: '45 мин',
    steps: [
      'Нарежь свиную вырезку медальонами, картофель — кружочками или дольками, измельчи чеснок.',
      'Посоли и поперчи вырезку, обжарь на масле до румяной корочки с обеих сторон и доведи до готовности под крышкой.',
      'Приготовь картофель с солью и паприкой, в конце добавь измельчённый чеснок и перемешай.',
    ],
  },
  {
    id: 'r11',
    title: 'Тушёная капуста со свининой',
    ingredients: ['Свиная лопатка', 'Капуста белокочанная', 'Морковь', 'Томатная паста', 'Соль', 'Перец чёрный', 'Лавровый лист', 'Масло подсолнечное'],
    time: '50 мин',
    steps: [
      'Нарежь свиную лопатку небольшими кусочками и обжарь на масле до лёгкого румянца.',
      'Нашинкуй капусту, натри морковь и добавь к мясу вместе с томатной пастой, солью, перцем, лавровым листом и небольшим количеством воды.',
      'Туши под крышкой на медленном огне 35–40 минут, периодически помешивая, пока капуста и мясо не станут мягкими.',
    ],
  },
  {
    id: 'r12',
    title: 'Красная рыба с брокколи и рисом',
    ingredients: ['Красное филе рыбы', 'Брокколи', 'Рис', 'Лимон', 'Соль', 'Перец чёрный', 'Масло оливковое'],
    time: '25 мин',
    steps: [
      'Отвари рис в подсоленной воде и разбери брокколи на небольшие соцветия.',
      'Отвари или обжарь брокколи 4–5 минут, чтобы соцветия оставались яркими и слегка хрустящими.',
      'Посоли и поперчи красную рыбу, обжарь на оливковом масле (по 3–4 минуты с каждой стороны) или запеки, затем сбрызни лимоном перед подачей.',
    ],
  },
  {
    id: 'r13',
    title: 'Спагетти с креветками и чесноком',
    ingredients: ['Спагетти', 'Креветки', 'Чеснок', 'Масло оливковое', 'Соль', 'Перец чёрный'],
    time: '20 мин',
    steps: [
      'Отвари спагетти в подсоленной воде до готовности, оставив пару ложек воды от варки.',
      'На оливковом масле быстро прогрей измельчённый чеснок (не пережарь, чтобы не горчил), добавь креветки, соль и перец и готовь 2–3 минуты до розового цвета.',
      'Соедини спагетти с креветками и каплей воды от варки, перемешай и сразу подавай.',
    ],
  },
  {
    id: 'r14',
    title: 'Гречка с шампиньонами и сметаной',
    ingredients: ['Гречка', 'Шампиньоны', 'Лук репчатый', 'Сметана', 'Соль', 'Перец чёрный', 'Масло подсолнечное'],
    time: '30 мин',
    steps: [
      'Отвари гречку в подсоленной воде до готовности; нарежь лук и шампиньоны пластинками.',
      'Обжарь лук и шампиньоны на масле до испарения лишней влаги и румяности, посоли и поперчи.',
      'Добавь к грибам сметану, прогрей пару минут и перемешай с готовой гречкой.',
    ],
  },
  {
    id: 'r15',
    title: 'Омлет с помидорами и сыром',
    ingredients: ['Яйца', 'Молоко', 'Помидоры', 'Сыр твёрдый', 'Соль', 'Перец чёрный', 'Масло сливочное'],
    time: '15 мин',
    steps: [
      'Взбей яйца с молоком, солью и чёрным перцем; нарежь помидоры и натри сыр.',
      'Слегка обжарь помидоры на сливочном масле и залей яично-молочной смесью.',
      'Накрой крышкой, готовь на слабом огне до схватывания верха, посыпь сыром и дай ему расплавиться.',
    ],
  },
  {
    id: 'r16',
    title: 'Овсянка с яблоком и бананом',
    ingredients: ['Овсянка / овсяные хлопья', 'Молоко', 'Яблоки', 'Бананы', 'Соль', 'Ванильный сахар', 'Корица'],
    time: '10 мин',
    steps: [
      'Влей молоко в сотейник, добавь щепотку соли, ванильный сахар и корицу по вкусу, доведи до мягкого кипения и всыпь овсяные хлопья.',
      'Вари на медленном огне 3–5 минут до нужной густоты, помешивая.',
      'Нарежь яблоко и банан кусочками и выложи сверху прямо перед подачей.',
    ],
  },
  {
    id: 'r17',
    title: 'Салат с тунцом, кукурузой и огурцом',
    ingredients: ['Тунец / консервы', 'Консервированная кукуруза', 'Огурцы', 'Майонез', 'Соль', 'Перец чёрный'],
    recipeExtras: ['листовой салат / яйцо (по желанию)'],
    time: '10 мин',
    steps: [
      'Слей жидкость с консервированного тунца и кукурузы, разомни рыбу вилкой.',
      'Нарежь огурец небольшими кубиками.',
      'Смешай тунец, кукурузу и огурец, добавь соль, чёрный перец и майонез, перемешай.',
    ],
  },
  {
    id: 'r18',
    title: 'Кабачки с чесноком и сметаной',
    ingredients: ['Кабачок', 'Чеснок', 'Сметана', 'Зелень', 'Соль', 'Перец чёрный', 'Масло подсолнечное'],
    time: '20 мин',
    steps: [
      'Нарежь кабачок кружочками или полукольцами, измельчи чеснок и зелень.',
      'Посоли и поперчи кабачки и обжарь на масле с обеих сторон до румяности.',
      'Смешай сметану с чесноком и зеленью и подавай к горячим кабачкам.',
    ],
  },
  {
    id: 'r19',
    title: 'Драники картофельные со сметаной (белорусская / славянская кухня)',
    ingredients: ['Картофель', 'Лук репчатый', 'Яйца', 'Мука', 'Сметана', 'Соль', 'Перец чёрный', 'Масло подсолнечное'],
    time: '30 мин',
    steps: [
      'Очисти картофель и репчатый лук, натри на мелкой тёрке и при необходимости слегка отожми лишний сок.',
      'Добавь к картофельно-луковой массе яйцо, муку, соль и чёрный перец, хорошо перемешай.',
      'Выкладывай ложкой на разогретую сковороду с маслом и жарь по 3–4 минуты с каждой стороны до золотистой корочки; подавай со сметаной.',
    ],
  },
  {
    id: 'r20',
    title: 'Борщ классический со сметаной и зеленью',
    ingredients: ['Говядина', 'Свёкла', 'Капуста белокочанная', 'Картофель', 'Морковь', 'Лук репчатый', 'Томатная паста', 'Сметана', 'Зелень', 'Соль', 'Перец чёрный', 'Лавровый лист', 'Масло подсолнечное'],
    recipeExtras: ['уксус / лимонный сок', 'чеснок'],
    time: '60 мин',
    steps: [
      'Свари мясной бульон из говядины с лавровым листом, солью и перцем до мягкости мяса, при необходимости нарежь мясо кусочками.',
      'Нарежь картофель кубиками и нашинкуй капусту, добавь в кипящий бульон и вари до полуготовности.',
      'Обжарь лук, морковь и натёртую свёклу на масле, добавь томатную пасту и каплю уксуса или лимонного сока, переложи зажарку в кастрюлю, провари ещё 5–7 минут и подавай со сметаной и зеленью.',
    ],
  },
  {
    id: 'r21',
    title: 'Паста карбонара по-домашнему (итальянская кухня)',
    ingredients: ['Спагетти', 'Ветчина', 'Яйца', 'Сыр твёрдый', 'Чеснок', 'Масло оливковое', 'Соль', 'Перец чёрный'],
    recipeExtras: ['пармезан (по желанию)'],
    time: '20 мин',
    steps: [
      'Отвари спагетти в подсоленной воде до состояния аль денте, сохранив немного воды от варки; натри сыр и взбей вилкой яйца с сыром и чёрным перцем.',
      'Нарежь ветчину кусочками и обжарь на оливковом масле вместе с измельчённым зубчиком чеснока.',
      'Сними сковороду с огня, добавь горячие спагетти, влей яично-сырную смесь и быстро перемешай (при необходимости добавь пару ложек воды от пасты), чтобы соус стал кремовым.',
    ],
  },
  {
    id: 'r22',
    title: 'Лапша вок с курицей и овощами (азиатская кухня)',
    ingredients: ['Вермишель / лапша', 'Куриное филе', 'Перец болгарский', 'Морковь', 'Соевый соус', 'Чеснок', 'Масло подсолнечное', 'Перец чёрный'],
    recipeExtras: ['имбирь', 'кунжут', 'зелёный лук'],
    time: '25 мин',
    steps: [
      'Отвари лапшу согласно инструкции на упаковке, откинь и сбрызни маслом, чтобы не слипалась.',
      'Нарежь куриное филе полосками, болгарский перец и морковь — тонкой соломкой, измельчи чеснок.',
      'На сильном огне обжарь курицу с чесноком, добавь морковь и перец на 3–4 минуты, затем влей соевый соус, соедини с лапшой и прогрей 1–2 минуты.',
    ],
  },
  {
    id: 'r23',
    title: 'Чахохбили из курицы с томатами и зеленью (грузинская кухня)',
    ingredients: ['Куриные бёдра', 'Помидоры', 'Лук репчатый', 'Чеснок', 'Зелень', 'Томатная паста', 'Соль', 'Перец чёрный', 'Итальянские травы', 'Масло сливочное'],
    recipeExtras: ['кинза / хмели-сунели (по желанию)'],
    time: '45 мин',
    steps: [
      'Нарежь куриные бёдра порционными кусками и обжарь на сухой сковороде или с каплей масла до румяности, затем отложи.',
      'На той же сковороде пассеруй нарезанный лук и чеснок, добавь рубленые помидоры, томатную пасту, соль, перец и итальянские травы.',
      'Верни курицу в томатный соус, накрой крышкой и туши на слабом огне 25–30 минут до мягкости, в конце всыпь много свежей зелени.',
    ],
  },
  {
    id: 'r24',
    title: 'Хачапури на сковороде с сыром и творогом (кавказская кухня)',
    ingredients: ['Мука', 'Кефир', 'Сыр твёрдый', 'Творог', 'Яйца', 'Разрыхлитель теста', 'Масло сливочное', 'Соль'],
    time: '25 мин',
    steps: [
      'Смешай кефир, яйцо, щепотку соли, разрыхлитель и муку до мягкого податливого теста.',
      'Натри твёрдый сыр и смешай его с творогом до однородной начинки.',
      'Раздели тесто, заверни внутрь сырную начинку, раскатай в лепёшку и обжарь на сухой или слегка смазанной сковороде под крышкой с двух сторон до румяности, смазав верх сливочным маслом.',
    ],
  },
  {
    id: 'r25',
    title: 'Плов по-домашнему с мясом и морковью (восточная кухня)',
    ingredients: ['Свиная шея', 'Рис', 'Морковь', 'Лук репчатый', 'Чеснок', 'Соль', 'Перец чёрный', 'Куркума', 'Масло подсолнечное'],
    recipeExtras: ['зира', 'барбарис'],
    time: '55 мин',
    steps: [
      'Нарежь свиную шею кусочками, лук — полукольцами, морковь — брусочками; в сильно разогретом масле обжарь мясо до румяности.',
      'Добавь лук и морковь, обжарь до мягкости, приправь солью, чёрным перцем, куркумой, зирой и барбарисом, влей немного горячей воды и потоми зирвак 15–20 минут.',
      'Разровняй промытый рис поверх мяса и моркови, воткни целые зубчики чеснока, залей горячей водой на 1,5 см выше риса и готовь под крышкой на слабом огне до полного впитывания влаги.',
    ],
  },
  {
    id: 'r26',
    title: 'Тефтели в томатном соусе с рисом',
    ingredients: ['Фарш куриный', 'Рис', 'Лук репчатый', 'Томатная паста', 'Сметана', 'Соль', 'Перец чёрный', 'Масло подсолнечное'],
    recipeExtras: ['зелень для подачи (по желанию)'],
    time: '40 мин',
    steps: [
      'Отвари рис до полуготовности, соедини с куриным фаршем, мелко нарезанным луком, солью и перцем, сформируй небольшие тефтели.',
      'Слегка обжарь тефтели на масле до лёгкого схватывания корочки.',
      'Смешай томатную пасту, ложку сметаны, соль, перец и воду, залей тефтели и туши под крышкой 20–25 минут до готовности.',
    ],
  },
  {
    id: 'r27',
    title: 'Овощное рагу с кабачком, картофелем и перцем',
    ingredients: ['Кабачок', 'Картофель', 'Морковь', 'Лук репчатый', 'Перец болгарский', 'Помидоры', 'Соль', 'Перец чёрный', 'Чеснок сушёный', 'Масло подсолнечное'],
    time: '35 мин',
    steps: [
      'Нарежь картофель и кабачок кубиками, лук — полукольцами, морковь — кружочками или соломкой, болгарский перец и помидоры — кусочками.',
      'Обжарь лук и морковь на масле, добавь картофель и перец, влей немного воды и туши под крышкой 10–12 минут.',
      'Добавь кабачок, помидоры, соль, чёрный перец и сушёный чеснок, туши ещё 10–12 минут до мягкости всех овощей.',
    ],
  },
  {
    id: 'r28',
    title: 'Паста с курицей, шампиньонами и сыром',
    ingredients: ['Макароны', 'Куриное филе', 'Шампиньоны', 'Сыр твёрдый', 'Сметана', 'Соль', 'Перец чёрный', 'Масло сливочное'],
    time: '30 мин',
    steps: [
      'Отвари макароны до готовности; нарежь куриное филе кусочками, шампиньоны — пластинками, натри сыр.',
      'Обжарь курицу и шампиньоны на сливочном масле до румяности, посоли и поперчи.',
      'Добавь сметану, прогрей пару минут, соедини с макаронами и тёртым сыром и перемешай до тягучей текстуры.',
    ],
  },
  {
    id: 'r29',
    title: 'Салат с фасолью, кукурузой, огурцом и зеленью',
    ingredients: ['Консервированный горошек / фасоль', 'Консервированная кукуруза', 'Огурцы', 'Зелень', 'Майонез', 'Соль', 'Перец чёрный'],
    recipeExtras: ['сухарики / чеснок (по желанию)'],
    time: '10 мин',
    steps: [
      'Слей жидкость с фасоли и консервированной кукурузы, при необходимости промой фасоль.',
      'Нарежь огурец кубиками и измельчи зелень.',
      'Смешай все ингредиенты, приправь солью, чёрным перцем и майонезом.',
    ],
  },
  {
    id: 'r30',
    title: 'Шарлотка с яблоками (выпечка)',
    ingredients: ['Яблоки', 'Мука', 'Сахар', 'Яйца', 'Разрыхлитель теста', 'Ванильный сахар', 'Корица', 'Масло сливочное'],
    time: '45 мин',
    steps: [
      'Взбей яйца с сахаром и ванильным сахаром до пышной светлой массы, затем аккуратно вмешай муку, разрыхлитель и корицу.',
      'Нарежь яблоки тонкими дольками; форму смажь сливочным маслом и выложи яблоки (часть можно вмешать в тесто).',
      'Залей яблоки тестом и выпекай при 180 °C около 30–35 минут до румяности и сухой зубочистки.',
    ],
  },
  {
    id: 'r31',
    title: 'Оладьи пышные на кефире (выпечка)',
    ingredients: ['Кефир', 'Мука', 'Яйца', 'Сахар', 'Разрыхлитель теста', 'Соль', 'Масло подсолнечное'],
    time: '20 мин',
    steps: [
      'Смешай тёплый кефир, яйцо, сахар, соль и разрыхлитель, затем всыпь муку и перемешай до густого теста, похожего на сметану.',
      'Дай тесту постоять 5–10 минут, не перемешивая его повторно.',
      'Выкладывай столовой ложкой на разогретую сковороду с маслом и жарь на умеренном огне по 2–3 минуты с каждой стороны до пышного румянца.',
    ],
  },
  {
    id: 'r32',
    title: 'Шоколадный кекс с какао (выпечка)',
    ingredients: ['Мука', 'Какао-порошок', 'Сахар', 'Яйца', 'Молоко', 'Разрыхлитель теста', 'Масло сливочное'],
    time: '40 мин',
    steps: [
      'Растопи сливочное масло и соедини с сахаром и яйцом, затем влей молоко.',
      'Смешай муку, какао-порошок и разрыхлитель, соедини с жидкой частью до однородного теста.',
      'Перелей тесто в форму и выпекай при 180 °C около 25–30 минут до готовности.',
    ],
  },
  {
    id: 'r33',
    title: 'Творожное печенье (выпечка)',
    ingredients: ['Творог', 'Мука', 'Масло сливочное', 'Сахар', 'Разрыхлитель теста', 'Ванильный сахар'],
    time: '35 мин',
    steps: [
      'Разотри мягкое сливочное масло с творогом и ванильным сахаром, добавь муку с разрыхлителем и замеси мягкое тесто.',
      'Раскатай тесто в пласт, вырежи кружочки, обмакни одну сторону в сахар и сложи пополам (или треугольником).',
      'Выпекай на противне при 180 °C около 20–25 минут до лёгкого золотистого цвета.',
    ],
  },
];

function getProductIcon(item: ProductItem) {
  const n = item.name.toLowerCase();

  const renderBadge = (tag: string, icon: React.ReactNode) => (
    <span className="tile-icon-composite">
      {icon}
      <span className="tile-mini-badge">{tag}</span>
    </span>
  );

  if (item.category === 'meat_fish') {
    if (n.includes('суповой')) return renderBadge('суп', <Soup size={19} />);
    if (n.includes('фарш')) {
      if (n.includes('кур')) return renderBadge('фарш · кур', <Drumstick size={18} />);
      if (n.includes('свин')) return renderBadge('фарш · свин', <Beef size={18} />);
      if (n.includes('смеш')) return renderBadge('фарш · микс', <Beef size={18} />);
      return renderBadge('фарш · гов', <Beef size={18} />);
    }
    if (n.includes('колбас') || n.includes('ветчин') || n.includes('сосиск') || n.includes('бекон')) {
      if (n.includes('сыровял') || n.includes('сырокопч')) return renderBadge('копч.', <Layers size={18} />);
      if (n.includes('варён')) return renderBadge('варён.', <Layers size={18} />);
      if (n.includes('ветчин')) return renderBadge('ветчина', <Layers size={18} />);
      if (n.includes('бекон')) return renderBadge('бекон', <Layers size={18} />);
      if (n.includes('сосиск')) return renderBadge('сосиски', <CircleDot size={18} />);
      if (n.includes('кур')) return renderBadge('колб · кур', <Drumstick size={18} />);
      return renderBadge('колб · свин', <Beef size={18} />);
    }
    if (n.includes('кур')) {
      if (n.includes('филе')) return renderBadge('филе', <Drumstick size={18} />);
      if (n.includes('крыл')) return renderBadge('крылья', <Drumstick size={18} />);
      if (n.includes('голен')) return renderBadge('голени', <Drumstick size={18} />);
      if (n.includes('окороч')) return renderBadge('окороч.', <Drumstick size={18} />);
      if (n.includes('бёдр')) return renderBadge('бёдра', <Drumstick size={18} />);
      if (n.includes('печен')) return renderBadge('субпрод.', <Drumstick size={18} />);
      return <Drumstick size={20} />;
    }
    if (
      n.includes('рыб') ||
      n.includes('скумбр') ||
      n.includes('морск') ||
      n.includes('миди') ||
      n.includes('кальмар') ||
      n.includes('гребеш') ||
      n.includes('осьминог') ||
      n.includes('кревет')
    ) {
      if (n.includes('бел')) return renderBadge('белая', <Fish size={18} />);
      if (n.includes('красн')) return renderBadge('красная', <Fish size={18} />);
      if (n.includes('скумбр')) return renderBadge('рыба', <Fish size={18} />);
      if (n.includes('морск')) return renderBadge('микс', <Fish size={18} />);
      if (n.includes('миди')) return renderBadge('мидии', <Fish size={18} />);
      if (n.includes('кальмар')) return renderBadge('кальмар', <Fish size={18} />);
      if (n.includes('гребеш')) return renderBadge('гребеш.', <Fish size={18} />);
      if (n.includes('осьминог')) return renderBadge('осьмин.', <Fish size={18} />);
      if (n.includes('кревет')) return renderBadge('кревет.', <Fish size={18} />);
      return <Fish size={20} />;
    }
    if (n.includes('лопат')) return renderBadge('лопатка', <Beef size={18} />);
    if (n.includes('вырезк')) return renderBadge('вырезка', <Beef size={18} />);
    if (n.includes('шея')) return renderBadge('шея', <Beef size={18} />);
    if (n.includes('окорок')) return renderBadge('окорок', <Beef size={18} />);
    if (n.includes('рёбр')) return renderBadge('рёбра', <Beef size={18} />);
    if (n.includes('грудин')) return renderBadge('грудинка', <Beef size={18} />);
    return <Beef size={20} />;
  }

  if (item.category === 'grains_pasta') {
    if (n.includes('макарон') || n.includes('спагетт') || n.includes('вермишел') || n.includes('лапш')) {
      return renderBadge('паста', <Utensils size={18} />);
    }
    return renderBadge('крупа', <Wheat size={18} />);
  }

  if (item.category === 'produce') {
    if (
      n.includes('яблок') ||
      n.includes('груш') ||
      n.includes('банан') ||
      n.includes('апельсин') ||
      n.includes('мандар') ||
      n.includes('лимон') ||
      n.includes('гранат') ||
      n.includes('киви')
    ) {
      return renderBadge('фрукт', <Apple size={18} />);
    }
    if (
      n.includes('зелен') ||
      n.includes('укроп') ||
      n.includes('петруш') ||
      n.includes('салат') ||
      n.includes('руккол') ||
      n.includes('шпинат') ||
      n.includes('сельдерей')
    ) {
      return renderBadge('зелень', <Leaf size={18} />);
    }
    return renderBadge('овощ', <Carrot size={18} />);
  }

  if (item.category === 'dairy') {
    if (n.includes('яйц')) return <Egg size={20} />;
    if (n.includes('сыр')) return renderBadge('сыр', <Milk size={18} />);
    if (n.includes('масл')) return renderBadge('масло', <Milk size={18} />);
    return <Milk size={20} />;
  }

  if (item.category === 'spices') {
    if (n.includes('трав')) return renderBadge('травы', <Leaf size={18} />);
    return <Flame size={20} />;
  }

  if (item.category === 'baking') {
    return <Cookie size={20} />;
  }

  if (item.category === 'pantry_staples') {
    if (n.includes('соус') || n.includes('кетчуп') || n.includes('майонез') || n.includes('горчиц')) {
      return renderBadge('соус', <Droplets size={18} />);
    }
    if (n.includes('масл')) return renderBadge('масло', <Droplets size={18} />);
    if (n.includes('арахис') || n.includes('орех') || n.includes('миндал') || n.includes('фисташк') || n.includes('кешью') || n.includes('фундук')) {
      return renderBadge('орех', <Nut size={18} />);
    }
    if (n.includes('семечк') || n.includes('кунжут')) return renderBadge('семена', <SparklesIcon size={18} />);
    return <Package size={20} />;
  }

  return <Package size={20} />;
}

function parseMinutes(timeStr: string): number {
  const match = timeStr.match(/\d+/);
  return match ? parseInt(match[0], 10) : 30;
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function matchesProduct(ingredientName: string, inStockProducts: ProductItem[]): boolean {
  const ing = ingredientName.trim().toLowerCase();
  return inStockProducts.some((p) => p.name.trim().toLowerCase() === ing);
}

export default function App() {
  const [onboardingDone, setOnboardingDone] = useState<boolean>(() => {
    return localStorage.getItem(ONBOARDING_STORAGE_KEY) === 'true';
  });
  const [onboardingStep, setOnboardingStep] = useState<1 | 2>(1);

  const [openCategories, setOpenCategories] = useState<Record<CategoryId, boolean>>({
    meat_fish: false,
    grains_pasta: false,
    produce: false,
    dairy: false,
    spices: false,
    baking: false,
    pantry_staples: false,
  });

  useEffect(() => {
    try {
      WebApp.ready();
      WebApp.expand();
      const applyTheme = () => {
        const scheme =
          WebApp.colorScheme ||
          (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        document.documentElement.setAttribute('data-theme', scheme);
      };
      applyTheme();
      WebApp.onEvent('themeChanged', applyTheme);
      return () => {
        WebApp.offEvent('themeChanged', applyTheme);
      };
    } catch {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    }
  }, []);

  const [products, setProducts] = useState<ProductItem[]>(() => {
    const saved = loadFromStorage<ProductItem[]>(PRODUCTS_STORAGE_KEY, INITIAL_PRODUCTS);
    const savedById = new Map(saved.map((item) => [item.id, item]));

    const dedupedInitial: ProductItem[] = [];
    const seenKeys = new Set<string>();

    for (const item of INITIAL_PRODUCTS) {
      const key = `${item.category}::${item.name.trim().toLowerCase()}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      const prevById = savedById.get(item.id);
      if (prevById && prevById.name.trim().toLowerCase() === item.name.trim().toLowerCase()) {
        dedupedInitial.push({
          ...item,
          inStock: Boolean(prevById.inStock),
          regular: Boolean(prevById.regular),
        });
      } else {
        dedupedInitial.push(item);
      }
    }

    const customSaved = saved.filter((item) => {
      if (!item.id || !item.id.startsWith('custom-')) return false;
      const key = `${item.category}::${item.name.trim().toLowerCase()}`;
      if (seenKeys.has(key)) return false;
      seenKeys.add(key);
      return true;
    });

    return [...customSaved, ...dedupedInitial];
  });

  const [recipes, setRecipes] = useState<RecipeItem[]>(() => {
    const saved = loadFromStorage<RecipeItem[]>(RECIPES_STORAGE_KEY, DEFAULT_RECIPES);
    return saved.map((r, idx) => {
      const defaultMatch = DEFAULT_RECIPES.find((d) => d.id === r.id) || DEFAULT_RECIPES[idx];
      const hasValidSteps =
        Array.isArray(r.steps) &&
        r.steps.length > 0 &&
        !r.steps[0].toLowerCase().startsWith('приготовь блюдо из ингредиентов');
      return {
        ...r,
        ingredients: defaultMatch && r.id === 'r20' ? defaultMatch.ingredients : r.ingredients,
        recipeExtras: r.recipeExtras ?? defaultMatch?.recipeExtras,
        steps: hasValidSteps
          ? r.steps
          : defaultMatch
            ? defaultMatch.steps
            : [
                `Подготовь ингредиенты: ${r.ingredients.join(', ')}.`,
                'Приготовь на умеренном огне до готовности, добавив соль и специи по вкусу.',
              ],
      };
    });
  });

  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>(() =>
    loadFromStorage<ShoppingItem[]>('tma_shopping_v5', [])
  );
  const [cookedIds, setCookedIds] = useState<string[]>(() =>
    loadFromStorage<string[]>('tma_cooked_v5', [])
  );
  const [plannedRecipeIds, setPlannedRecipeIds] = useState<string[]>(() =>
    loadFromStorage<string[]>(PLANNED_STORAGE_KEY, [])
  );
  const [favoriteRecipeIds, setFavoriteRecipeIds] = useState<string[]>(() =>
    loadFromStorage<string[]>(FAVORITES_STORAGE_KEY, [])
  );
  const [cookedFeedbackRecipe, setCookedFeedbackRecipe] = useState<RecipeItem | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('pantry');
  const [pantryView, setPantryView] = useState<'all' | 'in_stock'>('all');
  const [finishedMode, setFinishedMode] = useState<boolean>(false);
  const [recipeMode, setRecipeMode] = useState<RecipeMode>('all');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [recipeSearch, setRecipeSearch] = useState('');

  const [newProductName, setNewProductName] = useState('');
  const [newShoppingName, setNewShoppingName] = useState('');

  const [isAddingRecipe, setIsAddingRecipe] = useState(false);
  const [editingRecipeId, setEditingRecipeId] = useState<string | null>(null);
  const [recipeTitle, setRecipeTitle] = useState('');
  const [recipeIngredients, setRecipeIngredients] = useState('');
  const [recipeExtrasInput, setRecipeExtrasInput] = useState('');
  const [recipeTime, setRecipeTime] = useState('25 мин');
  const [recipeSteps, setRecipeSteps] = useState('');
  const [expandedRecipeIds, setExpandedRecipeIds] = useState<string[]>([]);

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(recipes));
  }, [recipes]);

  useEffect(() => {
    localStorage.setItem('tma_shopping_v5', JSON.stringify(shoppingList));
  }, [shoppingList]);

  useEffect(() => {
    localStorage.setItem('tma_cooked_v5', JSON.stringify(cookedIds));
  }, [cookedIds]);

  useEffect(() => {
    localStorage.setItem(PLANNED_STORAGE_KEY, JSON.stringify(plannedRecipeIds));
  }, [plannedRecipeIds]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteRecipeIds));
  }, [favoriteRecipeIds]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const toggleCategoryOpen = (catId: CategoryId) => {
    setOpenCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const setAllCategoriesOpen = (open: boolean) => {
    setOpenCategories({
      meat_fish: open,
      grains_pasta: open,
      produce: open,
      dairy: open,
      spices: open,
      baking: open,
      pantry_staples: open,
    });
  };

  const getTargetCategoryForNewProduct = (): CategoryId => {
    const firstOpen = CATEGORIES.find((c) => openCategories[c.id]);
    return firstOpen ? firstOpen.id : 'meat_fish';
  };

  const toggleRegularProduct = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextRegular = !p.regular;
        return {
          ...p,
          regular: nextRegular,
          inStock: nextRegular ? true : p.inStock,
        };
      })
    );
  };

  const handleProductTileClick = (item: ProductItem) => {
    if (finishedMode) {
      if (item.inStock) {
        setProducts((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, inStock: false } : p))
        );
        showToast(`«${item.name}» отмечен как закончившийся`);
      }
      return;
    }

    setProducts((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, inStock: !p.inStock } : p))
    );
  };

  const addCustomProduct = () => {
    const clean = newProductName.trim();
    if (!clean) return;

    const existing = products.find((p) => p.name.trim().toLowerCase() === clean.toLowerCase());
    if (existing) {
      setProducts((prev) =>
        prev.map((p) => (p.id === existing.id ? { ...p, inStock: true, regular: true } : p))
      );
      setNewProductName('');
      showToast(`«${existing.name}» отмечен как «Дома»`);
      return;
    }

    const targetCat = getTargetCategoryForNewProduct();
    const created: ProductItem = {
      id: `custom-${Date.now()}`,
      name: clean,
      category: targetCat,
      inStock: true,
      regular: true,
    };
    setProducts((prev) => [created, ...prev]);
    setNewProductName('');
    showToast(`Добавлено: ${clean}`);
  };

  const finishOnboarding = () => {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    setOnboardingDone(true);
    setActiveTab('pantry');
  };

  const resetOnboarding = () => {
    localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    setOnboardingStep(1);
    setOnboardingDone(false);
  };

  const inStockList = useMemo(() => products.filter((p) => p.inStock), [products]);

  const applyRegularBasketToHome = () => {
    setProducts((prev) =>
      prev.map((p) => (p.regular ? { ...p, inStock: true } : p))
    );
    showToast('Привычная корзина отмечена как «Дома»');
  };

  const addToShoppingList = (names: string[]) => {
    setShoppingList((prev) => {
      const next = [...prev];
      let addedCount = 0;
      names.forEach((rawName) => {
        const clean = rawName.trim();
        if (!clean) return;
        const alreadyExists = next.some(
          (item) => item.name.trim().toLowerCase() === clean.toLowerCase() && !item.bought
        );
        if (!alreadyExists) {
          next.push({
            id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: clean,
            bought: false,
          });
          addedCount += 1;
        }
      });
      showToast(addedCount > 0 ? `Добавлено в покупки: ${addedCount}` : 'Уже есть в списке покупок');
      return next;
    });
  };

  const addManualShoppingItem = () => {
    const clean = newShoppingName.trim();
    if (!clean) return;
    addToShoppingList([clean]);
    setNewShoppingName('');
  };

  const toggleShoppingBought = (id: string) => {
    setShoppingList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, bought: !item.bought } : item))
    );
  };

  const removeShoppingItem = (id: string) => {
    setShoppingList((prev) => prev.filter((item) => item.id !== id));
  };

  const moveBoughtToPantry = () => {
    const boughtItems = shoppingList.filter((i) => i.bought);
    if (boughtItems.length === 0) return;

    setProducts((prev) => {
      const updated = prev.map((prod) => {
        const isBought = boughtItems.some(
          (b) => b.name.trim().toLowerCase() === prod.name.trim().toLowerCase()
        );
        return isBought ? { ...prod, inStock: true } : prod;
      });

      const existingLower = new Set(updated.map((p) => p.name.trim().toLowerCase()));
      const extraFromShopping: ProductItem[] = [];

      boughtItems.forEach((b, idx) => {
        const cleanName = b.name.trim();
        const lower = cleanName.toLowerCase();
        if (!existingLower.has(lower)) {
          existingLower.add(lower);
          extraFromShopping.push({
            id: `custom-bought-${Date.now()}-${idx}`,
            name: cleanName,
            category: 'pantry_staples',
            inStock: true,
            regular: false,
          });
        }
      });

      return [...extraFromShopping, ...updated];
    });

    setShoppingList((prev) => prev.filter((i) => !i.bought));
    showToast(`Перенесено в «Дома»: ${boughtItems.length}`);
  };

  const togglePlanRecipe = (recipe: RecipeItem) => {
    setPlannedRecipeIds((prev) => {
      const exists = prev.includes(recipe.id);
      if (exists) {
        showToast(`«${recipe.title}» убрано из плана`);
        return prev.filter((id) => id !== recipe.id);
      }
      showToast(`«${recipe.title}» добавлено в план!`);
      return [...prev, recipe.id];
    });
  };

  const toggleFavoriteRecipe = (recipe: RecipeItem) => {
    setFavoriteRecipeIds((prev) => {
      const exists = prev.includes(recipe.id);
      if (exists) {
        showToast(`«${recipe.title}» убрано из любимых`);
        return prev.filter((id) => id !== recipe.id);
      }
      showToast(`«${recipe.title}» добавлено в любимые ♥`);
      return [...prev, recipe.id];
    });
  };

  const markAsCooked = (recipe: RecipeItem) => {
    setCookedIds((prev) => (prev.includes(recipe.id) ? prev : [...prev, recipe.id]));
    setPlannedRecipeIds((prev) => prev.filter((id) => id !== recipe.id));
    setCookedFeedbackRecipe(recipe);
  };

  const markIngredientFinished = (ingredientName: string) => {
    const target = ingredientName.trim().toLowerCase();
    setProducts((prev) =>
      prev.map((p) =>
        p.name.trim().toLowerCase() === target && p.inStock ? { ...p, inStock: false } : p
      )
    );
    showToast(`«${ingredientName}» убрано из «Дома»`);
  };

  const resetCookedHistory = () => {
    setCookedIds([]);
    setCookedFeedbackRecipe(null);
    showToast('История приготовленных блюд сброшена');
  };

  const resetRecipeForm = () => {
    setEditingRecipeId(null);
    setRecipeTitle('');
    setRecipeIngredients('');
    setRecipeExtrasInput('');
    setRecipeTime('25 мин');
    setRecipeSteps('');
    setIsAddingRecipe(false);
  };

  const startEditRecipe = (recipe: RecipeItem) => {
    setEditingRecipeId(recipe.id);
    setRecipeTitle(recipe.title);
    setRecipeIngredients(recipe.ingredients.join(', '));
    setRecipeExtrasInput((recipe.recipeExtras ?? []).join(', '));
    setRecipeTime(recipe.time);
    setRecipeSteps(recipe.steps.join('\n'));
    setIsAddingRecipe(true);
  };

  const saveRecipeForm = () => {
    const cleanTitle = recipeTitle.trim();
    const parsedIngredients = recipeIngredients
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!cleanTitle || parsedIngredients.length === 0) return;

    const parsedExtras = recipeExtrasInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedSteps = recipeSteps
      .split(/\n|;/)
      .map((s) => s.trim())
      .filter(Boolean);

    const resolvedSteps =
      parsedSteps.length > 0
        ? parsedSteps
        : [
            `Подготовь ингредиенты: ${parsedIngredients.join(', ')}.`,
            'Приготовь на умеренном огне до готовности, добавив соль и специи по вкусу.',
          ];

    if (editingRecipeId) {
      setRecipes((prev) =>
        prev.map((r) =>
          r.id === editingRecipeId
            ? {
                ...r,
                title: cleanTitle,
                ingredients: parsedIngredients,
                recipeExtras: parsedExtras.length > 0 ? parsedExtras : undefined,
                time: recipeTime.trim() || '30 мин',
                steps: resolvedSteps,
              }
            : r
        )
      );
      showToast(`Рецепт «${cleanTitle}» обновлён`);
      resetRecipeForm();
      return;
    }

    const created: RecipeItem = {
      id: `custom-${Date.now()}`,
      title: cleanTitle,
      ingredients: parsedIngredients,
      recipeExtras: parsedExtras.length > 0 ? parsedExtras : undefined,
      time: recipeTime.trim() || '30 мин',
      steps: resolvedSteps,
    };

    setRecipes((prev) => [created, ...prev]);
    resetRecipeForm();
    setActiveTab('all_recipes');
    showToast(`Рецепт «${cleanTitle}» сохранён в книге!`);
  };

  const deleteRecipe = (id: string) => {
    setRecipes((prev) => prev.filter((r) => r.id !== id));
    setPlannedRecipeIds((prev) => prev.filter((pid) => pid !== id));
    setFavoriteRecipeIds((prev) => prev.filter((fid) => fid !== id));
    if (editingRecipeId === id) {
      resetRecipeForm();
    }
    showToast('Рецепт удалён');
  };

  const toggleRecipeExpand = (id: string) => {
    setExpandedRecipeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const evaluatedRecipes = useMemo(() => {
    return recipes
      .filter((r) => !cookedIds.includes(r.id))
      .map((recipe) => {
        const missingFromHome = recipe.ingredients.filter(
          (ing) => !matchesProduct(ing, inStockList)
        );
        return {
          ...recipe,
          missingFromHome,
          canCookNow: missingFromHome.length === 0,
        };
      });
  }, [recipes, cookedIds, inStockList]);

  const plannedRecipes = useMemo(() => {
    return evaluatedRecipes.filter((r) => plannedRecipeIds.includes(r.id));
  }, [evaluatedRecipes, plannedRecipeIds]);

  const favoriteCount = useMemo(() => {
    return recipes.filter((r) => favoriteRecipeIds.includes(r.id)).length;
  }, [recipes, favoriteRecipeIds]);

  const matchesSearchAndTime = (recipe: RecipeItem) => {
    const q = recipeSearch.trim().toLowerCase();
    if (q) {
      const inTitle = recipe.title.toLowerCase().includes(q);
      const inIngs = recipe.ingredients.some((ing) => ing.toLowerCase().includes(q));
      const inExtras = (recipe.recipeExtras ?? []).some((ex) => ex.toLowerCase().includes(q));
      if (!inTitle && !inIngs && !inExtras) return false;
    }

    if (timeFilter !== 'all') {
      const mins = parseMinutes(recipe.time);
      if (timeFilter === 'fast' && mins > 20) return false;
      if (timeFilter === 'medium' && (mins <= 20 || mins > 40)) return false;
      if (timeFilter === 'long' && mins <= 40) return false;
    }

    return true;
  };

  const filteredRecipes = useMemo(() => {
    return evaluatedRecipes.filter((r) => {
      if (!matchesSearchAndTime(r)) return false;
      if (recipeMode === 'can_cook') return r.canCookNow;
      if (recipeMode === 'almost_ready') return !r.canCookNow && r.missingFromHome.length <= 2;
      if (recipeMode === 'favorites') return favoriteRecipeIds.includes(r.id);
      return true;
    });
  }, [evaluatedRecipes, recipeMode, favoriteRecipeIds, recipeSearch, timeFilter]);

  const filteredBookRecipes = useMemo(() => {
    return recipes.filter(matchesSearchAndTime);
  }, [recipes, recipeSearch, timeFilter]);

  const activeShoppingCount = shoppingList.filter((i) => !i.bought).length;

  const renderProductTile = (item: ProductItem) => {
    const tileClass = item.inStock
      ? 'product-tile in-stock'
      : finishedMode
        ? 'product-tile out-stock'
        : 'product-tile';

    return (
      <button
        key={item.id}
        type="button"
        className={tileClass}
        onClick={() => handleProductTileClick(item)}
      >
        <div className="tile-icon">{getProductIcon(item)}</div>
        <span className="tile-name">{item.name}</span>
        <span className="tile-status">
          {item.inStock ? 'Дома' : finishedMode ? 'Нет дома' : 'Нажми'}
        </span>
      </button>
    );
  };

  const renderRecipeForm = (heading: string) => (
    <div className="form-card">
      <div className="recipe-top">
        <h3>{editingRecipeId ? 'Редактирование рецепта' : heading}</h3>
        <button type="button" className="link-btn" onClick={resetRecipeForm}>
          Отмена
        </button>
      </div>
      <input
        type="text"
        placeholder="Название блюда"
        value={recipeTitle}
        onChange={(e) => setRecipeTitle(e.target.value)}
      />
      <input
        type="text"
        placeholder="Продукты из каталога через запятую (например: Свиная шея, Рис, Морковь)"
        value={recipeIngredients}
        onChange={(e) => setRecipeIngredients(e.target.value)}
      />
      <input
        type="text"
        placeholder="Специально для блюда через запятую (например: зира, барбарис)"
        value={recipeExtrasInput}
        onChange={(e) => setRecipeExtrasInput(e.target.value)}
      />
      <input
        type="text"
        placeholder="Время готовки (например, 35 мин)"
        value={recipeTime}
        onChange={(e) => setRecipeTime(e.target.value)}
      />
      <input
        type="text"
        placeholder="Шаги приготовления (каждый шаг с новой строки или через ;)"
        value={recipeSteps}
        onChange={(e) => setRecipeSteps(e.target.value)}
      />
      <button type="button" className="btn-primary" onClick={saveRecipeForm}>
        {editingRecipeId ? 'Сохранить изменения' : 'Сохранить рецепт'}
      </button>
    </div>
  );

  if (!onboardingDone) {
    return (
      <div className="app-shell">
        <header className="app-header">
          <span className="step-pill">Шаг {onboardingStep} из 2</span>
          <h1>
            {onboardingStep === 1
              ? 'Что обычно покупаешь?'
              : 'Что уже есть дома сейчас?'}
          </h1>
          <p className="subtitle">
            {onboardingStep === 1
              ? 'Нажми на категорию, чтобы раскрыть плитки и отметить привычную корзину.'
              : 'Проверь и отметь продукты, которые уже лежат дома.'}
          </p>
        </header>

        <div className="add-row">
          <input
            type="text"
            placeholder="Добавить продукт..."
            value={newProductName}
            onChange={(e) => setNewProductName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCustomProduct()}
          />
          <button type="button" className="btn-primary icon-btn" onClick={addCustomProduct}>
            <Plus size={18} />
          </button>
        </div>

        <div className="cat-toolbar">
          <button type="button" className="link-btn" onClick={() => setAllCategoriesOpen(true)}>
            Раскрыть все
          </button>
          <button type="button" className="link-btn" onClick={() => setAllCategoriesOpen(false)}>
            Свернуть все
          </button>
        </div>

        <div className="categories-stack">
          {CATEGORIES.map((cat) => {
            const catItems = products.filter((p) => p.category === cat.id);
            const selectedInCat = catItems.filter((p) =>
              onboardingStep === 1 ? p.regular : p.inStock
            ).length;
            const isOpen = openCategories[cat.id];

            return (
              <div key={cat.id} className="category-accordion">
                <button
                  type="button"
                  className="category-header"
                  onClick={() => toggleCategoryOpen(cat.id)}
                >
                  <div>
                    <div className="category-title">{cat.title}</div>
                    <div className="category-sub">{cat.subtitle}</div>
                  </div>
                  <div className="category-right">
                    <span className="count-pill">
                      {selectedInCat} / {catItems.length}
                    </span>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </button>

                {isOpen && (
                  <div className="tile-grid">
                    {catItems.map((item) => {
                      const active = onboardingStep === 1 ? item.regular : item.inStock;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`product-tile ${active ? 'in-stock' : ''}`}
                          onClick={() => {
                            if (onboardingStep === 1) {
                              toggleRegularProduct(item.id);
                            } else {
                              setProducts((prev) =>
                                prev.map((p) =>
                                  p.id === item.id ? { ...p, inStock: !p.inStock } : p
                                )
                              );
                            }
                          }}
                        >
                          <div className="tile-icon">{getProductIcon(item)}</div>
                          <span className="tile-name">{item.name}</span>
                          <span className="tile-status">{active ? 'Выбрано' : 'Нажми'}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="onboarding-footer">
          {onboardingStep === 1 ? (
            <button
              type="button"
              className="btn-primary full-btn"
              onClick={() => {
                applyRegularBasketToHome();
                setOnboardingStep(2);
              }}
            >
              Далее: что есть дома <ArrowRight size={16} />
            </button>
          ) : (
            <div className="actions-split">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setOnboardingStep(1)}
              >
                Назад
              </button>
              <button
                type="button"
                className="btn-primary full-btn"
                onClick={finishOnboarding}
              >
                Готово, к рецептам <Sparkles size={16} />
              </button>
            </div>
          )}
        </div>

        {toast && <div className="toast">{toast}</div>}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header compact">
        <div>
          <h1>Умный холодильник</h1>
          <p className="subtitle">
            Дома: <strong>{inStockList.length}</strong> · Любимых: <strong>{favoriteCount}</strong> · В плане: <strong>{plannedRecipes.length}</strong>
          </p>
        </div>
        <button type="button" className="link-btn" onClick={resetOnboarding}>
          Настройка
        </button>
      </header>

      <nav className="bottom-tabs">
        <button
          className={`tab-btn ${activeTab === 'pantry' ? 'active' : ''}`}
          onClick={() => setActiveTab('pantry')}
        >
          <Refrigerator size={17} />
          <span>Продукты</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'recipes' ? 'active' : ''}`}
          onClick={() => setActiveTab('recipes')}
        >
          <ChefHat size={17} />
          <span>Что готовим{plannedRecipes.length > 0 ? ` (${plannedRecipes.length})` : ''}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'shopping' ? 'active' : ''}`}
          onClick={() => setActiveTab('shopping')}
        >
          <ShoppingCart size={17} />
          <span>Покупки{activeShoppingCount > 0 ? ` (${activeShoppingCount})` : ''}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'all_recipes' ? 'active' : ''}`}
          onClick={() => setActiveTab('all_recipes')}
        >
          <BookOpen size={17} />
          <span>Книга</span>
        </button>
      </nav>

      <main className="tab-content">
        {activeTab === 'pantry' && (
          <section className="section">
            <div className="pantry-top-controls">
              <div className="view-switch">
                <button
                  type="button"
                  className={`chip-btn ${pantryView === 'all' ? 'active' : ''}`}
                  onClick={() => {
                    setPantryView('all');
                    setFinishedMode(false);
                  }}
                >
                  Весь каталог ({products.length})
                </button>
                <button
                  type="button"
                  className={`chip-btn ${pantryView === 'in_stock' ? 'active' : ''}`}
                  onClick={() => {
                    setPantryView('in_stock');
                    setFinishedMode(false);
                  }}
                >
                  Дома ({inStockList.length})
                </button>
              </div>

              <button
                type="button"
                className={`chip-btn finished-toggle ${finishedMode ? 'active' : ''}`}
                onClick={() => {
                  setPantryView('in_stock');
                  setFinishedMode((prev) => !prev);
                }}
              >
                {finishedMode ? 'Готово со списанием' : 'Закончилось'}
              </button>
            </div>

            {finishedMode && (
              <p className="hint finished-hint">
                Режим списания: нажми на плитку продукта, который закончился дома.
              </p>
            )}

            <div className="add-row">
              <input
                type="text"
                placeholder="Добавить продукт..."
                value={newProductName}
                onChange={(e) => setNewProductName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCustomProduct()}
              />
              <button type="button" className="btn-primary icon-btn" onClick={addCustomProduct}>
                <Plus size={18} />
              </button>
            </div>

            {pantryView === 'in_stock' ? (
              inStockList.length === 0 ? (
                <div className="empty-state">
                  Пока ничего не отмечено как «Дома». Переключись на «Весь каталог» и нажми на нужные плитки.
                </div>
              ) : (
                <div className="tile-grid">
                  {inStockList.map((item) => renderProductTile(item))}
                </div>
              )
            ) : (
              <>
                <div className="cat-toolbar">
                  <button type="button" className="link-btn" onClick={() => setAllCategoriesOpen(true)}>
                    Раскрыть все
                  </button>
                  <button type="button" className="link-btn" onClick={() => setAllCategoriesOpen(false)}>
                    Свернуть все
                  </button>
                </div>

                <div className="categories-stack">
                  {CATEGORIES.map((cat) => {
                    const catItems = products.filter((p) => p.category === cat.id);
                    const homeInCat = catItems.filter((p) => p.inStock).length;
                    const isOpen = openCategories[cat.id];

                    return (
                      <div key={cat.id} className="category-accordion">
                        <button
                          type="button"
                          className="category-header"
                          onClick={() => toggleCategoryOpen(cat.id)}
                        >
                          <div>
                            <div className="category-title">{cat.title}</div>
                            <div className="category-sub">{cat.subtitle}</div>
                          </div>
                          <div className="category-right">
                            <span className="count-pill">
                              Дома: {homeInCat} / {catItems.length}
                            </span>
                            {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                          </div>
                        </button>

                        {isOpen && (
                          <div className="tile-grid">
                            {catItems.map((item) => renderProductTile(item))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}

        {activeTab === 'recipes' && (
          <section className="section">
            {plannedRecipes.length > 0 && (
              <div className="planned-strip">
                <div className="recipe-top">
                  <strong>Выбрано к готовке ({plannedRecipes.length})</strong>
                </div>
                <div className="planned-chips">
                  {plannedRecipes.map((pr) => (
                    <span key={pr.id} className="planned-chip">
                      <span>{pr.title}</span>
                      <button
                        type="button"
                        className="planned-chip-remove"
                        onClick={() => togglePlanRecipe(pr)}
                        title="Убрать из плана"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="search-box">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Поиск по блюду, продукту или специи..."
                value={recipeSearch}
                onChange={(e) => setRecipeSearch(e.target.value)}
              />
              {recipeSearch && (
                <button
                  type="button"
                  className="icon-ghost"
                  onClick={() => setRecipeSearch('')}
                  title="Очистить поиск"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="filter-row">
              <button
                className={`chip-btn ${recipeMode === 'all' ? 'active' : ''}`}
                onClick={() => setRecipeMode('all')}
              >
                Все ({evaluatedRecipes.length})
              </button>
              <button
                className={`chip-btn ${recipeMode === 'can_cook' ? 'active' : ''}`}
                onClick={() => setRecipeMode('can_cook')}
              >
                Из того, что есть ({evaluatedRecipes.filter((r) => r.canCookNow).length})
              </button>
              <button
                className={`chip-btn ${recipeMode === 'almost_ready' ? 'active' : ''}`}
                onClick={() => setRecipeMode('almost_ready')}
              >
                Дома + докупить
              </button>
              <button
                className={`chip-btn ${recipeMode === 'favorites' ? 'active' : ''}`}
                onClick={() => setRecipeMode('favorites')}
              >
                ♥ Любимые ({favoriteCount})
              </button>
            </div>

            <div className="filter-row">
              <button
                className={`chip-btn small-chip ${timeFilter === 'all' ? 'active' : ''}`}
                onClick={() => setTimeFilter('all')}
              >
                Любое время
              </button>
              <button
                className={`chip-btn small-chip ${timeFilter === 'fast' ? 'active' : ''}`}
                onClick={() => setTimeFilter('fast')}
              >
                До 20 мин
              </button>
              <button
                className={`chip-btn small-chip ${timeFilter === 'medium' ? 'active' : ''}`}
                onClick={() => setTimeFilter('medium')}
              >
                25–40 мин
              </button>
              <button
                className={`chip-btn small-chip ${timeFilter === 'long' ? 'active' : ''}`}
                onClick={() => setTimeFilter('long')}
              >
                45+ мин
              </button>
            </div>

            <div className="toolbar-actions">
              <button
                className="btn-secondary small-btn"
                onClick={() => {
                  if (isAddingRecipe) {
                    resetRecipeForm();
                  } else {
                    setEditingRecipeId(null);
                    setIsAddingRecipe(true);
                  }
                }}
              >
                <Plus size={15} /> {isAddingRecipe ? 'Закрыть форму' : 'Свой рецепт'}
              </button>
              {cookedIds.length > 0 && (
                <button className="link-btn" onClick={resetCookedHistory}>
                  <RotateCcw size={14} /> Вернуть приготовленные ({cookedIds.length})
                </button>
              )}
            </div>

            {cookedFeedbackRecipe && (
              <div className="form-card">
                <div className="recipe-top">
                  <strong>Закончилось после «{cookedFeedbackRecipe.title}»?</strong>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setCookedFeedbackRecipe(null)}
                  >
                    Готово
                  </button>
                </div>
                <p className="hint" style={{ marginBottom: 4 }}>
                  Нажми на продукт, чтобы убрать его из «Дома»
                </p>
                <div className="recipe-actions">
                  {cookedFeedbackRecipe.ingredients.map((ing) => {
                    const isCurrentlyInStock = matchesProduct(ing, inStockList);
                    return (
                      <button
                        key={ing}
                        type="button"
                        className={isCurrentlyInStock ? 'btn-secondary small-btn' : 'badge'}
                        disabled={!isCurrentlyInStock}
                        onClick={() => markIngredientFinished(ing)}
                      >
                        {isCurrentlyInStock ? `Закончилось: ${ing}` : `${ing} (уже нет дома)`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {isAddingRecipe && renderRecipeForm('Новый рецепт')}

            {filteredRecipes.length === 0 ? (
              <div className="empty-state">
                {recipeMode === 'favorites'
                  ? 'Пока нет любимых блюд. Нажми на сердечко на карточке любого блюда, которое нравится.'
                  : 'Подходящих блюд по текущим фильтрам или поиску пока нет.'}
              </div>
            ) : (
              <div className="recipe-list">
                {filteredRecipes.map((recipe) => {
                  const isPlanned = plannedRecipeIds.includes(recipe.id);
                  const isFavorite = favoriteRecipeIds.includes(recipe.id);
                  const extras = recipe.recipeExtras ?? [];
                  const itemsToBuy = [...recipe.missingFromHome, ...extras];

                  return (
                    <div
                      key={recipe.id}
                      className={`recipe-card ${isPlanned ? 'planned' : ''}`}
                    >
                      <div className="recipe-top">
                        <strong>{recipe.title}</strong>
                        <div className="actions">
                          <button
                            type="button"
                            className={`heart-btn ${isFavorite ? 'active' : ''}`}
                            onClick={() => toggleFavoriteRecipe(recipe)}
                            title={isFavorite ? 'Убрать из любимых' : 'В любимые'}
                          >
                            <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                          </button>
                          {isPlanned && <span className="planned-badge">В плане</span>}
                          <span className="badge">{recipe.time}</span>
                        </div>
                      </div>

                      <p className="ingredients-text">
                        Состав: {recipe.ingredients.join(', ')}
                      </p>

                      {extras.length > 0 && (
                        <div className="recipe-extras-box">
                          <span className="recipe-extras-label">Специально для рецепта:</span>{' '}
                          <span className="recipe-extras-items">{extras.join(', ')}</span>
                        </div>
                      )}

                      {recipe.canCookNow ? (
                        <span className="status-ok">
                          {extras.length > 0
                            ? '✓ Основные продукты дома (проверь спец-ингредиенты)'
                            : '✓ Все продукты есть дома'}
                        </span>
                      ) : (
                        <span className="status-warn">
                          Не хватает дома: {recipe.missingFromHome.join(', ')}
                        </span>
                      )}

                      <div className="recipe-actions">
                        <button
                          type="button"
                          className={isPlanned ? 'btn-primary' : 'btn-secondary'}
                          onClick={() => togglePlanRecipe(recipe)}
                        >
                          {isPlanned ? (
                            <>
                              <BookmarkCheck size={15} /> В плане
                            </>
                          ) : (
                            <>
                              <Bookmark size={15} /> Буду готовить
                            </>
                          )}
                        </button>
                        {itemsToBuy.length > 0 && (
                          <button
                            className="btn-secondary"
                            onClick={() => addToShoppingList(itemsToBuy)}
                          >
                            + В покупки ({itemsToBuy.length})
                          </button>
                        )}
                        <button
                          className="btn-secondary"
                          onClick={() => markAsCooked(recipe)}
                        >
                          <Check size={15} /> Приготовили
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => toggleRecipeExpand(recipe.id)}
                        >
                          {expandedRecipeIds.includes(recipe.id) ? 'Скрыть способ' : 'Способ'}
                        </button>
                        <button
                          type="button"
                          className="icon-ghost"
                          onClick={() => startEditRecipe(recipe)}
                          title="Редактировать рецепт"
                        >
                          <Pencil size={15} />
                        </button>
                      </div>

                      {expandedRecipeIds.includes(recipe.id) && (
                        <div className="recipe-steps-box">
                          {recipe.steps.map((step, idx) => (
                            <p key={idx} className="recipe-step-line">
                              <strong>{idx + 1}.</strong> {step}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === 'shopping' && (
          <section className="section">
            <div className="recipe-top">
              <h2>Список покупок</h2>
              {shoppingList.some((i) => i.bought) && (
                <div className="actions">
                  <button
                    type="button"
                    className="btn-primary small-btn"
                    onClick={moveBoughtToPantry}
                  >
                    В «Дома» ({shoppingList.filter((i) => i.bought).length})
                  </button>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setShoppingList((prev) => prev.filter((i) => !i.bought))}
                  >
                    Очистить
                  </button>
                </div>
              )}
            </div>

            <div className="add-row">
              <input
                type="text"
                placeholder="Что ещё купить..."
                value={newShoppingName}
                onChange={(e) => setNewShoppingName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addManualShoppingItem()}
              />
              <button className="btn-primary icon-btn" onClick={addManualShoppingItem}>
                <Plus size={18} />
              </button>
            </div>

            {shoppingList.length === 0 ? (
              <div className="empty-state">
                Список покупок пуст. Добавь продукты вручную или нажми «+ В покупки» у блюда.
              </div>
            ) : (
              <ul className="shopping-list">
                {shoppingList.map((item) => (
                  <li key={item.id} className={`shopping-item ${item.bought ? 'bought' : ''}`}>
                    <button
                      type="button"
                      className="shopping-check"
                      onClick={() => toggleShoppingBought(item.id)}
                    >
                      <span className="checkbox-box">{item.bought && <Check size={14} />}</span>
                      <span>{item.name}</span>
                    </button>
                    <button
                      type="button"
                      className="icon-ghost"
                      onClick={() => removeShoppingItem(item.id)}
                      title="Удалить"
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {activeTab === 'all_recipes' && (
          <section className="section">
            <div className="recipe-top">
              <h2>Книга рецептов ({filteredBookRecipes.length} из {recipes.length})</h2>
              <button
                className="btn-primary small-btn"
                onClick={() => {
                  if (isAddingRecipe) {
                    resetRecipeForm();
                  } else {
                    setEditingRecipeId(null);
                    setIsAddingRecipe(true);
                  }
                }}
              >
                <Plus size={15} /> {isAddingRecipe ? 'Закрыть' : 'Добавить'}
              </button>
            </div>

            <div className="search-box">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Поиск в книге по названию или ингредиенту..."
                value={recipeSearch}
                onChange={(e) => setRecipeSearch(e.target.value)}
              />
              {recipeSearch && (
                <button
                  type="button"
                  className="icon-ghost"
                  onClick={() => setRecipeSearch('')}
                  title="Очистить поиск"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="filter-row">
              <button
                className={`chip-btn small-chip ${timeFilter === 'all' ? 'active' : ''}`}
                onClick={() => setTimeFilter('all')}
              >
                Любое время
              </button>
              <button
                className={`chip-btn small-chip ${timeFilter === 'fast' ? 'active' : ''}`}
                onClick={() => setTimeFilter('fast')}
              >
                До 20 мин
              </button>
              <button
                className={`chip-btn small-chip ${timeFilter === 'medium' ? 'active' : ''}`}
                onClick={() => setTimeFilter('medium')}
              >
                25–40 мин
              </button>
              <button
                className={`chip-btn small-chip ${timeFilter === 'long' ? 'active' : ''}`}
                onClick={() => setTimeFilter('long')}
              >
                45+ мин
              </button>
            </div>

            {isAddingRecipe && renderRecipeForm('Новый рецепт в книгу')}

            <div className="recipe-list">
              {filteredBookRecipes.map((recipe) => {
                const isFavorite = favoriteRecipeIds.includes(recipe.id);
                const isPlanned = plannedRecipeIds.includes(recipe.id);
                const extras = recipe.recipeExtras ?? [];
                return (
                  <div key={recipe.id} className={`recipe-card ${isPlanned ? 'planned' : ''}`}>
                    <div className="recipe-top">
                      <strong>{recipe.title}</strong>
                      <div className="actions">
                        <button
                          type="button"
                          className={`heart-btn ${isFavorite ? 'active' : ''}`}
                          onClick={() => toggleFavoriteRecipe(recipe)}
                          title={isFavorite ? 'Убрать из любимых' : 'В любимые'}
                        >
                          <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                        </button>
                        {isPlanned && <span className="planned-badge">В плане</span>}
                        <span className="badge">{recipe.time}</span>
                        {!recipe.id.startsWith('r') && (
                          <button
                            type="button"
                            className="icon-ghost"
                            onClick={() => deleteRecipe(recipe.id)}
                            title="Удалить рецепт"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="ingredients-text">Состав: {recipe.ingredients.join(', ')}</p>

                    {extras.length > 0 && (
                      <div className="recipe-extras-box">
                        <span className="recipe-extras-label">Специально для рецепта:</span>{' '}
                        <span className="recipe-extras-items">{extras.join(', ')}</span>
                      </div>
                    )}

                    <div className="recipe-actions">
                      <button
                        type="button"
                        className={isPlanned ? 'btn-primary' : 'btn-secondary'}
                        onClick={() => togglePlanRecipe(recipe)}
                      >
                        {isPlanned ? (
                          <>
                            <BookmarkCheck size={15} /> В плане
                          </>
                        ) : (
                          <>
                            <Bookmark size={15} /> Буду готовить
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => toggleRecipeExpand(recipe.id)}
                      >
                        {expandedRecipeIds.includes(recipe.id) ? 'Скрыть способ' : 'Способ'}
                      </button>
                      <button
                        type="button"
                        className="icon-ghost"
                        onClick={() => startEditRecipe(recipe)}
                        title="Редактировать рецепт"
                      >
                        <Pencil size={15} />
                      </button>
                    </div>

                    {expandedRecipeIds.includes(recipe.id) && (
                      <div className="recipe-steps-box">
                        {recipe.steps.map((step, idx) => (
                          <p key={idx} className="recipe-step-line">
                            <strong>{idx + 1}.</strong> {step}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}