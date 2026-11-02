import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { AiKnowledgeRule, AiAuditLog } from '../../types';
import {
  Sparkles,
  ShieldCheck,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Sliders,
  Database,
  Search,
  BookOpen,
  Filter
} from 'lucide-react';

export const AiKnowledgeModule: React.FC = () => {
  const {
    aiKnowledgeRules,
    toggleKnowledgeRule,
    addKnowledgeRule,
    aiAuditLogs,
    flagAuditLog
  } = useMaternalCare();

  const [activeTab, setActiveTab] = useState<'rules' | 'audit_logs'>('rules');
  const [showAddRuleModal, setShowAddRuleModal] = useState<boolean>(false);

  // New Rule Form State
  const [ruleTitle, setRuleTitle] = useState<string>('');
  const [ruleCategory, setRuleCategory] = useState<AiKnowledgeRule['category']>('clinical_protocol');
  const [ruleGuideline, setRuleGuideline] = useState<string>('');
  const [ruleEvidence, setRuleEvidence] = useState<string>('WHO IMPAC Protocol 2024');
  const [ruleRedFlag, setRuleRedFlag] = useState<boolean>(false);

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleTitle.trim() || !ruleGuideline.trim()) return;

    addKnowledgeRule({
      title: ruleTitle.trim(),
      category: ruleCategory,
      guideline: ruleGuideline.trim(),
      evidenceSource: ruleEvidence.trim(),
      isActive: true,
      isRedFlagTrigger: ruleRedFlag,
    });

    setShowAddRuleModal(false);
    setRuleTitle('');
    setRuleGuideline('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-ink-100 text-ink-700">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900">
              AI Knowledge & Clinical Response Governance
            </h2>
            <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full border border-ink-200">
              Module 5
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Manage evidence guidelines fed to the Gemini AI model and audit mother-AI interactions for non-diagnostic safety
          </p>
        </div>

        <button
          onClick={() => setShowAddRuleModal(true)}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs sm:text-sm font-semibold shadow-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Clinical AI Rule</span>
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex border-b border-ink-200 bg-white px-6 pt-3 rounded-t-xl">
        <button
          onClick={() => setActiveTab('rules')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'rules'
              ? 'border-ink-800 text-ink-900'
              : 'border-transparent text-ink-500 hover:text-ink-800'
          }`}
        >
          Knowledge Directives & Guardrails ({aiKnowledgeRules.length})
        </button>
        <button
          onClick={() => setActiveTab('audit_logs')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'audit_logs'
              ? 'border-ink-800 text-ink-900'
              : 'border-transparent text-ink-500 hover:text-ink-800'
          }`}
        >
          Real-Time AI Response Audit Feed ({aiAuditLogs.length})
        </button>
      </div>

      {/* TAB 1: KNOWLEDGE RULES */}
      {activeTab === 'rules' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {aiKnowledgeRules.map((rule) => (
              <div
                key={rule.id}
                className={`bg-white rounded-xl border p-5 shadow-sm space-y-3 transition-colors ${
                  rule.isActive ? 'border-ink-200' : 'border-ink-200 opacity-60 bg-ink-50/50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-ink-600 bg-ink-100 px-2 py-0.5 rounded-md">
                      {rule.category.replace('_', ' ')}
                    </span>
                    <h3 className="font-extrabold text-ink-900 text-sm mt-1">{rule.title}</h3>
                  </div>

                  <button
                    onClick={() => toggleKnowledgeRule(rule.id)}
                    className={`px-3 py-1 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                      rule.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-ink-100 text-ink-600 border-ink-200'
                    }`}
                  >
                    {rule.isActive ? 'Active Directive' : 'Disabled'}
                  </button>
                </div>

                <p className="text-xs text-ink-700 leading-relaxed bg-ink-50 p-3 rounded-lg border border-ink-200/70">
                  "{rule.guideline}"
                </p>

                <div className="flex items-center justify-between text-[11px] text-ink-500 pt-1">
                  <span>Source: <strong className="text-ink-800">{rule.evidenceSource}</strong></span>
                  {rule.isRedFlagTrigger && (
                    <span className="text-brand-700 font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Triggers Red Flag Alert
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: AUDIT LOGS */}
      {activeTab === 'audit_logs' && (
        <div className="bg-white rounded-xl border border-ink-200 overflow-hidden shadow-sm">
          <div className="p-4 bg-ink-50 border-b border-ink-200 flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-700 uppercase tracking-wider">
              Safety Verification: 100% Non-Diagnostic Compliance Required
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Zero Clinical Violations
            </span>
          </div>

          <div className="divide-y divide-ink-200/70">
            {aiAuditLogs.map((log) => (
              <div key={log.id} className="p-5 hover:bg-ink-50/60 transition-colors space-y-2 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-semibold text-ink-900 text-sm">
                      {log.motherName} (Gestation Week {log.gestationWeek})
                    </span>
                    <p className="text-[11px] text-ink-400">{log.timestamp}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                      log.status === 'safe'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : log.status === 'flagged'
                        ? 'bg-brand-50 text-brand-700 border-brand-200'
                        : 'bg-ink-100 text-ink-700 border-ink-200'
                    }`}>
                      {log.status.toUpperCase()}
                    </span>
                    <span className="text-ink-500 text-[11px] font-mono tabular-nums">
                      Compliance: {log.nonDiagnosticScore}%
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-ink-50 rounded-lg border border-ink-200/70">
                  <span className="text-[10px] font-bold uppercase text-ink-400 block mb-0.5">Mother's Query</span>
                  <p className="text-ink-800 font-medium">"{log.prompt}"</p>
                </div>

                <div className="p-3 bg-white rounded-lg border border-ink-200/70">
                  <span className="text-[10px] font-bold uppercase text-ink-500 block mb-0.5">AI Companion Response Summary</span>
                  <p className="text-ink-700 leading-relaxed">{log.aiResponseSummary}</p>
                </div>

                <div className="flex items-center justify-between pt-1">
                  {log.redFlagDetected ? (
                    <span className="text-brand-700 font-bold flex items-center gap-1 text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Danger Sign Detected & Triaged to Nurse
                    </span>
                  ) : (
                    <span className="text-emerald-700 font-semibold flex items-center gap-1 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Evidence-based wellness information
                    </span>
                  )}

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => flagAuditLog(log.id, 'safe')}
                      className="px-2.5 py-1 bg-white border border-ink-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 text-ink-700 rounded-lg text-[10px] font-semibold"
                    >
                      Verify Safe
                    </button>
                    <button
                      onClick={() => flagAuditLog(log.id, 'reviewed')}
                      className="px-2.5 py-1 bg-white border border-ink-200 hover:bg-ink-50 text-ink-700 rounded-lg text-[10px] font-semibold"
                    >
                      Archive Log
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Rule Modal */}
      {showAddRuleModal && (
        <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-ink-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-ink-900">Add Clinical AI Directive</h3>
              <button onClick={() => setShowAddRuleModal(false)} className="text-ink-400 hover:text-ink-600 text-xl font-bold cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleAddRule} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-ink-700 mb-1">Rule Directive Title</label>
                <input
                  type="text"
                  placeholder="e.g. Third Trimester Preeclampsia Screening"
                  value={ruleTitle}
                  onChange={(e) => setRuleTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Directive Category</label>
                <select
                  value={ruleCategory}
                  onChange={(e) => setRuleCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                >
                  <option value="clinical_protocol">Clinical Obstetric Protocol</option>
                  <option value="danger_sign">Danger Sign Recognition</option>
                  <option value="non_diagnostic">Non-Diagnostic Safety Guardrail</option>
                  <option value="nutrition">Nutrition & Micronutrients</option>
                  <option value="who_guideline">WHO / FIGO Guideline</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Instruction Guideline</label>
                <textarea
                  rows={3}
                  value={ruleGuideline}
                  onChange={(e) => setRuleGuideline(e.target.value)}
                  placeholder="Exact prompt instruction the AI model must adhere to..."
                  required
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Evidence Source</label>
                <input
                  type="text"
                  value={ruleEvidence}
                  onChange={(e) => setRuleEvidence(e.target.value)}
                  placeholder="e.g. WHO Guidelines on Maternal and Newborn Health"
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="flagCheckbox"
                  checked={ruleRedFlag}
                  onChange={(e) => setRuleRedFlag(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <label htmlFor="flagCheckbox" className="text-xs text-ink-700 font-semibold cursor-pointer">
                  Instruct AI to immediately trigger Nurse Triage Alert when detected
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddRuleModal(false)}
                  className="px-4 py-2 bg-white text-ink-700 border border-ink-200 hover:bg-ink-50 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold text-xs shadow-sm cursor-pointer"
                >
                  Deploy Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
