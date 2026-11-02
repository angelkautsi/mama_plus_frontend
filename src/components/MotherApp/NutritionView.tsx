import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import {
  Apple,
  Droplets,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Plus,
  Minus,
  RotateCcw,
  Utensils,
  Leaf,
  Loader2,
  Heart
} from 'lucide-react';

export const NutritionView: React.FC = () => {
  const {
    mother,
    waterGlasses,
    incrementWater,
    decrementWater,
    resetWater
  } = useMaternalCare();

  const [dietPreference, setDietPreference] = useState<string>('Balanced Traditional & Fresh Produce');
  const [specificConcern, setSpecificConcern] = useState<string>('Mild anemia and evening heartburn');
  const [loadingAiMeal, setLoadingAiMeal] = useState<boolean>(false);
  const [aiNutritionPlan, setAiNutritionPlan] = useState<any>(null);

  const keyNutrients = [
    {
      name: 'Iron & Vitamin C Synergy',
      target: '27-30 mg daily',
      benefit: 'Expands blood volume, prevents maternal exhaustion, and oxygenates the placenta.',
      foods: ['Sukuma wiki & spinach', 'Lentils & kidney beans', 'Lean beef/chicken liver', 'Fresh oranges & baobab fruit'],
    },
    {
      name: 'Calcium & Vitamin D',
      target: '1,000 mg daily',
      benefit: 'Hardens fetal tooth buds and skeletal bones; protects maternal bone density.',
      foods: ['Fortified cow or soy milk', 'Fermented yogurt (mala)', 'Sesame seeds (simsim)', 'Chia seeds & almonds'],
    },
    {
      name: 'Choline & DHA Omega-3',
      target: '450 mg Choline / 200 mg DHA',
      benefit: 'Crucial for fetal hippocampal memory development and retinal photoreceptor maturation.',
      foods: ['Pasture-raised eggs', 'Sardines (omena)', 'Wild salmon', 'Walnuts & avocado'],
    },
    {
      name: 'Dietary Soluble Fiber',
      target: '28-30 g daily',
      benefit: 'Prevents progesterone-induced intestinal sluggishness and relieves constipation.',
      foods: ['Whole oats & millet porridge', 'Steamed sweet potatoes', 'Pawpaw (ripe papaya)', 'Green peas'],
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
    try {
      const res = await fetch('/api/nutrition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gestationWeek: mother.gestationWeek,
          trimester: 2,
          dietaryPreferences: dietPreference,
          concerns: specificConcern,
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiNutritionPlan(data);
      }
    } catch (err) {
      console.error('Failed to generate nutrition:', err);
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
                Trimester 2 Fuel
              </span>
            </div>
            <p className="text-xs text-ink-500">
              Evidence-based meal building, micronutrient synergy, and daily fluid balance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 text-xs text-emerald-800">
          <Leaf className="w-4 h-4 text-emerald-600" />
          <span className="tabular-nums">+340 kcal/day recommended for 2nd Trimester</span>
        </div>
      </div>

      {/* Hydration Tracker Card */}
      <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-ink-100 pb-3">
          <div>
            <span className="text-[11px] font-semibold text-ink-500 uppercase tracking-wider flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-ink-500" />
              Daily Amniotic Fluid Hydration Tracker
            </span>
            <p className="text-xs text-ink-600 mt-0.5">
              Your body replaces amniotic fluid completely every 3 hours! Target: 8 to 10 glasses (2.5L daily).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-ink-900 font-mono tabular-nums">
              {waterGlasses} / 10
            </span>
            <span className="text-xs text-ink-500">glasses</span>
          </div>
        </div>

        {/* Visual Cups Grid */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {Array.from({ length: 10 }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => idx < waterGlasses ? decrementWater() : incrementWater()}
              className={`h-14 rounded-lg flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                idx < waterGlasses
                  ? 'bg-ink-700 text-white shadow-sm'
                  : 'bg-ink-50 text-ink-300 border-2 border-dashed border-ink-200 hover:border-ink-400 hover:bg-ink-100'
              }`}
            >
              <Droplets className="w-4 h-4" />
              <span className="text-[10px] font-bold">250ml</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <button
              onClick={incrementWater}
              className="px-3.5 py-1.5 bg-ink-900 hover:bg-ink-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add 1 Glass</span>
            </button>
            <button
              onClick={decrementWater}
              disabled={waterGlasses === 0}
              className="px-3 py-1.5 bg-white border border-ink-200 hover:bg-ink-50 disabled:opacity-40 text-ink-700 rounded-lg text-xs font-semibold transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={resetWater}
            className="text-[11px] text-ink-400 hover:text-ink-600 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Day</span>
          </button>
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
                AI customized for Week {mother.gestationWeek} • Iron-rich, gentle on heartburn & nausea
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

        {/* Preferences selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-semibold text-ink-500 uppercase mb-1">
              Dietary Style / Cultural Staples
            </label>
            <select
              value={dietPreference}
              onChange={(e) => setDietPreference(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-xs text-ink-800"
            >
              <option value="Balanced Traditional & Fresh Produce">Balanced Traditional African Staples & Produce</option>
              <option value="Plant-Forward & Legume Rich">Vegetarian / High-Lentil & Greens</option>
              <option value="High Iron Focus for Gestational Anemia">High Iron Focus (for Anemia Hb &lt; 11)</option>
              <option value="Anti-Heartburn & Easy Digestion">Anti-Heartburn (Low Acid, Small Meals)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-ink-500 uppercase mb-1">
              Special Discomfort or Craving
            </label>
            <input
              type="text"
              value={specificConcern}
              onChange={(e) => setSpecificConcern(e.target.value)}
              placeholder="e.g. Constipation, craving citrus fruits"
              className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-xs text-ink-800"
            />
          </div>
        </div>

        {/* AI Output Result */}
        {aiNutritionPlan && (
          <div className="pt-3 border-t border-ink-100 space-y-3 animate-in fade-in">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Personalized 3-Meal Inspiration:
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {aiNutritionPlan.mealInspirations?.map((item: any, idx: number) => (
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
