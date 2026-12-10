import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { getMalawiCravingSuggestions } from './src/utils/malawiNutrition';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DEFAULT_BACKEND_URL = process.env.NODE_ENV === 'production'
  ? 'https://mamaplusbackend-production.up.railway.app/'
  : 'http://127.0.0.1:8000';
const BACKEND_URL = (process.env.BACKEND_URL || DEFAULT_BACKEND_URL)
  .replace(/\/+$/, '');

app.use(express.json());

const proxyToFastApi = async (req: Request, res: Response) => {
  const backendPath = req.originalUrl.replace(/^\/api/, '');
  const headers = new Headers();
  const contentType = req.header('content-type');
  const authorization = req.header('authorization');

  if (contentType) headers.set('content-type', contentType);
  if (authorization) headers.set('authorization', authorization);

  try {
    const backendResponse = await fetch(`${BACKEND_URL}${backendPath}`, {
      method: req.method,
      headers,
      body: req.method === 'GET' || req.method === 'HEAD'
        ? undefined
        : JSON.stringify(req.body),
    });

    res.status(backendResponse.status);
    const responseContentType = backendResponse.headers.get('content-type');
    const authenticateHeader = backendResponse.headers.get('www-authenticate');

    if (responseContentType) res.setHeader('content-type', responseContentType);
    if (authenticateHeader) {
      res.setHeader('www-authenticate', authenticateHeader);
    }

    res.send(Buffer.from(await backendResponse.arrayBuffer()));
  } catch (error) {
    console.error('FastAPI request failed:', error);
    res.status(502).json({ detail: 'Unable to reach the MAMA+ API backend.' });
  }
};

app.use('/api/users', proxyToFastApi);

// Initialize GoogleGenAI with required aistudio-build telemetry header
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.post('/api/chat', proxyToFastApi);

// 2. Structured Symptom Assessment & Clinical Triage Guidance
app.post('/api/analyze-symptom', async (req: Request, res: Response) => {
  try {
    const { symptomName, severity, notes, gestationWeek } = req.body;

    if (!symptomName) {
      return res.status(400).json({ error: 'Symptom name is required' });
    }

    if (!ai) {
      // Deterministic evidence-based safety rules
      const highRiskSymptoms = ['vaginal bleeding', 'severe headache', 'blurred vision', 'decreased fetal movement', 'fluid leaking', 'severe abdominal pain', 'chest pain'];
      const isRedFlag = highRiskSymptoms.some(s => symptomName.toLowerCase().includes(s)) || severity === 'severe';

      return res.json({
        riskCategory: isRedFlag ? 'urgent_consult' : 'routine',
        explanation: `At week ${gestationWeek || 24}, maternal physiological changes can cause ${symptomName}. However, your comfort and fetal safety are paramount.`,
        safeReliefTips: [
          'Rest in a comfortable left-lateral position to optimize uteroplacental blood flow',
          'Sip room-temperature water or electrolytes slowly',
          'Avoid sudden movements and log any changes in severity'
        ],
        whenToContactClinic: isRedFlag
          ? 'Call your assigned nurse immediately or proceed to the maternity triage wing.'
          : 'Notify your nurse if symptoms worsen, last more than 24 hours, or are accompanied by fever or pain.',
        suggestedNurseQuestions: [
          `Could my ${symptomName} be related to blood pressure or hormonal shifts?`,
          'Are there pregnancy-safe interventions or adjustments to my prenatal regimen?'
        ]
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Assess the following logged pregnancy symptom for an expectant mother at Week ${gestationWeek || 20}:
Symptom: ${symptomName}
Severity: ${severity}
Mother's Note: ${notes || 'None'}

Provide an evidence-based clinical triage guidance response conforming to the JSON schema.
DO NOT DIAGNOSE. Provide clear non-pharmacological relief, danger-sign thresholds, and questions for her healthcare provider.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskCategory: {
              type: Type.STRING,
              description: "One of: 'routine', 'monitor', 'urgent_consult', 'emergency'",
            },
            explanation: {
              type: Type.STRING,
              description: "Gentle, non-diagnostic explanation of why this common or uncommon symptom might occur during this gestation week.",
            },
            safeReliefTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2 to 3 evidence-based, non-drug relief tips safe for pregnancy (e.g. hydration, rest positions, small meals).",
            },
            whenToContactClinic: {
              type: Type.STRING,
              description: "Specific red flag thresholds when the mother must contact her nurse or seek urgent care.",
            },
            suggestedNurseQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2 questions the mother can ask her nurse or midwife about this symptom.",
            },
          },
          required: ['riskCategory', 'explanation', 'safeReliefTips', 'whenToContactClinic', 'suggestedNurseQuestions'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Symptom analysis error:', error);
    return res.status(500).json({ error: 'Failed to assess symptom' });
  }
});

const createMalawiLocalMealPlan = (
  cravings: string,
  allergies: string[],
  dietaryPreferences: string,
  concerns: string
) => {
  const craving = cravings.trim();
  const allergyTerms = allergies
    .map(allergy => allergy.trim().toLowerCase())
    .filter(Boolean);
  const hasAllergy = (...foods: string[]) => allergyTerms.some(allergy =>
    foods.some(food => allergy.includes(food) || food.includes(allergy))
  );
  const proteinOptions = [
    { food: 'beans, cowpeas, or pigeon peas', terms: ['bean', 'pea', 'legume'], plant: true },
    { food: 'soya beans', terms: ['soya', 'soy'], plant: true },
    { food: 'fully cooked egg', terms: ['egg'], plant: false },
    { food: 'fully cooked local fish such as usipa', terms: ['fish', 'usipa'], plant: false },
    { food: 'groundnut relish', terms: ['groundnut', 'peanut', 'nut'], plant: true },
  ].filter(option =>
    !hasAllergy(...option.terms)
    && (!/plant|vegetarian/i.test(dietaryPreferences) || option.plant)
  );
  const protein = proteinOptions[0]?.food
    || 'a protein food you have confirmed is safe for you with your healthcare provider';
  const safeFruit = hasAllergy('banana', 'pawpaw', 'papaya')
    ? 'a ripe seasonal fruit you know is safe for you'
    : 'a ripe banana or pawpaw';
  const localStaple = hasAllergy('maize', 'corn') ? 'cassava or sweet potato' : 'nsima';
  const breakfastPorridge = hasAllergy('maize', 'corn')
    ? 'Millet porridge'
    : 'Maize or millet porridge';
  const cravingSuggestions = getMalawiCravingSuggestions(
    craving,
    allergies,
    dietaryPreferences,
    concerns
  );
  const cravingOption = cravingSuggestions
    ? cravingSuggestions.options[0] || cravingSuggestions.note
    : `If you want a snack, have ${safeFruit}.`;

  return {
    keyNutrients: [
      { name: 'Iron and folate', purpose: 'Support healthy blood and your baby’s growth.', sources: 'Well-cooked local leafy greens and prescribed antenatal supplements; choose foods that are safe for your allergies' },
      { name: 'Protein', purpose: 'Supports the growth and repair of both mother and baby.', sources: `${protein}; choose only foods that are safe for your allergies` },
      { name: 'Hydration', purpose: 'Helps prevent dehydration and supports normal pregnancy changes.', sources: 'Safe drinking water throughout the day' },
    ],
    cautionFoods: [
      'Avoid raw or undercooked eggs, meat, and fish; cook them thoroughly.',
      'Wash produce and use safe drinking water.',
      'Avoid alcohol, and follow your clinician’s advice about supplements and any medical diet.',
    ],
    cravingSuggestions,
    mealInspirations: [
      { meal: 'Breakfast', idea: `${breakfastPorridge} with ${safeFruit}. Choose an optional protein only from foods you know are safe for your allergies.` },
      { meal: 'Lunch', idea: `${localStaple} with ${protein} and well-cooked pumpkin leaves, rape, or other local greens.` },
      { meal: 'Supper', idea: `Sweet potato or cassava with ${protein} and cooked local vegetables. ${cravingOption}` },
    ],
  };
};

// 3. Nutrition & Micronutrient Guide API
app.post('/api/nutrition', async (req: Request, res: Response) => {
  try {
    const {
      gestationWeek,
      trimester,
      dietaryPreferences,
      concerns,
      cravings,
      allergies,
      medicalConditions,
    } = req.body;
    const mealPreference = typeof dietaryPreferences === 'string'
      ? dietaryPreferences.slice(0, 200)
      : 'Balanced local meals';
    const mealConcerns = typeof concerns === 'string' ? concerns.slice(0, 200) : '';
    const mealCravings = typeof cravings === 'string' ? cravings.slice(0, 200) : '';
    const patientAllergies = Array.isArray(allergies)
      ? allergies.filter((item: unknown): item is string => typeof item === 'string').slice(0, 20)
      : [];
    const patientConditions = Array.isArray(medicalConditions)
      ? medicalConditions.filter((item: unknown): item is string => typeof item === 'string').slice(0, 20)
      : [];

    if (!ai) {
      return res.json(createMalawiLocalMealPlan(
        mealCravings,
        patientAllergies,
        mealPreference,
        mealConcerns
      ));
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Generate practical maternal meal ideas for Week ${gestationWeek || 24} (Trimester ${trimester || 2}).
The mother is in Malawi. Use realistic, affordable foods commonly found in Malawian homes and markets: nsima/maize, rice, cassava, sweet potato, beans, cowpeas, pigeon peas, soya, groundnuts, eggs, fully cooked local fish such as usipa, chambo or matemba, seasonal banana, pawpaw, mango, guava, oranges, pumpkin, okra, and locally available leafy greens such as bonongwe, pumpkin leaves, cassava leaves and rape (cook thoroughly). Do not assume salmon, quinoa, imported berries, chia, or other specialty foods are accessible. Offer simple substitutions when an ingredient may not be available.
Dietary preference: ${mealPreference || 'Balanced local meals'}
Other meal needs, foods available at home, or discomforts: ${mealConcerns || 'None provided'}. Respect foods she says she cannot eat or does not have.
The mother's stated craving today: ${mealCravings || 'No specific craving provided'}. If it is vague (for example "something sweet"), give concrete choices using familiar local foods rather than asking her to name a specific dish. Make at least one meal idea respond to the craving.
Known allergies: ${patientAllergies.length ? patientAllergies.join(', ') : 'None recorded'}. Do not include these foods or suggest them as substitutions.
Known medical conditions: ${patientConditions.length ? patientConditions.join(', ') : 'None recorded'}. Do not diagnose or prescribe. Avoid claiming a universal calorie target or guaranteed amniotic-fluid effect. For non-food cravings such as soil, clay, or chalk, advise the mother to tell her healthcare provider and do not suggest eating them.

Return structured JSON with keyNutrients, cautionFoods, and 3 practical mealInspirations for breakfast, lunch, and supper. Include preparation that is safe in pregnancy and make each idea actionable using everyday local ingredients.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            keyNutrients: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  purpose: { type: Type.STRING },
                  sources: { type: Type.STRING },
                },
                required: ['name', 'purpose', 'sources']
              }
            },
            cautionFoods: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            mealInspirations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  meal: { type: Type.STRING },
                  idea: { type: Type.STRING }
                },
                required: ['meal', 'idea']
              }
            }
          },
          required: ['keyNutrients', 'cautionFoods', 'mealInspirations']
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({
      ...parsed,
      cravingSuggestions: getMalawiCravingSuggestions(
        mealCravings,
        patientAllergies,
        mealPreference,
        mealConcerns
      ),
    });
  } catch (err: any) {
    console.error('Nutrition error:', err);
    return res.status(500).json({ error: 'Failed to generate nutrition advice' });
  }
});

app.use('/api', proxyToFastApi);

// Production or Dev Vite Serving
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, () => {
    console.log(`MAMA+ full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
