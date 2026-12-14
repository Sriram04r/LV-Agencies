import type { ImageSourcePropType } from 'react-native';

export const productImages = {
  heroBanner: require('./images/coco cola.jpg') as ImageSourcePropType,

  // Coca-Cola
  cocaCola1L: require('./images/coca-cola.jpg') as ImageSourcePropType,

  // Thums Up
  thumsUpMain: require('./images/thums-up.jpg') as ImageSourcePropType,
  thumsUp200Rgb: require('./images/Thumps up RGB 200ml.png') as ImageSourcePropType,
  thumsUp250Sugar: require('./images/Thumps 250ml sugar.png') as ImageSourcePropType,
  thumsUp250NoSugar: require('./images/Thumps 250ml sugar less.png') as ImageSourcePropType,
  thumsUp750: require('./images/Thumps 750ml.png') as ImageSourcePropType,
  thumsUp1L: require('./images/Thumps 1l.png') as ImageSourcePropType,
  thumsUp225L: require('./images/Thumps 2.25l.png') as ImageSourcePropType,

  // Sprite
  spriteMain: require('./images/sprite.jpg') as ImageSourcePropType,
  sprite200Rgb: require('./images/Sprite 200ml RGB.png') as ImageSourcePropType,
  sprite250Sugar: require('./images/Sprite 250ml sugar.png') as ImageSourcePropType,
  sprite250NoSugar: require('./images/Sprite 250ml sugar less.png') as ImageSourcePropType,
  sprite750: require('./images/Sprite 750ml.png') as ImageSourcePropType,
  sprite1L: require('./images/Sprite 1l.png') as ImageSourcePropType,
  sprite225L: require('./images/Sprite 2.25l.png') as ImageSourcePropType,

  // Fanta
  fantaMain: require('./images/Fanta.jpg') as ImageSourcePropType,
  fanta200Rgb: require('./images/Fanta 200ml RGB.png') as ImageSourcePropType,
  fanta250: require('./images/Fanta 250ml.png') as ImageSourcePropType,
  fanta225L: require('./images/Fanta 2.25l.png') as ImageSourcePropType,

  // Limca
  limcaMain: require('./images/limca.jpg') as ImageSourcePropType,
  limca200Rgb: require('./images/Limca 200ml RGB.png') as ImageSourcePropType,
  limca250: require('./images/Limca 250ml.png') as ImageSourcePropType,
  limca225L: require('./images/Limca 2.25l.png') as ImageSourcePropType,

  // Charged
  chargedMain: require('./images/Charged.png') as ImageSourcePropType,
  charged250: require('./images/Charged 250ml.png') as ImageSourcePropType,

  // Maaza
  maazaMain: require('./images/maaza frooti.jpg') as ImageSourcePropType,
  maazaTetra: require('./images/maaza frooti.jpg') as ImageSourcePropType,
  maaza200Rgb: require('./images/Maaza 200ml RGB.png') as ImageSourcePropType,
  maazaPet: require('./images/Maaza pet.png') as ImageSourcePropType,
  maaza1L: require('./images/Maaza.webp') as ImageSourcePropType,

  // Minute Maid
  pulpyMain: require('./images/Pulpy Orange.jpg') as ImageSourcePropType,
  pulpy250: require('./images/Pulpy 250ml.png') as ImageSourcePropType,
  pulpy1L: require('./images/Pulpy 1l.png') as ImageSourcePropType,
  minuteMaidAppleMain: require('./images/Minute maid apple.jpg') as ImageSourcePropType,
  minuteMaidApplePack: require('./images/minute-maid-apple.jpg') as ImageSourcePropType,
  minuteMaidPet: require('./images/Minute maid pet.png') as ImageSourcePropType,

  // Kinley Water
  kinleyWaterCategory: require('./images/Kinley water.webp') as ImageSourcePropType,
  water500: require('./images/Water 500ml.png') as ImageSourcePropType,
  water1L: require('./images/Water 1l.png') as ImageSourcePropType,
  water2L: require('./images/Water 2l.png') as ImageSourcePropType,

  // Kinley Soda & Jeera Soda
  kinleySodaCategory: require('./images/kinley soda.jpeg') as ImageSourcePropType,
  soda200Rgb: require('./images/Kinley soda 200ml rgb.png') as ImageSourcePropType,
  soda250: require('./images/Kinley soda 250ml.png') as ImageSourcePropType,
  soda750: require('./images/Kinley Soda 750ml.png') as ImageSourcePropType,
  soda1L: require('./images/Kinley soda 1l.png') as ImageSourcePropType,
  jeeraMain: require('./images/Jeera soda.png') as ImageSourcePropType,
  jeeraSoda250: require('./images/Jeera soda 250ml.png') as ImageSourcePropType,
  nimmaMain: require('./images/Kinley Nimma Soda.png') as ImageSourcePropType,
  nimmaSoda250: require('./images/Kinley nimma soda 250ml.png') as ImageSourcePropType,
};

const imageMap: Record<string, ImageSourcePropType> = {
  'coca-cola-1l': productImages.cocaCola1L,
  'thumsup-main': productImages.thumsUpMain,
  'thumsup-200-rgb': productImages.thumsUp200Rgb,
  'thumsup-250-sugar': productImages.thumsUp250Sugar,
  'thumsup-250-nosugar': productImages.thumsUp250NoSugar,
  'thumsup-750': productImages.thumsUp750,
  'thumsup-1l': productImages.thumsUp1L,
  'thumsup-225l': productImages.thumsUp225L,
  'sprite-main': productImages.spriteMain,
  'sprite-200-rgb': productImages.sprite200Rgb,
  'sprite-250-sugar': productImages.sprite250Sugar,
  'sprite-250-nosugar': productImages.sprite250NoSugar,
  'sprite-750': productImages.sprite750,
  'sprite-1l': productImages.sprite1L,
  'sprite-225l': productImages.sprite225L,
  'fanta-main': productImages.fantaMain,
  'fanta-200-rgb': productImages.fanta200Rgb,
  'fanta-250': productImages.fanta250,
  'fanta-225l': productImages.fanta225L,
  'limca-main': productImages.limcaMain,
  'limca-200-rgb': productImages.limca200Rgb,
  'limca-250': productImages.limca250,
  'limca-225l': productImages.limca225L,
  'charged-main': productImages.chargedMain,
  'charged-250': productImages.charged250,
  'maaza-main': productImages.maazaMain,
  'maaza-tetra': productImages.maazaTetra,
  'maaza-200-rgb': productImages.maaza200Rgb,
  'maaza-pet': productImages.maazaPet,
  'maaza-1l': productImages.maaza1L,
  'pulpy-main': productImages.pulpyMain,
  'pulpy-250': productImages.pulpy250,
  'pulpy-1l': productImages.pulpy1L,
  'apple-main': productImages.minuteMaidAppleMain,
  'apple-pack': productImages.minuteMaidApplePack,
  'apple-pet': productImages.minuteMaidPet,
  'kinley-water-main': productImages.kinleyWaterCategory,
  'water-500': productImages.water500,
  'water-1l': productImages.water1L,
  'water-2l': productImages.water2L,
  'kinley-soda-main': productImages.kinleySodaCategory,
  'soda-200-rgb': productImages.soda200Rgb,
  'soda-250': productImages.soda250,
  'soda-750': productImages.soda750,
  'soda-1l': productImages.soda1L,
  'jeera-main': productImages.jeeraMain,
  'jeera-250': productImages.jeeraSoda250,
  'nimma-main': productImages.nimmaMain,
  'nimma-250': productImages.nimmaSoda250,
};

export function getProductImage(nameOrKey: string): ImageSourcePropType {
  if (imageMap[nameOrKey]) return imageMap[nameOrKey];

  const key = nameOrKey.toLowerCase();
  if (key.includes('thums')) return productImages.thumsUpMain;
  if (key.includes('sprite')) return productImages.spriteMain;
  if (key.includes('fanta')) return productImages.fantaMain;
  if (key.includes('limca')) return productImages.limcaMain;
  if (key.includes('charged')) return productImages.charged250;
  if (key.includes('maaza')) return productImages.maazaMain;
  if (key.includes('apple')) return productImages.minuteMaidApplePack;
  if (key.includes('pulpy') || key.includes('minute')) return productImages.pulpyMain;
  if (key.includes('jeera')) return productImages.jeeraSoda250;
  if (key.includes('nimma')) return productImages.nimmaSoda250;
  if (key.includes('soda')) return productImages.kinleySodaCategory;
  if (key.includes('water') || key.includes('kinley')) return productImages.kinleyWaterCategory;
  return productImages.cocaCola1L;
}
