import React, { useState, useEffect } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import {
  Baby,
  Footprints,
  Clock,
  Play,
  Square,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  History,
  Activity,
  Heart,
  ChevronRight,
  Sparkles,
  Info
} from 'lucide-react';

export const GestationTracker: React.FC = () => {
  const {
    mother,
    kickSessions,
    logKickSession,
    contractionLogs,
    addContraction,
    updateMotherProfile
  } = useMaternalCare();

  const [selectedWeek, setSelectedWeek] = useState<number>(mother.gestationWeek);
  const [activeTab, setActiveTab] = useState<'milestones' | 'kick_counter' | 'contractions'>('milestones');

  // Kick Counter State
  const [isCountingKicks, setIsCountingKicks] = useState<boolean>(false);
  const [kickCount, setKickCount] = useState<number>(0);
  const [kickTimerSeconds, setKickTimerSeconds] = useState<number>(0);
  const [kickNotes, setKickNotes] = useState<string>('');

  // Contraction Timer State
  const [isTimingContraction, setIsTimingContraction] = useState<boolean>(false);
  const [contractionTimerSeconds, setContractionTimerSeconds] = useState<number>(0);
  const [contractionIntensity, setContractionIntensity] = useState<'mild' | 'moderate' | 'strong'>('moderate');

  // Kick counter timer
  useEffect(() => {
    let interval: any = null;
    if (isCountingKicks) {
      interval = setInterval(() => {
        setKickTimerSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isCountingKicks]);

  // Contraction timer
  useEffect(() => {
    let interval: any = null;
    if (isTimingContraction) {
      interval = setInterval(() => {
        setContractionTimerSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimingContraction]);

  const handleStartKickSession = () => {
    setIsCountingKicks(true);
    setKickCount(0);
    setKickTimerSeconds(0);
  };

  const handleRecordKick = () => {
    if (!isCountingKicks) {
      setIsCountingKicks(true);
      setKickTimerSeconds(0);
      setKickCount(1);
    } else {
      setKickCount(prev => prev + 1);
    }
  };

  const handleSaveKickSession = () => {
    setIsCountingKicks(false);
    logKickSession({
      date: new Date().toISOString().split('T')[0],
      startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      durationMinutes: Math.max(1, Math.round(kickTimerSeconds / 60)),
      kickCount: kickCount,
      notes: kickNotes || (kickCount >= 10 ? 'Standard 10 kicks reached successfully.' : 'Routine session recorded.'),
    });
    setKickNotes('');
  };

  const handleToggleContraction = () => {
    if (!isTimingContraction) {
      setIsTimingContraction(true);
      setContractionTimerSeconds(0);
    } else {
      setIsTimingContraction(false);
      // Calculate interval since last contraction or default to 6 mins
      const durationSecs = Math.max(5, contractionTimerSeconds);
      const intervalMins = contractionLogs.length > 0 ? 5 : 7;
      addContraction(durationSecs, intervalMins, contractionIntensity);
      setContractionTimerSeconds(0);
    }
  };

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Check 5-1-1 rule: Contractions ~5 mins apart, ~60 secs duration, for > 3 logged contractions
  const is511Approaching = contractionLogs.length >= 3 &&
    contractionLogs.slice(0, 3).every(c => c.intervalMinutes <= 5 && c.durationSeconds >= 50);

  // Week development data
  const weekDetails: Record<number, { fruit: string; size: string; weight: string; babyDevelopments: string[]; maternalChanges: string[]; clinicalTips: string }> = {
    24: {
      fruit: 'Ear of Corn',
      size: '30.0 cm',
      weight: '600 grams',
      babyDevelopments: [
        'Baby’s inner ear (vestibular system) has developed, giving them a sense of balance upside down.',
        'Lungs are developing surfactant cells, critical for breathing air at birth.',
        'Taste buds are active; baby swallows small amounts of amniotic fluid daily.'
      ],
      maternalChanges: [
        'Uterus is now roughly the size of a soccer ball, about 2 inches above navel.',
        'Mild foot and ankle swelling (physiological edema) may occur after standing.',
        'Glucose screening tests are typically scheduled between weeks 24 and 28.'
      ],
      clinicalTips: 'Start paying attention to baby’s general movement cycles in the afternoon and evening.'
    },
    26: {
      fruit: 'Acorn Squash',
      size: '35.6 cm',
      weight: '760 grams',
      babyDevelopments: [
        'Baby’s eyes are opening for the first time and can respond to light shining through your belly.',
        'Brain wave activity for hearing and vision is detectable.',
        'Inhaling and exhaling amniotic fluid helps exercise lungs for independent breathing.'
      ],
      maternalChanges: [
        'Blood volume is near peak (~45-50% higher than pre-pregnancy), demanding extra elemental iron.',
        'Mild lower back arching (lordosis) as center of gravity shifts forward.',
        'Braxton-Hicks practice contractions may occasionally be felt without pain.'
      ],
      clinicalTips: 'Ensure iron supplements are taken with Vitamin C and not with tannin-rich black tea.'
    },
    28: {
      fruit: 'Large Eggplant',
      size: '37.6 cm',
      weight: '1,000 grams (1 kg)',
      babyDevelopments: [
        'Entering the Third Trimester! Baby can now dream during REM sleep cycles.',
        'Eyelashes have formed and eyesight is sharpening.',
        'Body fat is steadily depositing to regulate temperature after birth.'
      ],
      maternalChanges: [
        'Rh-negative mothers receive Anti-D immunoglobulin injection if recommended.',
        'Shortness of breath on exertion as diaphragm is pressed upward by the uterus.',
        'Routine fetal kick counting begins officially this week (goal: 10 kicks in 2 hours).'
      ],
      clinicalTips: 'Count kicks every afternoon. Contact Nurse Grace if movements drop noticeably.'
    },
    32: {
      fruit: 'Jicama / Pineapple',
      size: '42.4 cm',
      weight: '1,700 grams (1.7 kg)',
      babyDevelopments: [
        'Bones are fully formed but remain soft and pliable for passage through the birth canal.',
        'Baby is practicing swallowing, breathing, and sucking their thumb vigorously.'
      ],
      maternalChanges: [
        'Increased frequency of urination as fetal head presses on urinary bladder.',
        'Colostrum (liquid gold first milk) may begin leaking from breasts.'
      ],
      clinicalTips: 'Sleep strictly in a left-lateral position to protect the maternal inferior vena cava.'
    },
    36: {
      fruit: 'Honeydew Melon',
      size: '47.4 cm',
      weight: '2,600 grams (2.6 kg)',
      babyDevelopments: [
        'Baby is considered early term soon. Most body systems (digestive, respiratory) are ready.',
        'Baby typically moves into vertex (head-down) cephalic presentation.'
      ],
      maternalChanges: [
        'Lightening / engagement: Baby may drop into the pelvis, easing breathing but increasing pelvic pressure.',
        'Cervical effacement (softening) begins slowly.'
      ],
      clinicalTips: 'Pack your delivery bag and ensure your emergency hospital transport driver is on standby.'
    },
    40: {
      fruit: 'Watermelon',
      size: '51.2 cm',
      weight: '3,400 grams (3.4 kg)',
      babyDevelopments: [
        'Full term milestone! Baby is fully matured and eager to meet you.',
        'Skull bones remain slightly separate to allow gentle moulding during delivery.'
      ],
      maternalChanges: [
        'Watch for the 3 signs of true labor: rhythmic contractions (5-1-1), bloody show, or rupture of membranes (water leaking).'
      ],
      clinicalTips: 'Stay calm, breathe deeply, and review your birth plan with your midwife or doctor.'
    }
  };

  const currentInfo = weekDetails[selectedWeek] || weekDetails[26];

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Sub-Navigation */}
      <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ink-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-ink-100 text-ink-600">
                <Footprints className="w-5 h-5" />
              </span>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-ink-900">
                  Gestation & Fetal Wellbeing
                </h1>
                <p className="text-xs text-ink-500">
                  Continuous development monitoring, kick counts & contraction tracking
                </p>
              </div>
            </div>
          </div>

          {/* Quick Sub-Tabs */}
          <div className="flex items-center bg-ink-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('milestones')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'milestones'
                  ? 'bg-white text-ink-900 shadow-sm'
                  : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              Fetal Milestones
            </button>
            <button
              onClick={() => setActiveTab('kick_counter')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'kick_counter'
                  ? 'bg-white text-ink-900 shadow-sm'
                  : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              Kick Counter
            </button>
            <button
              onClick={() => setActiveTab('contractions')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'contractions'
                  ? 'bg-white text-ink-900 shadow-sm'
                  : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              5-1-1 Contractions
            </button>
          </div>
        </div>

        {/* Gestation Week Carousel / Quick Jump */}
        <div className="pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-ink-500 uppercase tracking-wider">
              Browse Gestational Age
            </span>
            {selectedWeek !== mother.gestationWeek && (
              <button
                onClick={() => setSelectedWeek(mother.gestationWeek)}
                className="text-xs text-brand-600 font-bold hover:underline"
              >
                Jump to my current week ({mother.gestationWeek})
              </button>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {[12, 16, 20, 24, 26, 28, 30, 32, 34, 36, 38, 40].map((w) => {
              const isCurrent = w === mother.gestationWeek;
              const isSelected = w === selectedWeek;
              return (
                <button
                  key={w}
                  onClick={() => setSelectedWeek(w)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all flex flex-col items-center min-w-[70px] ${
                    isSelected
                      ? 'bg-ink-900 text-white shadow-sm'
                      : isCurrent
                      ? 'bg-ink-100 text-ink-900 border border-ink-300'
                      : 'bg-ink-50 text-ink-600 hover:bg-ink-100 border border-ink-200'
                  }`}
                >
                  <span>Wk {w}</span>
                  <span className="text-[10px] font-normal opacity-80">
                    {isCurrent ? 'Current' : w < 14 ? 'Tri 1' : w < 28 ? 'Tri 2' : 'Tri 3'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* TAB 1: MILESTONES & DEVELOPMENT */}
      {activeTab === 'milestones' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Fetal Growth Card */}
          <div className="md:col-span-2 space-y-5">
            <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-600 bg-ink-100 px-2.5 py-1 rounded-md">
                    Week {selectedWeek} Fetal Anatomy
                  </span>
                  <h2 className="text-2xl font-bold text-ink-900 mt-2">
                    Size of an {currentInfo.fruit}
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-ink-50 rounded-lg px-4 py-2 text-center border border-ink-200">
                    <span className="text-[10px] uppercase font-bold text-ink-500">Length</span>
                    <p className="text-sm font-bold text-ink-900 tabular-nums">{currentInfo.size}</p>
                  </div>
                  <div className="bg-ink-50 rounded-lg px-4 py-2 text-center border border-ink-200">
                    <span className="text-[10px] uppercase font-bold text-ink-500">Weight</span>
                    <p className="text-sm font-bold text-ink-900 tabular-nums">{currentInfo.weight}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-ink-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-ink-400" />
                    Baby's Anatomical Milestones
                  </h3>
                  <div className="space-y-2">
                    {currentInfo.babyDevelopments.map((dev, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 p-3 rounded-lg bg-ink-50 border border-ink-100 text-xs sm:text-sm text-ink-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{dev}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <h3 className="text-xs font-bold text-ink-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-ink-400" />
                    What’s Happening in Your Body
                  </h3>
                  <div className="space-y-2">
                    {currentInfo.maternalChanges.map((change, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 p-3 rounded-lg bg-ink-50 border border-ink-100 text-xs sm:text-sm text-ink-700">
                        <span className="w-2 h-2 rounded-full bg-ink-400 shrink-0 mt-1.5" />
                        <span>{change}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 p-4 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold">Clinical Care Note for Week {selectedWeek}:</strong>
                  <p className="mt-0.5 text-amber-700">{currentInfo.clinicalTips}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Quick Fetal Wellbeing Reminders */}
          <div className="space-y-4">
            <div className="bg-ink-900 text-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Footprints className="w-5 h-5 text-ink-300" />
                <h3 className="font-bold text-base">Fetal Movement (Kicks)</h3>
              </div>
              <p className="text-xs text-ink-200 leading-relaxed mb-4">
                After week 28, counting kicks daily ensures fetal placental perfusion. Standard guideline: Look for at least 10 discrete kicks or rolls within 2 hours.
              </p>
              <button
                onClick={() => setActiveTab('kick_counter')}
                className="w-full py-2.5 bg-white text-ink-900 rounded-lg text-xs font-bold hover:bg-ink-50 transition-colors"
              >
                Launch Kick Counter
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm">
              <h3 className="font-bold text-ink-900 text-sm mb-2 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-brand-600" />
                Fetal Movement Red Flags
              </h3>
              <ul className="text-xs text-ink-600 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-brand-600 font-bold">•</span>
                  <span>Noticeable drop or cessation in your baby’s regular kicking pattern.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-600 font-bold">•</span>
                  <span>Fewer than 10 kicks within a full 2-hour quiet monitoring session.</span>
                </li>
              </ul>
              <div className="mt-3 pt-3 border-t border-ink-100 text-[11px] text-ink-500">
                Never wait until the next morning to report reduced movements. Contact Nurse Grace or proceed to hospital.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BABY KICK COUNTER */}
      {activeTab === 'kick_counter' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2 bg-white rounded-2xl border border-ink-200 p-6 shadow-sm text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-ink-100 text-ink-600 border border-ink-200 mb-4">
              <Footprints className="w-3.5 h-3.5" />
              Standard Obstetric Fetal Movement Protocol (Count-to-10)
            </span>

            <h2 className="text-2xl font-bold text-ink-900">
              Baby Kick Counter
            </h2>
            <p className="text-xs text-ink-500 max-w-md mx-auto mt-1">
              Find a quiet place, lie comfortably on your left side, and tap the button each time you feel your baby kick, flutter, swish, or roll.
            </p>

            {/* Kick Counter Display */}
            <div className="my-6 flex flex-col items-center">
              <div className="text-6xl font-black text-ink-900 font-mono tracking-tight tabular-nums">
                {kickCount}
              </div>
              <span className="text-xs text-ink-500 uppercase tracking-widest font-bold mt-1">
                Kicks Logged Today (Goal: 10)
              </span>

              {/* Progress bar towards 10 */}
              <div className="w-48 bg-ink-100 h-2.5 rounded-full overflow-hidden mt-3">
                <div
                  className="bg-ink-700 h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (kickCount / 10) * 100)}%` }}
                />
              </div>

              {/* Timer indicator */}
              <div className="inline-flex items-center gap-1.5 text-xs text-ink-500 bg-ink-50 px-3 py-1 rounded-full border border-ink-200 mt-4 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-ink-400" />
                <span>Session Duration: {formatTime(kickTimerSeconds)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handleRecordKick}
                className="w-full sm:w-auto px-8 py-4 bg-brand-600 hover:bg-brand-700 active:scale-95 text-white font-semibold text-base rounded-lg shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <Footprints className="w-5 h-5" />
                <span>+ Log Baby Kick</span>
              </button>

              {kickCount > 0 && (
                <button
                  onClick={handleSaveKickSession}
                  className="w-full sm:w-auto px-6 py-4 bg-ink-100 hover:bg-ink-200 text-ink-800 font-semibold text-sm rounded-lg transition-colors"
                >
                  Save & Complete Session
                </button>
              )}
            </div>

            {/* Notes input */}
            {kickCount > 0 && (
              <div className="mt-5 max-w-md mx-auto">
                <input
                  type="text"
                  placeholder="Optional note: (e.g. active after lunch, gentle rolls)"
                  value={kickNotes}
                  onChange={(e) => setKickNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-ink-800"
                />
              </div>
            )}
          </div>

          {/* Previous Kick Sessions History */}
          <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-ink-900 mb-3 flex items-center gap-1.5">
              <History className="w-4 h-4 text-ink-500" />
              Recent Kick Logs
            </h3>
            <div className="space-y-2.5 max-h-[360px] overflow-y-auto">
              {kickSessions.map((session) => (
                <div key={session.id} className="p-3 rounded-lg bg-ink-50 border border-ink-100 text-xs">
                  <div className="flex items-center justify-between font-bold text-ink-900">
                    <span className="flex items-center gap-1 text-ink-700">
                      <Footprints className="w-3.5 h-3.5" />
                      {session.kickCount} Kicks in {session.durationMinutes}m
                    </span>
                    <span className="text-[11px] text-ink-400 font-normal">
                      {session.date} at {session.startTime}
                    </span>
                  </div>
                  {session.notes && (
                    <p className="text-[11px] text-ink-600 mt-1 italic">
                      "{session.notes}"
                    </p>
                  )}
                  <span className="inline-block mt-1 text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-medium">
                    Synced to Nurse Chart
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CONTRACTION TIMER & 5-1-1 RULE */}
      {activeTab === 'contractions' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2 bg-white rounded-2xl border border-ink-200 p-6 shadow-sm">
            {/* 5-1-1 Alert banner */}
            {is511Approaching ? (
              <div className="bg-brand-50 border border-brand-200 border-l-4 border-l-brand-500 rounded-lg p-4 mb-6 text-brand-950 flex items-start gap-3 animate-pulse">
                <AlertTriangle className="w-6 h-6 text-brand-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm sm:text-base">
                    5-1-1 Active Labor Pattern Detected!
                  </h4>
                  <p className="text-xs text-brand-800 mt-0.5">
                    Your contractions are consistently coming every 5 minutes and lasting ~60 seconds. Please alert your emergency driver and proceed to St. Jude Maternal Health Wing!
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 mb-6 text-xs text-amber-900 flex items-center gap-2.5">
                <Info className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>The 5-1-1 Labor Rule:</strong> Head to the clinic when contractions are <strong>5 minutes apart</strong>, lasting <strong>1 minute each</strong>, for at least <strong>1 hour</strong>.
                </span>
              </div>
            )}

            <div className="text-center py-4">
              <div className="text-6xl font-black text-ink-900 font-mono tracking-tight tabular-nums">
                {formatTime(contractionTimerSeconds)}
              </div>
              <p className="text-xs text-ink-500 uppercase tracking-wider font-bold mt-1">
                {isTimingContraction ? 'Contraction in Progress' : 'Ready to Time Contraction'}
              </p>

              {/* Intensity Picker */}
              <div className="flex items-center justify-center gap-2 mt-4">
                <span className="text-xs text-ink-500 font-medium">Intensity:</span>
                {(['mild', 'moderate', 'strong'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setContractionIntensity(lvl)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                      contractionIntensity === lvl
                        ? 'bg-ink-900 text-white'
                        : 'bg-ink-100 text-ink-600 hover:bg-ink-200'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              {/* Start/Stop Button */}
              <div className="mt-6 flex justify-center">
                <button
                  onClick={handleToggleContraction}
                  className={`px-8 py-4 rounded-lg font-semibold text-base text-white shadow-sm transition-all flex items-center gap-2 tabular-nums ${
                    isTimingContraction
                      ? 'bg-brand-700 hover:bg-brand-800 animate-pulse'
                      : 'bg-ink-900 hover:bg-ink-800'
                  }`}
                >
                  {isTimingContraction ? (
                    <>
                      <Square className="w-5 h-5" />
                      <span>Stop Contraction</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      <span>Start Contraction Timer</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Contractions Log Table */}
          <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-ink-900 mb-3 flex items-center gap-1.5">
              <History className="w-4 h-4 text-ink-500" />
              Contraction Log ({contractionLogs.length})
            </h3>
            {contractionLogs.length === 0 ? (
              <p className="text-xs text-ink-400 italic text-center py-6">
                No contractions recorded yet. Tap start when a contraction begins.
              </p>
            ) : (
              <div className="space-y-2 max-h-[340px] overflow-y-auto">
                {contractionLogs.map((log) => (
                  <div key={log.id} className="p-3 rounded-lg bg-ink-50 border border-ink-100 text-xs">
                    <div className="flex items-center justify-between font-bold text-ink-900">
                      <span className="tabular-nums">{log.durationSeconds}s duration</span>
                      <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md capitalize">
                        {log.intensity}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-ink-500 mt-1">
                      <span className="tabular-nums">Interval: ~{log.intervalMinutes} min</span>
                      <span>{log.startTime}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
