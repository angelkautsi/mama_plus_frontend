import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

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

// 3. Nutrition & Micronutrient Guide API
app.post('/api/nutrition', async (req: Request, res: Response) => {
  try {
    const { gestationWeek, trimester, dietaryPreferences, concerns } = req.body;

    if (!ai) {
      return res.json({
        keyNutrients: [
          { name: 'Elemental Iron & Folate', purpose: 'Supports expanding blood volume and fetal brain/spine neural tube health.', sources: 'Dark leafy greens, lentils, lean poultry, citrus fruits' },
          { name: 'Calcium & Vitamin D', purpose: 'Nourishes developing bones and maintains maternal dental/bone density.', sources: 'Fortified dairy/plant milk, sesame seeds, yogurt' },
          { name: 'Hydration Target', purpose: 'Amniotic fluid renewal and reduced urinary tract infection risk.', sources: '2.5 to 3 Litres of clean water daily' }
        ],
        cautionFoods: ['Unpasteurized cheeses', 'Raw or undercooked meats and eggs', 'High mercury fish (shark, swordfish)', 'Excessive caffeine (>200mg/day)'],
        mealInspirations: [
          { meal: 'Morning Wellness', idea: 'Oatmeal cooked with chia seeds, banana slices, and a dash of cinnamon with boiled egg.' },
          { meal: 'Nourishing Lunch', idea: 'Steamed greens, brown rice or ugali, and lentil stew with avocado slices.' },
          { meal: 'Gentle Dinner', idea: 'Light vegetable soup with soft sweet potatoes and grilled fish or tofu.' }
        ]
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Generate personalized maternal nutrition guidance for Week ${gestationWeek || 24} (Trimester ${trimester || 2}).
Dietary Preferences: ${dietaryPreferences || 'Balanced / Omni'}
Specific Needs / Discomforts: ${concerns || 'None reported'}

Return a structured JSON with keyNutrients, cautionFoods, and 3 simple, accessible meal ideas.`,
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
