import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DEFAULT_BACKEND_URL = process.env.NODE_ENV === 'production'
  ? 'https://mama-plus-be.onrender.com'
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

// 1. Maternal AI Guide Conversation API
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message, context, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!ai) {
      // Safe fallback if key is unconfigured
      return res.json({
        reply: `Thank you for sharing, mama. At Week ${context?.gestationWeek || 20}, your body is doing incredible work nurturing your baby. Please remember that while I can provide evidence-based guidance, I don't diagnose medical conditions. If you are experiencing concerning symptoms like severe headaches, vision changes, or bleeding, please contact your nurse immediately. How else can I support your wellness today?`,
        suggestedQuestions: [
          'What are normal sensations at this week?',
          'How can I improve my hydration and iron intake?',
          'What questions should I ask my nurse at my next ANC visit?'
        ],
        urgency: 'routine'
      });
    }

    const systemInstruction = `You are MAMA+ AI Guide, a warm, evidence-based, compassionate maternal care companion.
You support pregnant women (weeks 1 to 40) and new mothers in the first 9 months postpartum.
MAMA+ CORE PRINCIPLES & SAFETY RULES:
1. NEVER diagnose conditions, predict complications with certainty, or prescribe prescription medications.
2. Provide reassuring, WHO & FIGO aligned evidence-based health guidance.
3. RED FLAG DETECTION: If the user describes emergency symptoms (e.g., vaginal bleeding, severe abdominal pain, continuous leaking fluid, sudden extreme facial/hand swelling, blurred vision or flashes of light, severe unyielding headache, chest tightness, fever > 38.5°C, or sudden stop/drop in fetal movements after 24 weeks), you MUST:
   - Immediately and prominently instruct the mother to contact her nurse or go to the nearest healthcare facility without delay.
   - Set urgency to 'urgent' or 'emergency'.
4. Tone: Deeply supportive, empowering, calm, culturally aware, and conversational.
5. Always offer 2-3 specific, constructive questions the mother can ask her nurse or midwife during her next visit.
Current Mother Profile:
- Gestation: Week ${context?.gestationWeek ?? 'Unknown'} (Trimester ${context?.trimester ?? 2})
- Estimated Due Date: ${context?.dueDate ?? 'Not set'}
- Logged Symptoms: ${context?.recentSymptoms?.join(', ') || 'None recently'}
- Pre-existing/Monitored: ${context?.medicalConditions?.join(', ') || 'Standard monitoring'}
- Current Supplements/Meds: ${context?.currentMedications?.join(', ') || 'Prenatal vitamins'}`;

    const contents: any[] = [];
    if (Array.isArray(history) && history.length > 0) {
      for (const item of history.slice(-6)) {
        contents.push({
          role: item.role === 'model' ? 'model' : 'user',
          parts: [{ text: item.text || item.parts?.[0]?.text || '' }]
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || 'I am here to support you, mama. Please speak to your care nurse if you feel unwell.';

    // Check for urgent red flags in reply or message
    const isUrgent = /emergency|immediate|call your nurse|nearest hospital|danger sign|pre-eclampsia|bleeding/i.test(message + replyText);

    return res.json({
      reply: replyText,
      urgency: isUrgent ? 'urgent' : 'routine',
    });
  } catch (error: any) {
    console.error('Chat error:', error);
    return res.status(500).json({
      error: 'Failed to generate advice',
      message: 'Our AI companion is momentarily resting. If you are experiencing severe discomfort, please use the Emergency or Nurse Call button right now.'
    });
  }
});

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
  dietaryPreferences: string
) => {
  const craving = cravings.trim();
  const normalizedCraving = craving.toLowerCase();
  const allergyTerms = allergies.map(allergy => allergy.toLowerCase());
  const hasAllergy = (...foods: string[]) => allergyTerms.some(allergy =>
    foods.some(food => allergy.includes(food) || food.includes(allergy))
  );
  const proteinOptions = [
    { food: 'beans or pigeon peas', terms: ['bean', 'pea', 'legume'], plant: true },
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
  let cravingOption = `If you want a snack, have ${safeFruit}.`;

  if (/sweet|sugary|dessert|chocolate|cake/.test(normalizedCraving)) {
    cravingOption = `For a sweet craving, choose ${safeFruit}; seasonal mango is another option if safe for you. A small homemade treat made without your allergens can be an occasional option.`;
  } else if (/tangy|sour|citrus|lemon|orange/.test(normalizedCraving)) {
    cravingOption = `For a tangy craving, try ${hasAllergy('orange', 'citrus', 'lemon') ? 'a tangy seasonal fruit you know is safe for you' : 'seasonal guava or orange'}; a little lemon can add tang if it does not trigger heartburn.`;
  } else if (/spicy|hot|chilli|chili|pepper/.test(normalizedCraving)) {
    cravingOption = 'For a spicy craving, add a little chilli to a cooked relish made with foods that are safe for you, if you enjoy it and it does not worsen heartburn.';
  } else if (craving) {
    cravingOption = `For your craving (${craving}), choose a familiar, safely prepared local food that fits it; avoid anything that is not food, and tell your nurse if you crave soil, clay, or chalk.`;
  }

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
        mealPreference
      ));
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Generate personalized maternal nutrition guidance for Week ${gestationWeek || 24} (Trimester ${trimester || 2}).
The mother is in Malawi. Make all meal ideas realistic, affordable, and commonly available in Malawian markets and homes. Prefer local staples and produce such as nsima/maize, cassava, sweet potato, beans, pigeon peas, groundnuts, eggs, seasonal banana/pawpaw/mango/guava, and locally available leafy greens (fully cooked). Fully cook fish such as usipa; do not assume salmon, quinoa, imported berries, chia, or other specialty foods are accessible. Offer substitutions using familiar local foods.
Dietary preference: ${mealPreference || 'Balanced local meals'}
Other meal needs or discomforts: ${mealConcerns || 'None provided'}
The mother's stated craving today: ${mealCravings || 'No specific craving provided'}. If a craving is given (for example sweet, tangy, or spicy), incorporate a safe, practical local option that genuinely addresses it in one meal or snack suggestion; do not ignore or merely repeat the craving.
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
    return res.json(parsed);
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
