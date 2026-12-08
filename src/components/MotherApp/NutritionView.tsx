import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import {
  Apple,
  Droplets,
  Sparkles,
  AlertTriangle,
  Utensils,
  Leaf,
  Loader2,
} from 'lucide-react';
import { getMalawiCravingSuggestions } from '../../utils/malawiNutrition';

const localFoodGroups = [
  {
    name: 'Staples',
    foods: ['Nsima (maize)', 'Rice', 'Millet porridge', 'Sweet potatoes', 'Irish potatoes', 'Properly prepared cassava'],
  },
  {
    name: 'Beans and protein',
    foods: ['Beans', 'Pigeon peas', 'Cowpeas', 'Soya beans', 'Groundnuts', 'Eggs', 'Fully cooked usipa, chambo, or matemba', 'Fully cooked chicken'],
  },
  {
    name: 'Vegetables and relish',
    foods: ['Bonongwe (amaranth)', 'Pumpkin leaves', 'Well-cooked cassava leaves', 'Rape', 'Okra', 'Tomatoes', 'Pumpkin'],
  },
  {
    name: 'Fruit and dairy',
    foods: ['Bananas', 'Pawpaw', 'Seasonal mango', 'Guava', 'Oranges', 'Avocado', 'Pasteurized milk or yoghurt'],
  },
];

export const NutritionView: React.FC = () => {
  const {
    mother
  } = useMaternalCare();

  const [dietPreference, setDietPreference] = useState<string>('Balanced traditional Malawi meals');
  const [specificConcern, setSpecificConcern] = useState<string>('');
  const [cravings, setCravings] = useState<string>('');
  const [loadingAiMeal, setLoadingAiMeal] = useState<boolean>(false);
  const [aiNutritionPlan, setAiNutritionPlan] = useState<{
    mealInspirations?: { meal: string; idea: string }[];
  } | null>(null);
  const [nutritionError, setNutritionError] = useState<string>('');
  const trimester = mother.gestationWeek <= 13
    ? 1
    : mother.gestationWeek <= 27
      ? 2
      : 3;
  const cravingSuggestions = getMalawiCravingSuggestions(
    cravings,
    mother.allergies,
    dietPreference,
    specificConcern
  );

  const keyNutrients = [
    {
      name: 'Iron & Vitamin C Synergy',
      target: '27-30 mg daily',
      benefit: 'Expands blood volume, prevents maternal exhaustion, and oxygenates the placenta.',
      foods: ['Pumpkin leaves, rape & other local greens', 'Beans & pigeon peas', 'Eggs or meat when available', 'Seasonal oranges & guava'],
    },
    {
      name: 'Calcium & Vitamin D',
      target: '1,000 mg daily',
      benefit: 'Hardens fetal tooth buds and skeletal bones; protects maternal bone density.',
      foods: ['Milk or fermented milk (mala) when available', 'Small fish eaten with softened bones', 'Sesame seeds (simsim)', 'Well-cooked local leafy greens'],
    },
    {
      name: 'Choline & DHA Omega-3',
      target: '450 mg Choline / 200 mg DHA',
      benefit: 'Crucial for fetal hippocampal memory development and retinal photoreceptor maturation.',
      foods: ['Thoroughly cooked eggs', 'Fully cooked usipa or other local fish', 'Beans & pigeon peas', 'Groundnuts if safe for you'],
    },
    {
      name: 'Dietary Soluble Fiber',
      target: '28-30 g daily',
      benefit: 'Prevents progesterone-induced intestinal sluggishness and relieves constipation.',
      foods: ['Maize or millet porridge', 'Sweet potatoes or cassava', 'Ripe pawpaw or banana', 'Beans & local vegetables'],
    },
  ];

  const foodsToAvoid = [
    { item: 'Unpasteurized Milk & Raw Cheeses', risk: 'Listeria monocytogenes can cross the placental barrier and cause miscarriage.' },
    { item: 'Raw or Undercooked Meat & Raw Eggs', risk: 'Risk of toxoplasmosis and severe salmonella gastroenteritis.' },
    { item: 'High-Mercury Apex Fish (Shark, Swordfish)', risk: 'Heavy metal neurotoxicity to developing fetal neural pathways.' },
    { item: 'Unwashed Raw Vegetables & Street Salads', risk: 'Soil bacteria and parasites like Toxoplasma gondii.' },
    { item: 'Excessive Caffeine (>200 mg/day)', risk: 'Can cross placenta, constrict placental blood vessels, and lower birth weight.' },
  ];

  const handleGenerateAiNutrition = async () => {
    setLoadingAiMeal(true);
    setNutritionError('');
    try {
      const res = await fetch('/api/nutrition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gestationWeek: mother.gestationWeek,
          trimester,
          dietaryPreferences: dietPreference,
          concerns: specificConcern,
          cravings,
          allergies: mother.allergies,
          medicalConditions: mother.medicalConditions,
        })
      });

      if (!res.ok) {
        throw new Error('Unable to generate your meal plan right now. Please try again.');
      }
      const data = await res.json();
      setAiNutritionPlan(data);
    } catch (error) {
      setNutritionError(
        error instanceof Error ? error.message : 'Unable to generate your meal plan right now.'
      );
    } finally {
      setLoadingAiMeal(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-ink-100 text-ink-600 flex items-center justify-center shrink-0">
            <Apple className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-ink-900">
                Maternal Nutrition & Hydration
              </h1>
              <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full">
                Trimester {trimester}
              </span>
            </div>
            <p className="text-xs text-ink-500">
              Evidence-based meal building, micronutrient synergy, and daily fluid balance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 text-xs text-emerald-800">
          <Leaf className="w-4 h-4 text-emerald-600" />
          <span>Flexible choices using familiar local foods</span>
        </div>
      </div>

      {/* Hydration Reminder */}
      <div className="rounded-2xl border border-ink-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <Droplets className="mt-0.5 h-5 w-5 shrink-0 text-ink-500" />
          <div>
            <h2 className="text-base font-bold text-ink-900">Have you had enough water today?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Drinking enough water helps prevent dehydration, supports your increased blood volume and amniotic fluid, and can ease constipation. Sip regularly and follow any fluid advice from your healthcare provider.
            </p>
          </div>
        </div>
      </div>

      {/* AI Nutrition Generator */}
      <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base text-ink-900">
                Tailor My Daily Maternal Meal Plan
              </h2>
              <p className="text-xs text-ink-500">
                Malawi-local meal ideas for Week {mother.gestationWeek}, adjusted to your preferences and cravings
              </p>
            </div>
          </div>

          <button
            onClick={handleGenerateAiNutrition}
            disabled={loadingAiMeal}
            className="px-4 py-2 bg-ink-900 hover:bg-ink-800 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {loadingAiMeal ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Crafting Recipes...</span>
              </>
            ) : (
              <>
                <Utensils className="w-3.5 h-3.5" />
                <span>Generate Today's Meals</span>
              </>
            )}
          </button>
        </div>

        {/* Preferences and craving inputs */}
        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-semibold text-ink-500 uppercase mb-1">
              What kind of meals suit you?
            </label>
            <select
              value={dietPreference}
              onChange={(e) => setDietPreference(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-xs text-ink-800"
            >
              <option value="Balanced traditional Malawi meals">Balanced local meals</option>
              <option value="Plant-based meals using beans, peas, soya, groundnuts, and local greens">Plant-based meals</option>
              <option value="Meals with iron-rich local foods paired with vitamin C fruit">More iron-rich foods</option>
              <option value="Gentle meals in smaller portions for heartburn or nausea">Gentle, smaller meals</option>
              <option value="Affordable meals made from common seasonal local foods">Affordable, easy-to-find foods</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-ink-500 uppercase mb-1">
              What are you craving today?
            </label>
            <input
              type="text"
              value={cravings}
              onChange={(e) => setCravings(e.target.value)}
              maxLength={200}
              placeholder="e.g. I want something sweet, but I’m not sure what"
              className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-xs text-ink-800"
            />
            <p className="mt-1 text-[11px] text-ink-500">
              Start with a general craving; you don’t need to know a dish name.
            </p>
            {cravingSuggestions && (
              <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3" aria-live="polite">
                <h3 className="text-xs font-semibold text-emerald-900">
                  {cravingSuggestions.heading}
                </h3>
                {cravingSuggestions.options.length > 0 ? (
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-emerald-900">
                    {cravingSuggestions.options.map(option => (
                      <li key={option}>{option}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-emerald-900">{cravingSuggestions.note}</p>
                )}
                {cravingSuggestions.options.length > 0 && (
                  <p className="mt-2 text-[11px] text-emerald-800">{cravingSuggestions.note}</p>
                )}
              </div>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-ink-500 uppercase mb-1">
              Foods you have available or need to avoid
            </label>
            <input
              type="text"
              value={specificConcern}
              onChange={(e) => setSpecificConcern(e.target.value)}
              maxLength={200}
              placeholder="e.g. I have beans and pumpkin leaves; please avoid eggs"
              className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-xs text-ink-800"
            />
          </div>
        </div>

        {/* AI Output Result */}
        {nutritionError && (
          <p role="alert" className="rounded-lg border border-brand-200 bg-brand-50 p-3 text-xs text-brand-700">
            {nutritionError}
          </p>
        )}
        {aiNutritionPlan && (
          <div className="pt-3 border-t border-ink-100 space-y-3 animate-in fade-in">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Malawi-local meal ideas tailored to you:
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {aiNutritionPlan.mealInspirations?.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-lg bg-ink-50 border border-ink-200 text-xs">
                  <span className="font-bold text-ink-900 block mb-1">
                    {item.meal}
                  </span>
                  <p className="text-ink-700 leading-relaxed">{item.idea}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Malawi-local food options */}
      <div className="rounded-2xl border border-ink-200 bg-white p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-ink-900">
            Everyday foods you can find in Malawi
          </h2>
          <p className="mt-1 text-xs text-ink-600">
            Build a meal with a staple, a protein food, and vegetables where available. Foods vary by season, area, and budget—choose what is familiar and accessible.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {localFoodGroups.map(group => (
            <section key={group.name} className="rounded-xl border border-ink-200 bg-ink-50 p-4">
              <h3 className="text-sm font-bold text-ink-900">{group.name}</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {group.foods.map(food => (
                  <span
                    key={food}
                    className="rounded-md border border-ink-200 bg-white px-2 py-1 text-[11px] text-ink-700"
                  >
                    {food}
                  </span>
                ))}
              </div>
            </section>
          ))}
        </div>
        <p className="text-[11px] text-ink-500">
          Wash produce with safe water, cook eggs, meat, and fish thoroughly, and use pasteurized milk. Follow your care team’s advice for allergies or medical dietary needs.
        </p>
      </div>

      {/* Key Micronutrients Grid */}
      <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm space-y-4">
        <h2 className="text-[11px] font-semibold text-ink-500 uppercase tracking-wider">
          Essential Micronutrients in Pregnancy (WHO Guidelines)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {keyNutrients.map((nut, idx) => (
            <div key={idx} className="p-4 rounded-lg bg-ink-50 border border-ink-200/80 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-ink-900">{nut.name}</h3>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-ink-200 text-ink-800 tabular-nums">
                  {nut.target}
                </span>
              </div>
              <p className="text-ink-600">{nut.benefit}</p>
              <div className="pt-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                  Best Food Sources:
                </span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {nut.foods.map((food, fIdx) => (
                    <span key={fIdx} className="bg-white border border-ink-200 px-2 py-0.5 rounded-md text-[11px] text-ink-700 font-medium">
                      {food}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Foods to Avoid Warning List */}
      <div className="bg-brand-50 border border-brand-200 rounded-2xl p-6 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-brand-600" />
          <h2 className="font-bold text-ink-900 text-sm sm:text-base">
            Foods to Strictly Avoid or Limit During Pregnancy
          </h2>
        </div>
        <p className="text-xs text-brand-800">
          Certain food pathogens can cross the placenta or cause severe foodborne toxicity without maternal immunity.
        </p>

        <div className="space-y-2 pt-2">
          {foodsToAvoid.map((avoid, idx) => (
            <div key={idx} className="p-3 bg-white rounded-lg border border-brand-200/80 text-xs flex items-start gap-2.5">
              <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0 mt-1.5" />
              <div>
                <strong className="text-ink-900 block">{avoid.item}</strong>
                <span className="text-ink-600">{avoid.risk}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
