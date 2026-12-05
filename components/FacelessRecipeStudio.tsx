import React, { useState, useRef, useEffect } from 'react';
import { ChatMode } from '../types';

interface FacelessRecipeStudioProps {
  onBack?: () => void;
  onNavigateToRemotion?: () => void;
  onNavigateToCreatorTrio?: () => void;
  onNavigateToCommandLine?: () => void;
  onNavigateToAestheticFonts?: () => void;
  onNavigateToYouTube?: () => void;
}

export type RecipeTab =
  | 'trending_cuisine'
  | 'recipe_deconstruct'
  | 'video_studio'
  | 'storyboard_editor'
  | 'export_center';

export interface TrendingRecipeItem {
  id: string;
  name: string;
  hindiName?: string;
  region: 'North Indian' | 'South Indian' | 'Street Food & Chaat' | 'Sweets & Desserts' | 'Indo-Chinese' | 'Healthy & Sattvic' | 'Mughlai & Royal';
  category: string;
  diet: 'Vegetarian' | 'Non-Veg' | 'Vegan' | 'Jain-Friendly';
  prepTime: string;
  cookTime: string;
  difficulty: 'Easy (15m)' | 'Medium (30m)' | 'Chef Master (45m+)';
  spiceLevel: 'Mild' | 'Medium' | 'Spicy 🔥' | 'Extra Desi Fire 🌶️🌶️';
  viralScore: number;
  trendingViews: string;
  bgGradient: string;
  heroEmoji: string;
  shortHook: string;
  description: string;
  ingredients: { item: string; amount: string }[];
  steps: string[];
  musicTrack: string;
  tags: string[];
}

export interface VideoScene {
  id: string;
  sceneNumber: number;
  durationSec: number;
  title: string;
  shotType: 'Macro Close-Up' | 'Overhead Flat-Lay' | '45° Action Pour' | 'Slow-Mo Garnish' | 'Final Plating & Pull';
  visualDescription: string;
  spokenAudio: string;
  onScreenText: string;
  ingredientHighlight?: string;
  spiceBadge?: string;
  bgGradient: string;
  icon: string;
}

const TRENDING_INDIAN_RECIPES: TrendingRecipeItem[] = [
  {
    id: 'rec-1',
    name: 'Smoky Butter Chicken (Murgh Makhani)',
    hindiName: 'मुर्ग मखनी (बटर चिकन)',
    region: 'North Indian',
    category: 'Curry & Gravy',
    diet: 'Non-Veg',
    prepTime: '20 mins',
    cookTime: '25 mins',
    difficulty: 'Medium (30m)',
    spiceLevel: 'Medium',
    viralScore: 99,
    trendingViews: '18.4M Views',
    bgGradient: 'from-amber-950 via-rose-950 to-black',
    heroEmoji: '🍗',
    shortHook: 'Stop ordering restaurant Butter Chicken! Here is the 100-year-old Old Delhi smoky charcoal trick... 🤯',
    description: 'Tender chicken marinated in hung curd and tandoori spices, simmered in a velvety, buttery tomato-cashew gravy and infused with smoky dhungar charcoal aroma.',
    ingredients: [
      { item: 'Boneless Chicken Thighs', amount: '500g (Cut in chunks)' },
      { item: 'Hung Curd / Greek Yogurt', amount: '1/2 Cup' },
      { item: 'Kashmiri Red Chilli Powder', amount: '2 tbsp (For color)' },
      { item: 'Butter & Desi Ghee', amount: '4 tbsp + 2 tbsp' },
      { item: 'Ripe Roma Tomatoes (Pureed)', amount: '5 Large' },
      { item: 'Cashew Nut Paste', amount: '1/4 Cup (Soaked)' },
      { item: 'Kasuri Methi (Roasted & Crushed)', amount: '1.5 tbsp' },
      { item: 'Fresh Heavy Cream', amount: '3 tbsp' },
      { item: 'Charcoal piece + 1 clove', amount: 'For Live Smoke (Dhungar)' },
    ],
    steps: [
      'Marinate chicken with yogurt, ginger-garlic paste, kashmiri chilli, and garam masala for 30 mins.',
      'Sear chicken on high heat with ghee until charred edges appear (5-7 mins).',
      'In a pan, cook pureed tomatoes with whole cardamom, mace, and butter until oil separates.',
      'Blend in soaked cashew cream for silky restaurant-grade texture.',
      'Drop seared chicken, simmer for 8 mins, and crush roasted kasuri methi on top.',
      'Perform Dhungar: Place burning red charcoal on an onion cup, drop ghee, and cover for 2 mins!',
    ],
    musicTrack: 'Desi Lo-Fi Sitar Chillhop',
    tags: ['#ButterChicken', '#OldDelhiFood', '#IndianRecipe', '#DesiFood', '#ChickenLover'],
  },
  {
    id: 'rec-2',
    name: 'Creamy Paneer Lababdar & Garlic Naan',
    hindiName: 'पनीर लबाबदार',
    region: 'North Indian',
    category: 'Rich Gravy',
    diet: 'Vegetarian',
    prepTime: '15 mins',
    cookTime: '20 mins',
    difficulty: 'Easy (15m)',
    spiceLevel: 'Medium',
    viralScore: 98,
    trendingViews: '14.2M Views',
    bgGradient: 'from-orange-950 via-amber-950 to-black',
    heroEmoji: '🧀',
    shortHook: 'The secret to melting restaurant Paneer Lababdar is grating HALF the paneer directly into the gravy! 🧀',
    description: 'Cottage cheese cubes bathed in a luscious tomato-onion reduction with grated paneer cooked right into the sauce for irresistible mouthfeel.',
    ingredients: [
      { item: 'Fresh Soft Malai Paneer', amount: '300g (Cubed + 50g Grated)' },
      { item: 'Onions (Finely Chopped)', amount: '2 Medium' },
      { item: 'Tomato Puree', amount: '1.5 Cups' },
      { item: 'Ginger Garlic Paste', amount: '1.5 tbsp' },
      { item: 'Melon Seeds (Magaz) & Cashew', amount: '3 tbsp soaked' },
      { item: 'Kasuri Methi & Garam Masala', amount: '1 tbsp each' },
      { item: 'Amul Butter', amount: '3 tbsp' },
    ],
    steps: [
      'Sauté whole spices in butter, add onions and cook till golden brown.',
      'Add tomato puree and cook till thick paste forms with glossy oil floating.',
      'Pour smooth melon-seed and cashew puree to create a golden velvety base.',
      'Add the secret weapon: 50g grated paneer, which thickens the sauce instantly!',
      'Gently slide in paneer cubes, swirl heavy cream, and garnish with fresh coriander.',
    ],
    musicTrack: 'Sitar & Tabla Fusion Beat',
    tags: ['#PaneerLababdar', '#VegRecipe', '#PaneerTikka', '#DinnerIdeas', '#FoodShorts'],
  },
  {
    id: 'rec-3',
    name: 'Crispy Bengaluru Ghee Roast Masala Dosa',
    hindiName: 'मसाला डोसा (घी रोस्ट)',
    region: 'South Indian',
    category: 'Breakfast & Street Style',
    diet: 'Vegetarian',
    prepTime: '10 mins',
    cookTime: '10 mins',
    difficulty: 'Easy (15m)',
    spiceLevel: 'Medium',
    viralScore: 97,
    trendingViews: '22.8M Views',
    bgGradient: 'from-amber-950 via-yellow-950 to-black',
    heroEmoji: '🥞',
    shortHook: 'This 1 ingredient makes your Dosa 10x crispier and golden just like Bangalore CTR! 🥞🔥',
    description: 'Ultra-crispy fermented rice-lentil crepe slathered with red garlic chutney, fragrant spiced potato masala, and drenched in bubbling desi ghee.',
    ingredients: [
      { item: 'Fermented Dosa Batter', amount: '2 Cups (Rice + Urad + Chana Dal)' },
      { item: 'Desi Cow Ghee', amount: '3-4 tbsp per Dosa' },
      { item: 'Red Garlic Byadagi Chutney', amount: '2 tbsp' },
      { item: 'Boiled Spiced Potato Bhaji', amount: '1 Cup' },
      { item: 'Mustard seeds & Curry leaves', amount: '1 tbsp for tempering' },
    ],
    steps: [
      'Heat cast iron tawa to smoking point, wipe with half an onion and splash water.',
      'Pour 1 ladle of batter and swirl thinly in a spiral motion from center outward.',
      'Drizzle liberal spoons of golden pure desi ghee all around the edges.',
      'Smear spicy red garlic chutney evenly across the sizzling crepe.',
      'Place a generous portion of spiced potato mash in the center and fold into a golden triangle!',
    ],
    musicTrack: 'Carnatic Trap Fusion',
    tags: ['#DosaRoast', '#SouthIndianFood', '#StreetFoodIndia', '#CrispyDosa', '#BreakfastHacks'],
  },
  {
    id: 'rec-4',
    name: 'Mumbai Juhu Beach Pav Bhaji with Amul Butter Slab',
    hindiName: 'मुंबई स्टाइल पाव भाजी',
    region: 'Street Food & Chaat',
    category: 'Chaat & Street Food',
    diet: 'Vegetarian',
    prepTime: '15 mins',
    cookTime: '20 mins',
    difficulty: 'Easy (15m)',
    spiceLevel: 'Spicy 🔥',
    viralScore: 99,
    trendingViews: '25.3M Views',
    bgGradient: 'from-red-950 via-orange-950 to-black',
    heroEmoji: '🥘',
    shortHook: 'Why street vendors make better Pav Bhaji than your kitchen: The Secret Flat Tawa Masala trick! 🥘🤤',
    description: 'Mashed potatoes, cauliflower, and green peas simmered with vibrant Byadgi red masala on a large iron tava, served with butter-toasted ladi pav.',
    ingredients: [
      { item: 'Boiled Veggies (Potato, Cauliflower, Peas)', amount: '3 Cups' },
      { item: 'Finely Chopped Red Onions & Capsicum', amount: '1 Cup each' },
      { item: 'Special Pav Bhaji Masala', amount: '2.5 tbsp' },
      { item: 'Kashmiri Chilli & Garlic Paste', amount: '2 tbsp' },
      { item: 'Salted Amul Butter', amount: '100g (The Street Classic)' },
      { item: 'Fresh Ladi Pav', amount: '6 Buns' },
      { item: 'Lemon wedges & Raw Onion rings', amount: 'For garnish' },
    ],
    steps: [
      'Melt 50g butter on a flat tawa, sauté capsicum and onions until fragrant.',
      'Add garlic-chilli paste and pav bhaji masala with a splash of hot water to bloom spices.',
      'Add boiled veggies and vigorously mash with a traditional stainless steel masher.',
      'Simmer while splashing water until rich orange-red velvety consistency is achieved.',
      'Slide buns in bubbling spiced butter on the same pan for crispy garlic toasted pav!',
    ],
    musicTrack: 'Upbeat Mumbai Street Dhol Beat',
    tags: ['#PavBhaji', '#MumbaiStreetFood', '#StreetFood', '#AmulButter', '#DesiFoodie'],
  },
  {
    id: 'rec-5',
    name: 'Hyderabadi Royal Dum Biryani (Kachchi Yakhni)',
    hindiName: 'हैदराबादी दम बिरयानी',
    region: 'Mughlai & Royal',
    category: 'Rice & Biryani',
    diet: 'Non-Veg',
    prepTime: '30 mins',
    cookTime: '35 mins',
    difficulty: 'Chef Master (45m+)',
    spiceLevel: 'Spicy 🔥',
    viralScore: 99,
    trendingViews: '31.5M Views',
    bgGradient: 'from-amber-950 via-yellow-900 to-black',
    heroEmoji: '🍚',
    shortHook: 'The 45-minute dough sealed DUM is the only reason real Hyderabadi Biryani tastes heavenly! 👑',
    description: 'Raw marinated meat infused with mint, fried onions (birista), and saffron milk, layered with 70% parboiled long-grain basmati rice and sealed with atta dough.',
    ingredients: [
      { item: 'Aged Extra-Long Basmati Rice', amount: '500g (Soaked 1 hr)' },
      { item: 'Chicken or Mutton Pieces', amount: '750g' },
      { item: 'Fried Golden Onions (Birista)', amount: '1.5 Cups' },
      { item: 'Fresh Mint & Coriander leaves', amount: '1 Cup chopped' },
      { item: 'Pure Saffron dissolved in warm milk', amount: '1/4 Cup' },
      { item: 'Shahi Biryani Potli Spices (Star Anise, Mace, Cardamom)', amount: '2 tbsp' },
      { item: 'Wheat Flour Dough', amount: 'For pot sealing' },
    ],
    steps: [
      'Marinate meat with fried onions, ginger-garlic paste, yogurt, green chillies, and shahi spices for 2 hours.',
      'Parboil soaked basmati rice in whole-spice infused salted water till 70% cooked (grain breaks into 3 parts).',
      'Layer raw marinated meat at base of heavy handi, top with rice layer, birista, mint, and saffron ghee milk.',
      'Roll wheat dough around handi rim, press lid tightly to create an airtight pressure chamber.',
      'Cook on high flame for 10 mins, then transfer to a heavy tawa on low heat for 30 mins.',
    ],
    musicTrack: 'Royal Nizami Sitar & Tabla Groove',
    tags: ['#HyderabadiBiryani', '#DumBiryani', '#BiryaniLovers', '#RoyalFood', '#DesiFeast'],
  },
  {
    id: 'rec-6',
    name: 'Royal Shahi Gulab Jamun with Rabdi Core',
    hindiName: 'शाही गुलाब जामुन विथ रबड़ी',
    region: 'Sweets & Desserts',
    category: 'Mithai & Desserts',
    diet: 'Vegetarian',
    prepTime: '20 mins',
    cookTime: '20 mins',
    difficulty: 'Medium (30m)',
    spiceLevel: 'Mild',
    viralScore: 96,
    trendingViews: '19.1M Views',
    bgGradient: 'from-rose-950 via-amber-950 to-black',
    heroEmoji: '🍯',
    shortHook: 'Stuffed Rabdi inside Gulab Jamun?! This dessert hack went viral for a reason! 🤤🍯',
    description: 'Golden fried khoya dumplings stuffed with chilled pistachio rabdi, soaked in warm rose-cardamom saffron syrup.',
    ingredients: [
      { item: 'Fresh Soft Mawa / Khoya', amount: '250g (Grated)' },
      { item: 'Chenna / Fresh Paneer', amount: '50g' },
      { item: 'Fine All-Purpose Flour (Maida)', amount: '3 tbsp' },
      { item: 'Sugar Syrup with Rose Water & Cardamom', amount: '2 Cups' },
      { item: 'Thick Chilled Pistachio Rabdi', amount: '1/2 Cup (For stuffing)' },
      { item: 'Desi Ghee for Slow Frying', amount: '500g' },
    ],
    steps: [
      'Knead khoya and chenna on a marble slab with the heel of your palm for 10 minutes until smooth as silk.',
      'Create small discs, place a chilled rabdi-pistachio dollop in the center, and roll into crack-free balls.',
      'Heat ghee to gentle warmth (never hot!) and slide jamuns in; let them self-float.',
      'Fry on lowest flame, rotating gently with a ladle until rich mahagony golden brown.',
      'Transfer immediately into warm saffron cardamom sugar syrup and let soak for 2 hours.',
    ],
    musicTrack: 'Sweet Acoustic Sitar Lo-Fi',
    tags: ['#GulabJamun', '#IndianSweets', '#Mithai', '#Rabdi', '#DessertPorn'],
  },
  {
    id: 'rec-7',
    name: 'Crispy Restaurant Style Chilli Paneer Gravy',
    hindiName: 'चिली पनीर (इंडो-चाइनीज)',
    region: 'Indo-Chinese',
    category: 'Fusion Wok',
    diet: 'Vegetarian',
    prepTime: '15 mins',
    cookTime: '15 mins',
    difficulty: 'Easy (15m)',
    spiceLevel: 'Spicy 🔥',
    viralScore: 95,
    trendingViews: '12.9M Views',
    bgGradient: 'from-red-950 via-purple-950 to-black',
    heroEmoji: '🌶️',
    shortHook: 'How to get super crunchy cornstarch coating on Paneer that never gets soggy in gravy! 🥡🔥',
    description: 'Cornstarch batter-crisped paneer cubes tossed in a smoking hot wok with spring onions, garlic, dark soy, and fiery red chilli sauce.',
    ingredients: [
      { item: 'Paneer Cubes', amount: '250g' },
      { item: 'Cornstarch & Rice Flour', amount: '3 tbsp + 1 tbsp' },
      { item: 'Finely Chopped Garlic & Ginger', amount: '2 tbsp each' },
      { item: 'Slit Green Chillies & Diced Capsicum', amount: '4 Chillies + 1 Bell pepper' },
      { item: 'Dark Soy Sauce & Red Chilli Paste', amount: '2 tbsp each' },
      { item: 'Vinegar & Sugar Pinch', amount: '1 tsp each' },
    ],
    steps: [
      'Dust paneer cubes with cornstarch, rice flour, and black pepper; shallow fry until ultra-crisp.',
      'Heat sesame oil in a smoking hot iron wok on maximum flame.',
      'Toss ginger, garlic, and slit green chillies for 30 seconds for intense wok-hei aroma.',
      'Add soy sauce, chilli paste, and cornstarch slurry to create glossy bubbling gravy.',
      'Toss in crispy fried paneer and spring greens for 15 seconds so coating stays crunchy!',
    ],
    musicTrack: 'Trap Asian Beat & Cyber 808',
    tags: ['#ChilliPaneer', '#IndoChinese', '#DesiChinese', '#StreetFoodHacks', '#WokCooking'],
  },
  {
    id: 'rec-8',
    name: 'High-Protein Moong Dal Chilla & Paneer Bhurji',
    hindiName: 'मूंग दाल चीला (हाई प्रोटीन)',
    region: 'Healthy & Sattvic',
    category: 'Fitness & Healthy',
    diet: 'Vegetarian',
    prepTime: '10 mins',
    cookTime: '10 mins',
    difficulty: 'Easy (15m)',
    spiceLevel: 'Medium',
    viralScore: 94,
    trendingViews: '9.8M Views',
    bgGradient: 'from-emerald-950 via-teal-950 to-black',
    heroEmoji: '🥗',
    shortHook: '35g Protein Indian Breakfast in under 10 minutes! Goodbye boring protein shakes! 🥗💪',
    description: 'Yellow split moong dal batter pan-seared with minimal oil, filled with spiced grated paneer, fresh ginger, coriander, and mint chutney.',
    ingredients: [
      { item: 'Yellow Moong Dal (Soaked 2 hrs & Pureed)', amount: '1 Cup' },
      { item: 'Fresh Crumbled Paneer / Tofu', amount: '100g' },
      { item: 'Ginger & Green Chilli Paste', amount: '1 tbsp' },
      { item: 'Roasted Cumin (Jeera) Powder', amount: '1 tsp' },
      { item: 'Finely Chopped Onion & Tomato', amount: '1/2 Cup' },
      { item: 'Cold Pressed Olive Oil or Ghee', amount: '1 tsp' },
    ],
    steps: [
      'Blend soaked moong dal with ginger, green chilli, and salt into a smooth pourable batter.',
      'Pour on hot flat pan, spreading thin like a crepe with minimal oil spray.',
      'Sauté crumbled paneer with cumin, coriander, and chopped onions in a bowl for the filling.',
      'Flip chilla until both sides have golden brown crisp spots.',
      'Stuff with the protein-packed paneer bhurji and serve with spicy raw mint chutney!',
    ],
    musicTrack: 'Relaxed Acoustic Morning Lo-Fi',
    tags: ['#HighProtein', '#MoongDalChilla', '#HealthyIndian', '#WeightLossDiet', '#FitFood'],
  },
];

export const FacelessRecipeStudio: React.FC<FacelessRecipeStudioProps> = ({
  onBack,
  onNavigateToRemotion,
  onNavigateToCreatorTrio,
  onNavigateToCommandLine,
  onNavigateToAestheticFonts,
  onNavigateToYouTube,
}) => {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<RecipeTab>('trending_cuisine');

  // Filter state for Trending Indian Cuisines
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedDiet, setSelectedDiet] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isScrapingOnline, setIsScrapingOnline] = useState<boolean>(false);
  const [onlineScrapeStatus, setOnlineScrapeStatus] = useState<string | null>(null);

  // Active selected recipe for video generator
  const [activeRecipe, setActiveRecipe] = useState<TrendingRecipeItem>(TRENDING_INDIAN_RECIPES[0]);

  // Custom Raw Recipe Paste State
  const [pastedRecipeText, setPastedRecipeText] = useState<string>('');
  const [isDeconstructing, setIsDeconstructing] = useState<boolean>(false);

  // AI Voice & Video Director Customization
  const [viralHookStyle, setViralHookStyle] = useState<'controversial' | 'chef_secret' | 'asmr_sensory' | 'desi_dadi' | 'speed_challenge'>('chef_secret');
  const [voicePersona, setVoicePersona] = useState<'energetic_foodie' | 'asmr_whisper' | 'desi_aunty' | 'masterchef_pro' | 'genz_fast'>('energetic_foodie');
  const [captionTheme, setCaptionTheme] = useState<'hormozi_glowing' | 'street_food_neon' | 'royal_gold_serif' | 'clean_minimal'>('hormozi_glowing');
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [bgmTrack, setBgmTrack] = useState<string>('Desi Lo-Fi Sitar Chillhop');
  const [voiceSpeed, setVoiceSpeed] = useState<number>(1.1);

  // Storyboard Scenes
  const [scenes, setScenes] = useState<VideoScene[]>([
    {
      id: 'sc-1',
      sceneNumber: 1,
      durationSec: 4.5,
      title: '🚨 Viral 3s Hook & Finished Dish Hero Shot',
      shotType: 'Macro Close-Up',
      visualDescription: 'Extreme slow-motion pull of smoking hot butter chicken with melting Amul butter pool on top, steam billowing in dark dramatic lighting.',
      spokenAudio: 'Stop ordering restaurant Butter Chicken! Here is the 100-year-old Old Delhi smoky charcoal trick that makes it 10 times better at home!',
      onScreenText: '🔥 100-YR OLD DELHI SECRET',
      ingredientHighlight: 'Pure Desi Ghee + Butter',
      spiceBadge: 'VIRAL HACK #1',
      bgGradient: 'from-amber-950 via-rose-950 to-black',
      icon: '🍗',
    },
    {
      id: 'sc-2',
      sceneNumber: 2,
      durationSec: 5.0,
      title: '🥘 High-Heat Tandoori Sear & Char',
      shotType: 'Overhead Flat-Lay',
      visualDescription: 'Marinated chicken chunks hitting hot sizzling ghee pan with intense sear sounds and caramelized golden brown edges.',
      spokenAudio: 'First, marinate chicken with hung curd, kashmiri chilli, and tandoori spices. Sear on high heat for that smoky restaurant char!',
      onScreenText: '⚡ SEAR ON HIGH FLAME',
      ingredientHighlight: 'Hung Curd & Kashmiri Chilli',
      spiceBadge: 'STAGE 1: SEAR',
      bgGradient: 'from-rose-950 via-red-950 to-black',
      icon: '🔥',
    },
    {
      id: 'sc-3',
      sceneNumber: 3,
      durationSec: 5.5,
      title: '🍅 Velvety Cashew-Makhani Gravy Bloom',
      shotType: '45° Action Pour',
      visualDescription: 'Silky smooth tomato puree poured into bubbling butter with whole green cardamoms, followed by rich soaked cashew nut paste.',
      spokenAudio: 'Cook down pureed tomatoes in butter until glossy oil floats, then pour soaked cashew cream for that unbelievable velvety texture.',
      onScreenText: '🥛 SOAKED CASHEW CREAM',
      ingredientHighlight: 'Roma Tomatoes + Cashews',
      spiceBadge: 'STAGE 2: GRAVY',
      bgGradient: 'from-orange-950 via-amber-950 to-black',
      icon: '🍅',
    },
    {
      id: 'sc-4',
      sceneNumber: 4,
      durationSec: 5.0,
      title: '🌿 Kasuri Methi Rub & Butter Simmer',
      shotType: 'Slow-Mo Garnish',
      visualDescription: 'Crushing roasted dried fenugreek leaves (kasuri methi) between palms directly over the bubbling amber gravy, dropping fresh cream swirl.',
      spokenAudio: 'Drop in your charred chicken, crush roasted kasuri methi between your hands, and swirl heavy cream.',
      onScreenText: '✨ ROASTED KASURI METHI',
      ingredientHighlight: 'Crushed Kasuri Methi',
      spiceBadge: 'STAGE 3: AROMA',
      bgGradient: 'from-yellow-950 via-amber-950 to-black',
      icon: '🌿',
    },
    {
      id: 'sc-5',
      sceneNumber: 5,
      durationSec: 5.5,
      title: '💨 Dhungar Live Charcoal Smoke Infusion',
      shotType: 'Macro Close-Up',
      visualDescription: 'Glowing red charcoal placed in steel cup on curry, dropping hot ghee, instantly billowing white aromatic smoke, lid slammed shut.',
      spokenAudio: 'Now the master trick: drop glowing charcoal in the center, pour hot ghee, and trap that authentic tandoor smoke for 2 minutes!',
      onScreenText: '💨 LIVE CHARCOAL DHUNGAR',
      ingredientHighlight: 'Red Hot Charcoal + Ghee',
      spiceBadge: 'STAGE 4: SMOKE',
      bgGradient: 'from-slate-900 via-gray-950 to-black',
      icon: '💨',
    },
    {
      id: 'sc-6',
      sceneNumber: 6,
      durationSec: 4.5,
      title: '🫓 Garlic Naan Dip & Final CTA',
      shotType: 'Final Plating & Pull',
      visualDescription: 'Fluffy butter garlic naan tearing apart and dipping deeply into the thick rich gravy, lifting dripping bite with coriander garnish.',
      spokenAudio: 'Serve piping hot with crispy butter garlic naan. Save this recipe for your weekend feast, and subscribe for more viral Indian recipes!',
      onScreenText: '🤤 SAVE & SHARE NOW! 🔖',
      ingredientHighlight: 'Butter Garlic Naan',
      spiceBadge: 'READY TO SERVE',
      bgGradient: 'from-amber-950 via-red-950 to-black',
      icon: '🫓',
    },
  ]);

  // Video Player Simulation State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [isVoiceoverMuted, setIsVoiceoverMuted] = useState<boolean>(false);
  const [isBgmPlaying, setIsBgmPlaying] = useState<boolean>(true);
  const [isRecordingVideo, setIsRecordingVideo] = useState<boolean>(false);
  const [recordProgress, setRecordProgress] = useState<number>(0);

  // Copy feedback state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const totalVideoDuration = scenes.reduce((acc, sc) => acc + sc.durationSec, 0);

  // Audio Speech Synthesis for Voiceover Simulation
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Find active scene based on currentTime
  useEffect(() => {
    let accumulated = 0;
    for (let i = 0; i < scenes.length; i++) {
      if (currentTime >= accumulated && currentTime < accumulated + scenes[i].durationSec) {
        if (currentSceneIndex !== i) {
          setCurrentSceneIndex(i);
          // Play Voiceover if unmuted
          if (!isVoiceoverMuted && window.speechSynthesis && isPlaying) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(scenes[i].spokenAudio);
            utterance.rate = voiceSpeed;
            if (voicePersona === 'asmr_whisper') {
              utterance.pitch = 0.8;
              utterance.volume = 0.6;
            } else if (voicePersona === 'desi_aunty') {
              utterance.pitch = 1.2;
              utterance.rate = 1.0;
            } else if (voicePersona === 'genz_fast') {
              utterance.rate = 1.25;
            }
            speechRef.current = utterance;
            window.speechSynthesis.speak(utterance);
          }
        }
        break;
      }
      accumulated += scenes[i].durationSec;
    }
  }, [currentTime, scenes, isPlaying, isVoiceoverMuted, voicePersona, voiceSpeed]);

  // Video Timer Loop
  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= totalVideoDuration) {
            setIsPlaying(false);
            if (window.speechSynthesis) window.speechSynthesis.cancel();
            return 0;
          }
          return Number((prev + 0.1).toFixed(2));
        });
      }, 100);
    } else {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    }
    return () => {
      clearInterval(timer);
    };
  }, [isPlaying, totalVideoDuration]);

  // Handle Play/Pause
  const togglePlay = () => {
    if (!isPlaying) {
      if (currentTime >= totalVideoDuration) {
        setCurrentTime(0);
      }
      setIsPlaying(true);
      // Trigger voiceover for initial scene
      if (!isVoiceoverMuted && window.speechSynthesis && scenes[currentSceneIndex]) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(scenes[currentSceneIndex].spokenAudio);
        utterance.rate = voiceSpeed;
        window.speechSynthesis.speak(utterance);
      }
    } else {
      setIsPlaying(false);
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    }
  };

  // Online Real-Time Scraper Simulator
  const handleFetchOnlineTrends = () => {
    setIsScrapingOnline(true);
    setOnlineScrapeStatus('Connecting to TrueArtAvatar VidChannel Shorts & Culinary Trends API...');
    setTimeout(() => {
      setOnlineScrapeStatus('Scraping top 50 viral Indian street food and homestyle culinary videos...');
      setTimeout(() => {
        setOnlineScrapeStatus('Analyzed 1.2M engagement signals. Extracted 8 viral recipe hooks & spice ratios!');
        setTimeout(() => {
          setIsScrapingOnline(false);
          setOnlineScrapeStatus(null);
        }, 1200);
      }, 1000);
    }, 900);
  };

  // Convert Selected Recipe to 6-Scene Video Storyboard
  const applyRecipeToStoryboard = (recipe: TrendingRecipeItem) => {
    setActiveRecipe(recipe);

    const hookText =
      viralHookStyle === 'controversial'
        ? `You've been making ${recipe.name.split('(')[0]} WRONG your entire life! Here is the real way... 🤯`
        : viralHookStyle === 'desi_dadi'
        ? `My Dadi's 70-year-old secret for perfect ${recipe.name.split('(')[0]}! Never skip step 3... 👵✨`
        : viralHookStyle === 'asmr_sensory'
        ? `Listen to that sizzling sound... the ultimate homemade ${recipe.name.split('(')[0]}! 🤤🔥`
        : viralHookStyle === 'speed_challenge'
        ? `Can you make restaurant-style ${recipe.name.split('(')[0]} in just 15 minutes? Watch this! ⏱️`
        : recipe.shortHook;

    const newScenes: VideoScene[] = [
      {
        id: 'sc-1',
        sceneNumber: 1,
        durationSec: 4.5,
        title: `🚨 Viral 3s Hook: ${recipe.name}`,
        shotType: 'Macro Close-Up',
        visualDescription: `Mouthwatering close-up of ${recipe.name} with fresh herbs, steam rising, and glistening sauce in 4K HDR.`,
        spokenAudio: hookText,
        onScreenText: `🔥 ${recipe.name.toUpperCase()}`,
        ingredientHighlight: recipe.ingredients[0]?.item || 'Fresh Ingredients',
        spiceBadge: `VIRAL ${recipe.spiceLevel.toUpperCase()}`,
        bgGradient: recipe.bgGradient,
        icon: recipe.heroEmoji,
      },
      {
        id: 'sc-2',
        sceneNumber: 2,
        durationSec: 5.0,
        title: '🧅 Stage 1: Sizzling Tadka & Base Tempering',
        shotType: 'Overhead Flat-Lay',
        visualDescription: 'Desi ghee melting in heavy pot, whole mustard and cumin seeds crackling with curry leaves and aromatics.',
        spokenAudio: `Step one: ${recipe.steps[0] || 'Start by tempering whole spices in pure desi ghee until fragrant.'}`,
        onScreenText: '✨ STEP 1: AROMATIC TEMPERING',
        ingredientHighlight: recipe.ingredients[1]?.item || 'Ghee & Spices',
        spiceBadge: 'TADKA STAGE',
        bgGradient: 'from-amber-950 via-rose-950 to-black',
        icon: '🧅',
      },
      {
        id: 'sc-3',
        sceneNumber: 3,
        durationSec: 5.5,
        title: '🥘 Stage 2: Secret Masala Reduction',
        shotType: '45° Action Pour',
        visualDescription: 'Rich spicy puree bubbling intensely, oil separating at the edges as ground turmeric, coriander, and kashmiri chilli bloom.',
        spokenAudio: `Next: ${recipe.steps[1] || recipe.steps[2] || 'Cook the gravy on medium flame until the oil separates completely.'}`,
        onScreenText: '🔥 STEP 2: MASALA BLOOM',
        ingredientHighlight: recipe.ingredients[2]?.item || 'Kashmiri Masala',
        spiceBadge: 'BHUNAO STAGE',
        bgGradient: 'from-red-950 via-orange-950 to-black',
        icon: '🥘',
      },
      {
        id: 'sc-4',
        sceneNumber: 4,
        durationSec: 5.0,
        title: '🧀 Stage 3: Main Protein/Veggies & Simmer',
        shotType: 'Macro Close-Up',
        visualDescription: 'Fresh protein cubes or seasoned vegetables sliding smoothly into the luscious bubbling gravy, coating every corner.',
        spokenAudio: `Step three: ${recipe.steps[3] || recipe.steps[2] || 'Gently add in your main ingredients and let them absorb the rich sauce.'}`,
        onScreenText: '🧀 STEP 3: SLOW SIMMER',
        ingredientHighlight: recipe.ingredients[3]?.item || 'Main Protein / Veggies',
        spiceBadge: 'SIMMER STAGE',
        bgGradient: 'from-yellow-950 via-amber-950 to-black',
        icon: '🧀',
      },
      {
        id: 'sc-5',
        sceneNumber: 5,
        durationSec: 5.0,
        title: '🌿 Stage 4: Chef Secret Garnish & Finish',
        shotType: 'Slow-Mo Garnish',
        visualDescription: 'Slow-motion drizzle of fresh heavy cream, crushed fragrant kasuri methi, and finely chopped coriander showering down.',
        spokenAudio: `For that signature flavor: ${recipe.steps[4] || recipe.steps[recipe.steps.length - 2] || 'Finish with roasted kasuri methi and fresh cream.'}`,
        onScreenText: '🌿 SECRET CHEF FINISH',
        ingredientHighlight: recipe.ingredients[4]?.item || 'Kasuri Methi & Cream',
        spiceBadge: 'GARNISH STAGE',
        bgGradient: 'from-emerald-950 via-slate-900 to-black',
        icon: '🌿',
      },
      {
        id: 'sc-6',
        sceneNumber: 6,
        durationSec: 5.0,
        title: '🤤 Stage 5: The Ultimate Bite & CTA',
        shotType: 'Final Plating & Pull',
        visualDescription: 'Warm roti or naan scooping up a deep flavorful bite, steam rising, perfect appetizing texture.',
        spokenAudio: `Look at that golden glow! ${recipe.steps[5] || recipe.steps[recipe.steps.length - 1] || 'Serve piping hot and bookmark this recipe!'} Follow for more easy Indian recipes!`,
        onScreenText: '🤤 BOOKMARK & TRY TODAY! 🚀',
        ingredientHighlight: 'Ready to Feast',
        spiceBadge: '10/10 TASTE',
        bgGradient: recipe.bgGradient,
        icon: '🤤',
      },
    ];

    setScenes(newScenes);
    setCurrentTime(0);
    setCurrentSceneIndex(0);
    setActiveTab('video_studio');
  };

  // AI Deconstruct for Pasted Custom Recipe
  const handleDeconstructPastedRecipe = () => {
    if (!pastedRecipeText.trim()) return;
    setIsDeconstructing(true);

    setTimeout(() => {
      const lines = pastedRecipeText.split('\n').filter((l) => l.trim().length > 0);
      const firstLine = lines[0] || 'Custom Delicious Indian Curry';
      const cleanTitle = firstLine.replace(/^(Recipe:|Title:|How to make)/i, '').trim();

      const extractedIngredients: { item: string; amount: string }[] = [];
      const extractedSteps: string[] = [];

      lines.forEach((line) => {
        if (line.match(/^[\d\-\*\•]\s*/)) {
          if (line.toLowerCase().includes('tbsp') || line.toLowerCase().includes('cup') || line.toLowerCase().includes('gram') || line.toLowerCase().includes('g ') || line.toLowerCase().includes('tsp')) {
            extractedIngredients.push({ item: line.replace(/^[\d\-\*\•]\s*/, '').trim(), amount: 'As listed' });
          } else {
            extractedSteps.push(line.replace(/^[\d\-\*\•]\s*/, '').trim());
          }
        }
      });

      const customRecipe: TrendingRecipeItem = {
        id: `custom-rec-${Date.now()}`,
        name: cleanTitle || 'Custom Desi Recipe',
        region: 'North Indian',
        category: 'Custom Creation',
        diet: 'Vegetarian',
        prepTime: '15 mins',
        cookTime: '20 mins',
        difficulty: 'Medium (30m)',
        spiceLevel: 'Medium',
        viralScore: 97,
        trendingViews: 'AI Custom',
        bgGradient: 'from-amber-950 via-purple-950 to-black',
        heroEmoji: '🥘',
        shortHook: `You must try this viral ${cleanTitle}! The easiest method you will ever see! 🤯`,
        description: pastedRecipeText.slice(0, 160) + '...',
        ingredients:
          extractedIngredients.length > 0
            ? extractedIngredients
            : [
                { item: 'Main Base Ingredients', amount: 'As per taste' },
                { item: 'Desi Ghee / Mustard Oil', amount: '2-3 tbsp' },
                { item: 'Whole Spices & Aromatics', amount: '1 tbsp' },
                { item: 'Ground Masalas', amount: '1.5 tbsp' },
              ],
        steps:
          extractedSteps.length > 0
            ? extractedSteps
            : [
                'Prepare all fresh aromatics and heat ghee in pan.',
                'Sauté onions, ginger, and garlic until golden brown.',
                'Add tomatoes and dry spices; cook until oil floats.',
                'Toss in main vegetables/protein and simmer on low heat.',
                'Garnish with fresh coriander and serve hot!',
              ],
        musicTrack: bgmTrack,
        tags: [`#${cleanTitle.replace(/\s+/g, '')}`, '#IndianCooking', '#RecipeShorts', '#HomeCook'],
      };

      setIsDeconstructing(false);
      applyRecipeToStoryboard(customRecipe);
    }, 1200);
  };

  // Simulate Video Export & Recording (WebM / MP4)
  const handleRecordVideo = () => {
    setIsRecordingVideo(true);
    setRecordProgress(0);
    let prog = 0;
    const interval = setInterval(() => {
      prog += 10;
      setRecordProgress(prog);
      if (prog >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setIsRecordingVideo(false);
          // Download simulated video file
          const element = document.createElement('a');
          const file = new Blob(
            [
              JSON.stringify(
                {
                  recipeName: activeRecipe.name,
                  aspectRatio,
                  totalDuration: totalVideoDuration,
                  scenes,
                  generatedAt: new Date().toISOString(),
                  voicePersona,
                  bgmTrack,
                },
                null,
                2
              ),
            ],
            { type: 'application/json' }
          );
          element.href = URL.createObjectURL(file);
          element.download = `${activeRecipe.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-faceless-video-package.json`;
          element.click();
        }, 500);
      }
    }, 200);
  };

  // Copy helper
  const handleCopy = (content: string, key: string) => {
    navigator.clipboard.writeText(content);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Filtered recipes
  const filteredRecipes = TRENDING_INDIAN_RECIPES.filter((r) => {
    const matchesRegion = selectedRegion === 'All' || r.region === selectedRegion;
    const matchesDiet = selectedDiet === 'All' || r.diet === selectedDiet;
    const matchesSearch =
      searchQuery === '' ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.hindiName && r.hindiName.includes(searchQuery)) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesRegion && matchesDiet && matchesSearch;
  });

  // Active scene
  const activeScene = scenes[currentSceneIndex] || scenes[0];

  // TrueArtAvatar CodeVid Generator
  const generateRemotionCode = () => {
    return `// TrueArtAvatar CodeVid 9:16 Faceless Video Component for "${activeRecipe.name}"
import { Composition, Sequence, spring, interpolate, useCurrentFrame, useVideoConfig, Audio } from '@trueartavatar/codevid';
import React from 'react';

export const ${activeRecipe.name.replace(/[^a-zA-Z0-9]/g, '')}Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scenes = ${JSON.stringify(scenes, null, 2)};

  return (
    <div style={{ flex: 1, backgroundColor: '#000', width: '1080px', height: '1920px', position: 'relative', overflow: 'hidden', fontFamily: 'Inter, sans-serif' }}>
      {/* Background BGM Audio */}
      <Audio src="/audio/${activeRecipe.musicTrack.toLowerCase().replace(/\s+/g, '-')}.mp3" volume={0.25} />

      {scenes.map((scene, index) => {
        const startFrame = scenes.slice(0, index).reduce((sum, s) => sum + Math.round(s.durationSec * 30), 0);
        const durationInFrames = Math.round(scene.durationSec * 30);

        return (
          <Sequence key={scene.id} from={startFrame} durationInFrames={durationInFrames}>
            <SceneSlide scene={scene} />
          </Sequence>
        );
      })}
    </div>
  );
};

const SceneSlide: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 90], [1.0, 1.15], { extrapolateRight: 'clamp' });
  const textPop = spring({ frame, fps: 30, config: { damping: 12 } });

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '80px 50px', transform: \`scale(\${scale})\` }}>
      {/* Top Badge */}
      <div style={{ alignSelf: 'flex-start', background: 'rgba(255, 180, 0, 0.25)', border: '2px solid #fbbf24', padding: '12px 24px', borderRadius: '30px', color: '#fef08a', fontSize: '28px', fontWeight: 'bold' }}>
        {scene.spiceBadge}
      </div>

      {/* Center Kinetic Subtitles */}
      <div style={{ textAlign: 'center', transform: \`scale(\${textPop})\` }}>
        <h1 style={{ fontSize: '64px', fontWeight: '900', color: '#fff', textShadow: '0 0 30px rgba(0,0,0,0.9)', textTransform: 'uppercase' }}>
          {scene.onScreenText}
        </h1>
        {scene.ingredientHighlight && (
          <p style={{ fontSize: '36px', color: '#38bdf8', fontWeight: '700', marginTop: '16px' }}>
            ★ {scene.ingredientHighlight}
          </p>
        )}
      </div>

      {/* Bottom Voiceover Caption Bar */}
      <div style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(20px)', borderRadius: '24px', padding: '28px', border: '1px solid rgba(255,255,255,0.2)' }}>
        <p style={{ color: '#e2e8f0', fontSize: '32px', lineHeight: 1.4, fontWeight: '600', margin: 0 }}>
          "{scene.spokenAudio}"
        </p>
      </div>
    </div>
  );
};`;
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#05070d] text-gray-100 overflow-hidden font-sans selection:bg-amber-500 selection:text-black">
      {/* ============================================================ */}
      {/* TOP HEADER */}
      {/* ============================================================ */}
      <header className="border-b border-gray-800/80 bg-[#080b14] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xl z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition"
              title="Back to Studio Hub"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 via-orange-600 to-rose-600 text-white shadow-lg shadow-orange-500/25">
              <span className="font-mono text-base font-black">🥘AI</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-amber-400">
                  FACELESS RECIPE VIDEO GENERATOR
                </span>
                <span className="px-2 py-0.2 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-300 text-[10px] font-bold">
                  INDIAN CUISINE & VIRAL FOOD SHORTS
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Automated 9:16 Faceless Video Storyboards, AI Voiceovers & Live Online Recipe Scraper</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Action Links */}
        <div className="flex items-center gap-2.5">
          {onNavigateToYouTube && (
            <button
              onClick={onNavigateToYouTube}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-red-500/60 text-xs font-semibold text-gray-300 hover:text-red-300 transition flex items-center gap-1.5"
            >
              <span>🔴</span> TrueArtAvatar VidChannel
            </button>
          )}
          {onNavigateToCommandLine && (
            <button
              onClick={onNavigateToCommandLine}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-cyan-500/60 text-xs font-semibold text-gray-300 hover:text-cyan-300 transition flex items-center gap-1.5"
            >
              <span>💻</span> CLI Shell
            </button>
          )}
          {onNavigateToCreatorTrio && (
            <button
              onClick={onNavigateToCreatorTrio}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-amber-500/60 text-xs font-semibold text-gray-300 hover:text-amber-300 transition flex items-center gap-1.5"
            >
              <span>⚡</span> TrueArtAvatar TrioKit
            </button>
          )}
          {onNavigateToRemotion && (
            <button
              onClick={onNavigateToRemotion}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-indigo-500/60 text-xs font-semibold text-gray-300 hover:text-indigo-300 transition flex items-center gap-1.5"
            >
              <span>🎬</span> TrueArtAvatar CodeVid
            </button>
          )}
        </div>
      </header>

      {/* ============================================================ */}
      {/* NAVIGATION TABS */}
      {/* ============================================================ */}
      <nav className="bg-[#080a13] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'trending_cuisine', label: '🥘 Trending Indian Cuisines (Live Online Scraper)', badge: '8 Top Dishes' },
            { id: 'recipe_deconstruct', label: '📋 Paste Any Recipe ➔ AI Video Deconstructor', badge: '1-Click Auto' },
            { id: 'video_studio', label: '🎬 9:16 Faceless Video Player & Voice Director', badge: 'Live Simulator' },
            { id: 'storyboard_editor', label: '📑 Multi-Scene Storyboard & Shot Timings', badge: `${scenes.length} Scenes` },
            { id: 'export_center', label: '🚀 Export Suite (CodeVid TSX • MP4 • Social Kit)', badge: 'Ready' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 text-white shadow-md shadow-orange-500/25'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[9px] font-extrabold uppercase">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-gray-400 hidden lg:block">
          Active: <span className="text-amber-400 font-bold">{activeRecipe.name}</span> ({totalVideoDuration}s Reel)
        </div>
      </nav>

      {/* ============================================================ */}
      {/* MAIN WORKSPACE BODY */}
      {/* ============================================================ */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: TRENDING INDIAN CUISINE EXPLORER & ONLINE SCRAPER */}
        {/* ============================================================ */}
        {activeTab === 'trending_cuisine' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Live Scraper Banner & Hero */}
            <div className="rounded-3xl bg-gradient-to-r from-amber-950 via-orange-950 to-black border border-amber-500/30 p-6 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-mono text-xs font-bold border border-amber-500/30">
                    <span>🔥 REAL-TIME INDIAN FOOD TRENDS SCRAPER (2026)</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black text-white">
                    Trending Indian Cuisine & Viral Street Food Catalog
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                    Instantly browse viral recipes from North Indian gravies to crispy South Indian dosas and Mumbai chaat. Select any dish to instantly auto-generate a 30-second 9:16 faceless short with AI voiceover and timed shot list.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                  <button
                    onClick={handleFetchOnlineTrends}
                    disabled={isScrapingOnline}
                    className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 text-white font-bold text-xs shadow-lg shadow-orange-500/30 hover:scale-105 transition flex items-center justify-center gap-2"
                  >
                    {isScrapingOnline ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        <span>Scraping Viral Trends...</span>
                      </>
                    ) : (
                      <>
                        <span>⚡</span>
                        <span>Scrape Online Food Trends</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('recipe_deconstruct')}
                    className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-gray-900 border border-gray-700 text-gray-200 hover:text-white font-bold text-xs transition"
                  >
                    📋 Paste Custom Recipe
                  </button>
                </div>
              </div>

              {onlineScrapeStatus && (
                <div className="mt-4 p-3 rounded-xl bg-black/60 border border-amber-500/40 text-xs font-mono text-amber-300 flex items-center gap-2">
                  <span className="animate-pulse">🟢</span>
                  <span>{onlineScrapeStatus}</span>
                </div>
              )}
            </div>

            {/* Filter Bar & Search */}
            <div className="p-4 rounded-2xl bg-[#0b0e1a] border border-gray-800 flex flex-wrap items-center justify-between gap-4">
              {/* Region Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full">
                <span className="text-[11px] font-mono text-gray-400 font-bold uppercase mr-1">Region:</span>
                {[
                  'All',
                  'North Indian',
                  'South Indian',
                  'Street Food & Chaat',
                  'Mughlai & Royal',
                  'Sweets & Desserts',
                  'Indo-Chinese',
                  'Healthy & Sattvic',
                ].map((region) => (
                  <button
                    key={region}
                    onClick={() => setSelectedRegion(region)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      selectedRegion === region
                        ? 'bg-amber-500 text-black shadow-md'
                        : 'bg-gray-950 text-gray-400 hover:text-white border border-gray-800'
                    }`}
                  >
                    {region}
                  </button>
                ))}
              </div>

              {/* Diet & Search Bar */}
              <div className="flex items-center gap-3 w-full lg:w-auto">
                <div className="flex items-center gap-1 bg-gray-950 p-1 rounded-xl border border-gray-800">
                  {['All', 'Vegetarian', 'Non-Veg'].map((diet) => (
                    <button
                      key={diet}
                      onClick={() => setSelectedDiet(diet)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                        selectedDiet === diet ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {diet === 'Vegetarian' ? '🌱 Veg' : diet === 'Non-Veg' ? '🍗 Non-Veg' : 'All Diet'}
                    </button>
                  ))}
                </div>

                <div className="relative flex-1 sm:w-64">
                  <input
                    type="text"
                    placeholder="Search Paneer, Biryani, Dosa..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2 text-xs text-gray-400 hover:text-white"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Recipes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredRecipes.map((recipe) => (
                <div
                  key={recipe.id}
                  className={`rounded-2xl border transition-all flex flex-col justify-between p-5 group shadow-xl relative overflow-hidden ${
                    activeRecipe.id === recipe.id
                      ? 'bg-[#141210] border-amber-500 shadow-amber-500/10 ring-1 ring-amber-500/40'
                      : 'bg-[#0b0e1a] border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Top Badges */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-2xl">{recipe.heroEmoji}</span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-black ${
                            recipe.diet === 'Vegetarian'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {recipe.diet === 'Vegetarian' ? '🌱 VEG' : '🍗 NON-VEG'}
                        </span>
                      </div>

                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold">
                        🔥 {recipe.trendingViews}
                      </span>
                    </div>

                    {/* Title */}
                    <div>
                      <h3 className="text-base font-black text-white group-hover:text-amber-300 transition">
                        {recipe.name}
                      </h3>
                      {recipe.hindiName && (
                        <p className="text-xs text-gray-400 font-sans font-medium">{recipe.hindiName}</p>
                      )}
                    </div>

                    {/* Hook Callout */}
                    <div className="p-2.5 rounded-xl bg-black/50 border border-white/5 text-[11px] text-amber-200/90 italic line-clamp-2 leading-relaxed">
                      "{recipe.shortHook}"
                    </div>

                    {/* Stats Pill */}
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-gray-400 pt-1">
                      <div className="flex items-center gap-1">
                        <span>⏱️ Prep:</span>
                        <span className="text-gray-200 font-bold">{recipe.cookTime}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span>🌶️ Spice:</span>
                        <span className="text-orange-300 font-bold">{recipe.spiceLevel}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 mt-4 border-t border-gray-800/80 space-y-2">
                    <button
                      onClick={() => applyRecipeToStoryboard(recipe)}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-black font-extrabold text-xs shadow-md hover:scale-[1.02] transition flex items-center justify-center gap-1.5"
                    >
                      <span>🎬 Auto-Generate 9:16 Video</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: RECIPE DECONSTRUCTOR (PASTE ANY CUSTOM RECIPE) */}
        {/* ============================================================ */}
        {activeTab === 'recipe_deconstruct' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 sm:p-8 space-y-6 shadow-xl">
              <div>
                <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                  📋 Universal Recipe Deconstructor
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                  Paste Any Indian Recipe or Food Blog Post
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 mt-1">
                  Paste an ingredient list, cooking steps, or even an unformatted WhatsApp voice note transcript. Our AI extracts prep timings, spice ratios, creates a viral hook, and formats a 6-scene 9:16 video storyboard.
                </p>
              </div>

              {/* Paste Text Area */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Recipe Raw Text or Paste
                  </label>
                  <button
                    onClick={() => {
                      setPastedRecipeText(`Restaurant Style Paneer Tikka Masala
Ingredients:
- 300g Fresh Malai Paneer cubes
- 1 Cup Thick Hung Curd
- 2 tbsp Kashmiri Red Chilli Powder
- 1 tbsp Roasted Kasuri Methi
- 2 tbsp Mustard Oil (Sarson ka tel)
- 1 tbsp Ginger Garlic Paste
- 2 Pureed Red Tomatoes
- 1/4 Cup Cashew Cream
- 2 tbsp Salted Butter
- Diced Capsicum and Onion petals

Method:
1. Mix hung curd, mustard oil, ginger garlic paste, and kashmiri chilli to make the bright red tandoori marinade.
2. Coat paneer and veggies, pan-sear on smoking high heat until blistered and charred.
3. In a separate pan, cook pureed tomatoes in butter with whole spices until thick.
4. Stir in cashew cream, add charred paneer cubes and crushed kasuri methi.
5. Infuse with live charcoal smoke for 2 minutes and serve with butter garlic naan!`);
                    }}
                    className="text-xs font-mono text-amber-400 hover:text-amber-300"
                  >
                    + Load Example Recipe
                  </button>
                </div>

                <textarea
                  rows={8}
                  value={pastedRecipeText}
                  onChange={(e) => setPastedRecipeText(e.target.value)}
                  placeholder="Paste recipe here (e.g. Grandma's Biryani, Kadai Chicken, Dal Makhani, Samosa Chaat)..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-2xl p-4 text-xs sm:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500 font-mono leading-relaxed"
                />
              </div>

              {/* Hook & Voiceover Director Configuration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Viral 3-Second Hook Style
                  </label>
                  <select
                    value={viralHookStyle}
                    onChange={(e) => setViralHookStyle(e.target.value as any)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="chef_secret">👨‍🍳 Secret Chef Hack ("The 1 trick restaurants hide...")</option>
                    <option value="controversial">🚨 Controversial ("You've been cooking this WRONG...")</option>
                    <option value="desi_dadi">👵 Desi Dadi Secret ("My Grandma's 70-year-old recipe...")</option>
                    <option value="asmr_sensory">🤤 ASMR Sensory Sizzle ("Listen to that ghee crackle...")</option>
                    <option value="speed_challenge">⏱️ 15-Minute Speed Cook ("Stop scrolling! Quick dinner...")</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                    AI Narrator Persona
                  </label>
                  <select
                    value={voicePersona}
                    onChange={(e) => setVoicePersona(e.target.value as any)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="energetic_foodie">🎙️ Energetic Viral Foodie (High Engagement)</option>
                    <option value="asmr_whisper">🧘 ASMR Whispering Chef (Calm & Sizzling)</option>
                    <option value="desi_aunty">👵 Desi Aunty / Dadi (Warm & Authentic)</option>
                    <option value="masterchef_pro">👨‍🍳 MasterChef Culinary Instructor (Technical)</option>
                    <option value="genz_fast">⚡ Gen-Z Fast 30s Paced (Vertical Shorts)</option>
                  </select>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleDeconstructPastedRecipe}
                disabled={isDeconstructing || !pastedRecipeText.trim()}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 text-white font-extrabold text-sm shadow-xl shadow-orange-500/25 hover:scale-[1.01] transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isDeconstructing ? (
                  <>
                    <span className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Analyzing Ingredients, Timings & Storyboard Cues...</span>
                  </>
                ) : (
                  <>
                    <span>⚡ AI Deconstruct & Launch 9:16 Video Studio</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: VIDEO STUDIO & 9:16 INTERACTIVE PLAYER SIMULATOR */}
        {/* ============================================================ */}
        {activeTab === 'video_studio' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: 9:16 Mobile Player Simulator */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <div className="w-full max-w-[340px] bg-black rounded-[36px] border-[6px] border-gray-800 shadow-2xl p-3 relative overflow-hidden flex flex-col items-center">
                  {/* Phone Notch */}
                  <div className="w-28 h-4 bg-gray-900 rounded-full mb-2 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-black rounded-full mr-2" />
                    <div className="w-1.5 h-1.5 bg-blue-950 rounded-full" />
                  </div>

                  {/* 9:16 Video Canvas Area */}
                  <div
                    className={`w-full aspect-[9/16] rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden bg-gradient-to-b ${activeScene.bgGradient} transition-all duration-700 shadow-inner`}
                  >
                    {/* Simulated Particle / Sizzle Overlay */}
                    <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

                    {/* Top Overlay: Spice Badge & Progress Bar */}
                    <div className="relative z-10 space-y-2">
                      {/* Timeline Mini Bar */}
                      <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden flex gap-1">
                        {scenes.map((sc, i) => {
                          const isPast = currentSceneIndex > i;
                          const isCurr = currentSceneIndex === i;
                          return (
                            <div
                              key={sc.id}
                              style={{ flex: sc.durationSec }}
                              className={`h-full rounded-full transition-all ${
                                isPast ? 'bg-amber-400' : isCurr ? 'bg-white animate-pulse' : 'bg-white/30'
                              }`}
                            />
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-amber-500/40 text-amber-300 text-[9px] font-mono font-bold">
                          {activeScene.spiceBadge}
                        </span>

                        <span className="px-2 py-0.5 rounded-full bg-black/60 text-white text-[9px] font-mono">
                          {currentTime.toFixed(1)}s / {totalVideoDuration}s
                        </span>
                      </div>
                    </div>

                    {/* Center: Dynamic Kinetic Subtitles / Hormozi Captions */}
                    <div className="relative z-10 text-center space-y-3 my-auto">
                      <div className="text-4xl animate-bounce">{activeScene.icon}</div>

                      <h2
                        className={`text-xl font-black uppercase tracking-tight leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] ${
                          captionTheme === 'street_food_neon'
                            ? 'text-cyan-300 drop-shadow-[0_0_15px_#06b6d4]'
                            : captionTheme === 'royal_gold_serif'
                            ? 'text-amber-200 font-serif'
                            : 'text-yellow-300 bg-black/50 px-2 py-1 rounded-lg'
                        }`}
                      >
                        {activeScene.onScreenText}
                      </h2>

                      {activeScene.ingredientHighlight && (
                        <div className="inline-block px-3 py-1 rounded-full bg-amber-500 text-black text-xs font-black tracking-wide shadow-lg">
                          ★ {activeScene.ingredientHighlight}
                        </div>
                      )}
                    </div>

                    {/* Bottom: Voiceover Live Subtitle Card */}
                    <div className="relative z-10 p-3 rounded-xl bg-black/80 backdrop-blur-md border border-white/10 space-y-1">
                      <div className="flex items-center justify-between text-[8px] font-mono text-gray-400">
                        <span>🎙️ AI VOICEOVER ({voicePersona.toUpperCase()})</span>
                        <span className="text-amber-400">SCENE #{activeScene.sceneNumber}</span>
                      </div>
                      <p className="text-[11px] text-gray-200 font-medium leading-tight">
                        "{activeScene.spokenAudio}"
                      </p>
                    </div>
                  </div>

                  {/* Playback Controls Strip */}
                  <div className="w-full pt-3 flex items-center justify-between px-2 text-xs">
                    <button
                      onClick={togglePlay}
                      className="px-4 py-2 rounded-xl bg-amber-500 text-black font-black hover:bg-amber-400 transition flex items-center gap-1.5"
                    >
                      {isPlaying ? (
                        <>
                          <span>⏸</span> Pause
                        </>
                      ) : (
                        <>
                          <span>▶</span> Play Video
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsVoiceoverMuted(!isVoiceoverMuted)}
                        className={`p-2 rounded-xl border text-xs ${
                          isVoiceoverMuted
                            ? 'bg-red-950/40 border-red-500 text-red-300'
                            : 'bg-gray-900 border-gray-800 text-gray-300'
                        }`}
                        title={isVoiceoverMuted ? 'Unmute Voice' : 'Mute Voice'}
                      >
                        {isVoiceoverMuted ? '🔇' : '🔊'}
                      </button>

                      <button
                        onClick={() => {
                          setCurrentTime(0);
                          setCurrentSceneIndex(0);
                        }}
                        className="p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-300 hover:text-white"
                        title="Restart Video"
                      >
                        ↺
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Video Director Settings & Live Scene Details */}
              <div className="lg:col-span-7 space-y-5">
                {/* Active Recipe Header Card */}
                <div className="p-5 rounded-3xl bg-[#0b0e1a] border border-gray-800 space-y-3 shadow-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{activeRecipe.heroEmoji}</span>
                      <div>
                        <h2 className="text-lg font-black text-white">{activeRecipe.name}</h2>
                        <p className="text-xs text-gray-400 font-mono">
                          {activeRecipe.region} • {activeRecipe.diet} • {totalVideoDuration}s Total Video Length
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab('export_center')}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-black font-extrabold text-xs shadow hover:scale-105 transition"
                    >
                      🚀 Export Video Kit →
                    </button>
                  </div>
                </div>

                {/* Director Configuration Box */}
                <div className="p-5 rounded-3xl bg-[#0b0e1a] border border-gray-800 space-y-4 shadow-xl">
                  <h3 className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                    ⚙️ Video Styling & Narration Audio Parameters
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Caption Style */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase">Caption Font Glow</label>
                      <select
                        value={captionTheme}
                        onChange={(e) => setCaptionTheme(e.target.value as any)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="hormozi_glowing">🔥 Kinetic Yellow Glow Bold</option>
                        <option value="street_food_neon">⚡ Mumbai Neon Cyan</option>
                        <option value="royal_gold_serif">👑 Royal Mughlai Gold Serif</option>
                        <option value="clean_minimal">✨ Clean Studio Sans</option>
                      </select>
                    </div>

                    {/* Aspect Ratio */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase">Aspect Framing</label>
                      <select
                        value={aspectRatio}
                        onChange={(e) => setAspectRatio(e.target.value as any)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                      >
                        <option value="9:16">9:16 (Vertical Shorts / Reels)</option>
                        <option value="1:1">1:1 (SocialFeed Square)</option>
                        <option value="16:9">16:9 (VidChannel Widescreen)</option>
                      </select>
                    </div>

                    {/* Voice Speed */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-gray-300 uppercase">
                        <span>Voice Pace</span>
                        <span className="text-amber-400 font-mono">{voiceSpeed}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.8"
                        max="1.4"
                        step="0.05"
                        value={voiceSpeed}
                        onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Scene Timeline Scrub List */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono font-bold text-gray-400 uppercase">
                      Shot Breakdown ({scenes.length} Timed Scenes)
                    </h3>
                    <button
                      onClick={() => setActiveTab('storyboard_editor')}
                      className="text-xs font-mono text-amber-400 hover:text-amber-300"
                    >
                      ✏️ Edit Shot Text & Timings →
                    </button>
                  </div>

                  <div className="space-y-2">
                    {scenes.map((scene, idx) => {
                      const isSelected = currentSceneIndex === idx;
                      return (
                        <div
                          key={scene.id}
                          onClick={() => {
                            let sumTime = 0;
                            for (let i = 0; i < idx; i++) sumTime += scenes[i].durationSec;
                            setCurrentTime(sumTime);
                            setCurrentSceneIndex(idx);
                          }}
                          className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-amber-950/30 border-amber-500 shadow-md'
                              : 'bg-[#0b0e1a] border-gray-800/80 hover:border-gray-700'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-center text-sm">
                              {scene.icon}
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white">{scene.title}</span>
                                <span className="px-1.5 py-0.2 rounded bg-white/10 text-[9px] font-mono text-gray-300">
                                  {scene.durationSec}s
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-400 line-clamp-1 italic">
                                "{scene.spokenAudio}"
                              </p>
                            </div>
                          </div>

                          <span className="text-xs font-mono text-amber-400 font-bold whitespace-nowrap">
                            {scene.shotType}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: STORYBOARD & SHOT TIMINGS EDITOR */}
        {/* ============================================================ */}
        {activeTab === 'storyboard_editor' && (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                  📑 Multi-Scene Storyboard Editor
                </span>
                <h2 className="text-xl font-black text-white mt-0.5">
                  Fine-Tune Scene Audio, Visual Prompts & Durations
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const newScene: VideoScene = {
                      id: `sc-${Date.now()}`,
                      sceneNumber: scenes.length + 1,
                      durationSec: 4.5,
                      title: `Scene #${scenes.length + 1}: Custom Food Shot`,
                      shotType: 'Macro Close-Up',
                      visualDescription: 'Extreme slow motion pour of fresh sauce with culinary garnish in dramatic lighting.',
                      spokenAudio: 'Look at that incredible aroma and color! This is pure perfection.',
                      onScreenText: '✨ HOMEMADE PERFECTION',
                      ingredientHighlight: 'Fresh Spices',
                      spiceBadge: 'CUSTOM SHOT',
                      bgGradient: 'from-amber-950 via-rose-950 to-black',
                      icon: '🥘',
                    };
                    setScenes([...scenes, newScene]);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-gray-900 border border-gray-700 hover:border-amber-500 text-xs font-bold text-gray-200 hover:text-white transition"
                >
                  + Add Scene
                </button>
                <button
                  onClick={() => setActiveTab('video_studio')}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-black font-extrabold text-xs shadow"
                >
                  🎬 Preview Video →
                </button>
              </div>
            </div>

            {/* Scenes List Editor */}
            <div className="space-y-4">
              {scenes.map((scene, idx) => (
                <div
                  key={scene.id}
                  className="p-5 rounded-3xl bg-[#0b0e1a] border border-gray-800 space-y-4 shadow-xl relative"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 font-mono text-xs font-bold flex items-center justify-center">
                        #{scene.sceneNumber}
                      </span>
                      <input
                        type="text"
                        value={scene.title}
                        onChange={(e) => {
                          const updated = [...scenes];
                          updated[idx].title = e.target.value;
                          setScenes(updated);
                        }}
                        className="bg-transparent text-sm font-black text-white focus:outline-none border-b border-transparent focus:border-amber-500"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs font-mono text-gray-400">
                        <span>Duration:</span>
                        <input
                          type="number"
                          step="0.5"
                          min="2"
                          max="15"
                          value={scene.durationSec}
                          onChange={(e) => {
                            const updated = [...scenes];
                            updated[idx].durationSec = parseFloat(e.target.value) || 3;
                            setScenes(updated);
                          }}
                          className="w-14 bg-gray-950 border border-gray-800 rounded px-2 py-0.5 text-white font-bold text-center"
                        />
                        <span>sec</span>
                      </div>

                      {scenes.length > 2 && (
                        <button
                          onClick={() => {
                            const updated = scenes.filter((_, i) => i !== idx).map((s, n) => ({ ...s, sceneNumber: n + 1 }));
                            setScenes(updated);
                          }}
                          className="text-xs text-red-400 hover:text-red-300 p-1"
                          title="Delete Scene"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Spoken Voiceover */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                        🎙️ Spoken Voiceover Script (What AI Reads)
                      </label>
                      <textarea
                        rows={3}
                        value={scene.spokenAudio}
                        onChange={(e) => {
                          const updated = [...scenes];
                          updated[idx].spokenAudio = e.target.value;
                          setScenes(updated);
                        }}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-amber-500 font-sans"
                      />
                    </div>

                    {/* Visual B-Roll Prompt */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                        🎥 B-Roll Visual Prompt (4K AI Video Render)
                      </label>
                      <textarea
                        rows={3}
                        value={scene.visualDescription}
                        onChange={(e) => {
                          const updated = [...scenes];
                          updated[idx].visualDescription = e.target.value;
                          setScenes(updated);
                        }}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500 font-mono"
                      />
                    </div>
                  </div>

                  {/* On Screen Kinetic Text & Badges */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase">On-Screen Text</label>
                      <input
                        type="text"
                        value={scene.onScreenText}
                        onChange={(e) => {
                          const updated = [...scenes];
                          updated[idx].onScreenText = e.target.value;
                          setScenes(updated);
                        }}
                        className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-xs font-bold text-yellow-300"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase">Ingredient Tag</label>
                      <input
                        type="text"
                        value={scene.ingredientHighlight || ''}
                        onChange={(e) => {
                          const updated = [...scenes];
                          updated[idx].ingredientHighlight = e.target.value;
                          setScenes(updated);
                        }}
                        className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-xs font-bold text-blue-300"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase">Camera Shot Type</label>
                      <select
                        value={scene.shotType}
                        onChange={(e) => {
                          const updated = [...scenes];
                          updated[idx].shotType = e.target.value as any;
                          setScenes(updated);
                        }}
                        className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-xs text-white"
                      >
                        <option value="Macro Close-Up">Macro Close-Up</option>
                        <option value="Overhead Flat-Lay">Overhead Flat-Lay</option>
                        <option value="45° Action Pour">45° Action Pour</option>
                        <option value="Slow-Mo Garnish">Slow-Mo Garnish</option>
                        <option value="Final Plating & Pull">Final Plating & Pull</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: EXPORT CENTER & REMOTION CODE SUITE */}
        {/* ============================================================ */}
        {activeTab === 'export_center' && (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="rounded-3xl bg-gradient-to-r from-amber-950 via-orange-950 to-black border border-amber-500/30 p-6 sm:p-8 shadow-2xl space-y-4">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                    🚀 Production Export Suite
                  </span>
                  <h2 className="text-2xl font-black text-white">
                    Export Ready-to-Publish Video Packages
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-300">
                    Render your 9:16 video package, copy TrueArtAvatar CodeVid component code, or copy viral social media captions with auto-generated hashtags.
                  </p>
                </div>

                <button
                  onClick={handleRecordVideo}
                  disabled={isRecordingVideo}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 text-white font-black text-sm shadow-xl shadow-orange-500/30 hover:scale-105 transition flex items-center gap-2"
                >
                  {isRecordingVideo ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Recording Video {recordProgress}%...</span>
                    </>
                  ) : (
                    <>
                      <span>🎬</span>
                      <span>Render & Download 9:16 Video Package</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: TrueArtAvatar CodeVid TSX Code */}
              <div className="lg:col-span-7 bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 space-y-4 shadow-xl flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">⚛️ React CodeVid TSX Code</h3>
                    <p className="text-xs text-gray-400 font-mono">100% Valid Automated 9:16 Video Timeline Component</p>
                  </div>
                  <button
                    onClick={() => handleCopy(generateRemotionCode(), 'copy-remotion')}
                    className="px-3 py-1.5 rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono text-amber-300 hover:text-white transition"
                  >
                    {copiedKey === 'copy-remotion' ? '✓ Copied TSX!' : '📋 Copy CodeVid Code'}
                  </button>
                </div>

                <div className="bg-gray-950 rounded-2xl p-4 border border-gray-800/80 font-mono text-xs text-gray-300 overflow-x-auto max-h-[360px] scrollbar-thin">
                  <pre>{generateRemotionCode()}</pre>
                </div>

                {onNavigateToRemotion && (
                  <button
                    onClick={onNavigateToRemotion}
                    className="w-full py-2.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-indigo-500/60 text-xs font-bold text-indigo-300 transition flex items-center justify-center gap-2"
                  >
                    <span>🎬 Open in TrueArtAvatar CodeVid</span>
                  </button>
                )}
              </div>

              {/* Right Column: Social Media Caption & TypeGen Thumbnail Prompt */}
              <div className="lg:col-span-5 space-y-5">
                {/* Social Media Caption Kit */}
                <div className="bg-[#0b0e1a] rounded-3xl border border-gray-800 p-5 space-y-3 shadow-xl">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono font-bold text-amber-400 uppercase">
                      📱 Viral Social Media Kit (VidChannel / Shorts)
                    </h3>
                    <button
                      onClick={() =>
                        handleCopy(
                          `${activeRecipe.name} (Easy Restaurant Style Recipe!)\n\n${activeRecipe.description}\n\nIngredients:\n${activeRecipe.ingredients
                            .map((i) => `• ${i.amount} - ${i.item}`)
                            .join('\n')}\n\n${activeRecipe.tags.join(' ')} #FoodPorn #IndianRecipes #Shorts`,
                          'copy-social-kit'
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-gray-950 border border-gray-800 text-[11px] font-mono text-gray-300 hover:text-white"
                    >
                      {copiedKey === 'copy-social-kit' ? '✓ Copied' : '📋 Copy Caption'}
                    </button>
                  </div>

                  <div className="p-3 bg-gray-950 rounded-xl border border-gray-850 text-xs text-gray-300 space-y-2 font-mono leading-relaxed max-h-44 overflow-y-auto">
                    <p className="font-bold text-white">★ {activeRecipe.name} (Recipe in comments!)</p>
                    <p className="text-[11px] text-gray-400">{activeRecipe.description}</p>
                    <p className="text-[11px] text-amber-300">{activeRecipe.tags.join(' ')} #ViralFood</p>
                  </div>
                </div>

                {/* 3D TypeGen Thumbnail Prompt */}
                <div className="bg-[#0b0e1a] rounded-3xl border border-gray-800 p-5 space-y-3 shadow-xl">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase">
                      🔤 TrueArtAvatar TypeGen 3D Thumbnail Prompt
                    </h3>
                    <button
                      onClick={() =>
                        handleCopy(
                          `A hyperrealistic 8K commercial food photography shot of ${activeRecipe.name} in a traditional copper handi with melting ghee, aromatic steam, and bold 3D glowing chrome typography overlay reading "${activeRecipe.name.split('(')[0].trim().toUpperCase()}"`,
                          'copy-ideogram-prompt'
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-gray-950 border border-gray-800 text-[11px] font-mono text-gray-300 hover:text-white"
                    >
                      {copiedKey === 'copy-ideogram-prompt' ? '✓ Copied' : '📋 Copy Prompt'}
                    </button>
                  </div>

                  <div className="p-3 bg-gray-950 rounded-xl border border-gray-850 text-xs text-gray-300 font-mono leading-relaxed">
                    A hyperrealistic 8K commercial food photography shot of {activeRecipe.name} with bold 3D glowing typography overlay reading "{activeRecipe.name.split('(')[0].trim().toUpperCase()}".
                  </div>

                  {onNavigateToCreatorTrio && (
                    <button
                      onClick={onNavigateToCreatorTrio}
                      className="w-full py-2 rounded-xl bg-gray-900 border border-gray-800 hover:border-amber-500/60 text-xs font-bold text-amber-300 transition flex items-center justify-center gap-1.5"
                    >
                      <span>🔤 Generate in TrueArtAvatar TypeGen</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default FacelessRecipeStudio;
