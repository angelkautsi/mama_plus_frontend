export interface CravingSuggestions {
  heading: string;
  options: string[];
  note: string;
}

interface FoodOption {
  label: string;
  allergyTerms: string[];
  plantBased: boolean;
}

const foodOptions = {
  sweet: [
    {
      label: 'A ripe banana or pawpaw, washed with safe water.',
      allergyTerms: ['banana', 'pawpaw', 'papaya'],
      plantBased: true,
    },
    {
      label: 'Boiled or roasted sweet potato.',
      allergyTerms: ['sweet potato'],
      plantBased: true,
    },
    {
      label: 'Seasonal mango or guava, washed with safe water.',
      allergyTerms: ['mango', 'guava'],
      plantBased: true,
    },
    {
      label: 'Maize or millet porridge with mashed banana and little or no added sugar.',
      allergyTerms: ['maize', 'corn', 'millet', 'banana'],
      plantBased: true,
    },
    {
      label: 'Plain pasteurized yoghurt with chopped seasonal fruit.',
      allergyTerms: ['milk', 'dairy', 'yoghurt', 'yogurt'],
      plantBased: false,
    },
  ],
  tangy: [
    {
      label: 'Guava or orange, washed with safe water.',
      allergyTerms: ['guava', 'orange', 'citrus'],
      plantBased: true,
    },
    {
      label: 'A cooked tomato relish with nsima or rice.',
      allergyTerms: ['tomato', 'maize', 'corn', 'rice'],
      plantBased: true,
    },
    {
      label: 'A small serving of ripe seasonal fruit you know you tolerate.',
      allergyTerms: [],
      plantBased: true,
    },
  ],
  spicy: [
    {
      label: 'Nsima with a well-cooked bean or pigeon-pea relish and a little chilli.',
      allergyTerms: ['maize', 'corn', 'bean', 'pea', 'legume', 'chilli', 'chili'],
      plantBased: true,
    },
    {
      label: 'Well-cooked local greens with tomato and mild chilli.',
      allergyTerms: ['leafy greens', 'tomato', 'chilli', 'chili'],
      plantBased: true,
    },
    {
      label: 'Rice with a fully cooked egg and mild tomato relish.',
      allergyTerms: ['rice', 'egg', 'tomato'],
      plantBased: false,
    },
  ],
  savory: [
    {
      label: 'Nsima with well-cooked beans or pigeon peas and local greens.',
      allergyTerms: ['maize', 'corn', 'bean', 'pea', 'legume', 'leafy greens'],
      plantBased: true,
    },
    {
      label: 'Rice with fully cooked usipa, chambo, or another local fish and vegetables.',
      allergyTerms: ['rice', 'fish', 'usipa', 'chambo'],
      plantBased: false,
    },
    {
      label: 'Boiled sweet potato with a fully cooked egg.',
      allergyTerms: ['sweet potato', 'egg'],
      plantBased: false,
    },
  ],
} satisfies Record<string, FoodOption[]>;

export function getMalawiCravingSuggestions(
  craving: string,
  allergies: string[],
  dietaryPreference: string,
  foodNeeds = ''
): CravingSuggestions | null {
  const normalizedCraving = craving.trim().toLowerCase();
  if (!normalizedCraving) return null;

  if (/\b(soil|clay|chalk|dirt|laundry starch|soap|paper)\b/.test(normalizedCraving)) {
    return {
      heading: 'Please tell your nurse or midwife about this craving',
      options: [],
      note: 'Do not eat soil, clay, chalk, or other non-food items. Your care team can help check what may be causing the craving.',
    };
  }

  const category = /sweet|sugary|sugar|dessert|chocolate|cake|candy/.test(normalizedCraving)
    ? 'sweet'
    : /tangy|sour|citrus|lemon|orange/.test(normalizedCraving)
      ? 'tangy'
      : /spicy|hot|chilli|chili|pepper/.test(normalizedCraving)
        ? 'spicy'
        : /savory|savoury|salty|hearty|filling/.test(normalizedCraving)
          ? 'savory'
          : null;

  const isPlantBased = /plant|vegan|vegetarian/i.test(dietaryPreference);
  const allergyList = allergies
    .map(allergy => allergy.trim().toLowerCase())
    .filter(Boolean);
  const explicitlyAvoids = (
    foodNeeds.toLowerCase().match(
      /(?:avoid|allergic to|cannot eat|can't eat|do not eat|don't eat|do not include|don't include|no)\s+[^.;]+/g
    ) || []
  ).join(' ');
  const candidates = category ? foodOptions[category] : foodOptions.savory;
  const options = candidates
    .filter(option => !isPlantBased || option.plantBased)
    .filter(option => !option.allergyTerms.some(term => explicitlyAvoids.includes(term)))
    .filter(option => !option.allergyTerms.some(term =>
      allergyList.some(allergy => allergy.includes(term) || term.includes(allergy))
    ))
    .map(option => option.label);

  return {
    heading: category === 'sweet'
      ? 'If you want something sweet, here are a few local ideas'
      : category === 'tangy'
        ? 'For a tangy craving, you could try'
        : category === 'spicy'
          ? 'For a spicy craving, you could try'
          : category === 'savory'
            ? 'For a savoury craving, you could try'
            : 'Here are some familiar Malawi meal ideas to consider',
    options: options.length > 0
      ? options
      : ['Choose a familiar food you know is safe for your allergies and available to you.'],
    note: 'Wash fruit with safe water, cook eggs, fish, and other animal foods thoroughly, and choose what is available and comfortable for you.',
  };
}
