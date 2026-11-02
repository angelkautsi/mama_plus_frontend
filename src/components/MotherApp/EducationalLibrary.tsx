import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { EducationalArticle } from '../../types';
import {
  BookOpen,
  AlertTriangle,
  Heart,
  Baby,
  ShieldCheck,
  Clock,
  Sparkles,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2
} from 'lucide-react';

export const EducationalLibrary: React.FC = () => {
  const { articles } = useMaternalCare();
  const [selectedArticle, setSelectedArticle] = useState<EducationalArticle | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Guides' },
    { id: 'danger_signs', label: 'Danger Signs (Red Flags)' },
    { id: 'nutrition', label: 'Maternal Nutrition' },
    { id: 'postpartum_9months', label: 'First 9 Months Postnatal' },
    { id: 'labor_prep', label: 'Labor & Birth Prep' }
  ];

  const filteredArticles = filterCategory === 'all'
    ? articles
    : articles.filter(a => a.category === filterCategory);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-ink-100 text-ink-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-ink-900">
                Maternal Health Educational Library
              </h1>
              <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full">
                Evidence-Based
              </span>
            </div>
            <p className="text-xs text-ink-500">
              Curated clinical resources grounded in WHO and FIGO maternal and infant guidelines
            </p>
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="flex gap-2 overflow-x-auto pt-5 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                filterCategory === cat.id
                  ? 'bg-ink-900 text-white shadow-sm'
                  : 'bg-ink-100 text-ink-600 hover:bg-ink-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Postpartum 9 Months Continuum Highlight Banner */}
      <div className="bg-ink-900 text-white rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-white border border-white/20">
              <Baby className="w-3.5 h-3.5 text-ink-300" />
              MAMA+ Vision: The First 9 Months Beyond Delivery
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">
              Continuity of Care into the 4th Trimester
            </h2>
            <p className="text-xs sm:text-sm text-ink-200 max-w-2xl leading-relaxed">
              50% of maternal complications and significant newborn risks occur during the postpartum period. MAMA+ provides maternal pelvic floor recovery, postpartum depression screening, breastfeeding guidance, and infant immunization tracking through the entire first 9 months of life.
            </p>
          </div>

          <button
            onClick={() => setSelectedArticle(articles.find(a => a.category === 'postpartum_9months') || articles[0])}
            className="shrink-0 px-5 py-3 bg-white text-ink-900 hover:bg-ink-50 font-bold text-xs rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5"
          >
            <span>Explore 9-Month Roadmap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredArticles.map((art) => (
          <div
            key={art.id}
            onClick={() => setSelectedArticle(art)}
            className={`bg-white rounded-2xl border p-6 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group ${
              art.dangerSign
                ? 'border-brand-200 hover:border-brand-400'
                : 'border-ink-200 hover:border-ink-400'
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  art.dangerSign
                    ? 'bg-brand-100 text-brand-800 flex items-center gap-1'
                    : 'bg-ink-100 text-ink-700'
                }`}>
                  {art.dangerSign && <AlertTriangle className="w-3 h-3 text-brand-600" />}
                  {art.category.replace('_', ' ')}
                </span>
                <span className="text-[11px] text-ink-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {art.readTime}
                </span>
              </div>

              <h3 className="font-bold text-base text-ink-900 group-hover:text-brand-700 transition-colors">
                {art.title}
              </h3>

              <p className="text-xs text-ink-600 leading-relaxed line-clamp-3">
                {art.summary}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-ink-100 flex items-center justify-between text-xs">
              <span className="text-[11px] text-ink-400 font-medium truncate max-w-[220px]">
                {art.evidenceSource}
              </span>
              <span className="font-bold text-brand-700 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                <span>Read Full Article</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Full Article Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-lg border border-ink-200 space-y-5 animate-in fade-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  selectedArticle.dangerSign
                    ? 'bg-brand-100 text-brand-800'
                    : 'bg-ink-100 text-ink-700'
                }`}>
                  {selectedArticle.category.replace('_', ' ')}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-ink-900 mt-2">
                  {selectedArticle.title}
                </h2>
                <p className="text-xs text-ink-400 mt-1">
                  Evidence Citation: {selectedArticle.evidenceSource}
                </p>
              </div>

              <button
                onClick={() => setSelectedArticle(null)}
                className="text-ink-400 hover:text-ink-600 text-2xl font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Key Takeaways Card */}
            <div className="bg-ink-50 rounded-lg p-4 border border-ink-200 space-y-2">
              <span className="text-[11px] font-semibold text-ink-500 uppercase tracking-wider flex items-center gap-1.5">
                <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                Key Clinical Takeaways
              </span>
              <ul className="space-y-1 text-xs text-ink-700">
                {selectedArticle.keyTakeaways.map((takeaway, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{takeaway}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Article Content Paragraphs */}
            <div className="space-y-3 text-xs sm:text-sm text-ink-700 leading-relaxed">
              {selectedArticle.content.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="pt-4 border-t border-ink-100 flex items-center justify-between">
              <span className="text-xs text-ink-400">
                Reviewed by MAMA+ Clinical Advisory Council
              </span>
              <button
                onClick={() => setSelectedArticle(null)}
                className="px-5 py-2 bg-ink-900 hover:bg-ink-800 text-white text-xs font-semibold rounded-lg"
              >
                Done Reading
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
