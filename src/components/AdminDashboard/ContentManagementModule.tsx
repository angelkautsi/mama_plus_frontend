import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { EducationalArticle } from '../../types';
import {
  FileText,
  Plus,
  Trash2,
  Edit2,
  BookOpen,
  Apple,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export const ContentManagementModule: React.FC = () => {
  const {
    articles,
    addArticle,
    updateArticle,
    deleteArticle
  } = useMaternalCare();

  const [showAddArticleModal, setShowAddArticleModal] = useState<boolean>(false);
  const [editingArticle, setEditingArticle] = useState<EducationalArticle | null>(null);

  // Article Form State
  const [artTitle, setArtTitle] = useState<string>('');
  const [artCategory, setArtCategory] = useState<EducationalArticle['category']>('danger_signs');
  const [artReadTime, setArtReadTime] = useState<string>('3 min read');
  const [artSummary, setArtSummary] = useState<string>('');
  const [artContent, setArtContent] = useState<string>('');
  const [artEvidence, setArtEvidence] = useState<string>('WHO Maternal Guidelines 2024');
  const [artDanger, setArtDanger] = useState<boolean>(false);

  const handleCreateOrUpdateArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!artTitle.trim() || !artSummary.trim()) return;

    const contentParagraphs = artContent.split('\n').filter(p => p.trim());

    if (editingArticle) {
      updateArticle(editingArticle.id, {
        title: artTitle.trim(),
        category: artCategory,
        readTime: artReadTime,
        summary: artSummary.trim(),
        content: contentParagraphs.length > 0 ? contentParagraphs : [artSummary],
        evidenceSource: artEvidence.trim(),
        dangerSign: artDanger,
      });
      setEditingArticle(null);
    } else {
      addArticle({
        title: artTitle.trim(),
        category: artCategory,
        readTime: artReadTime,
        summary: artSummary.trim(),
        content: contentParagraphs.length > 0 ? contentParagraphs : [artSummary],
        keyTakeaways: ['Evidence-based maternal advice', 'Validated by clinical midwives'],
        evidenceSource: artEvidence.trim(),
        dangerSign: artDanger,
      });
    }

    setShowAddArticleModal(false);
    setArtTitle('');
    setArtSummary('');
    setArtContent('');
    setArtDanger(false);
  };

  const handleEditClick = (art: EducationalArticle) => {
    setEditingArticle(art);
    setArtTitle(art.title);
    setArtCategory(art.category);
    setArtReadTime(art.readTime);
    setArtSummary(art.summary);
    setArtContent(art.content.join('\n\n'));
    setArtEvidence(art.evidenceSource);
    setArtDanger(!!art.dangerSign);
    setShowAddArticleModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-ink-100 text-ink-700">
              <BookOpen className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900">
              System Content Management
            </h2>
            <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full border border-ink-200">
              Module 4
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Author, edit, and curate evidence-based educational materials, nutrition catalogs, and ANC clinical guidelines
          </p>
        </div>

        <button
          onClick={() => {
            setEditingArticle(null);
            setArtTitle('');
            setArtSummary('');
            setArtContent('');
            setShowAddArticleModal(true);
          }}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs sm:text-sm font-semibold shadow-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Publish New Maternal Material</span>
        </button>
      </div>

      {/* Articles Management Table */}
      <div className="bg-white rounded-xl border border-ink-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-ink-700">
            <thead className="bg-ink-50 border-b border-ink-200 text-[11px] uppercase tracking-wider font-semibold text-ink-500">
              <tr>
                <th className="py-3.5 px-4">Title & Description</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Evidence Source</th>
                <th className="py-3.5 px-4">Estimated Read</th>
                <th className="py-3.5 px-4">Danger Flag</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-200/70">
              {articles.map((art) => (
                <tr key={art.id} className="hover:bg-ink-50/70 transition-colors">
                  <td className="py-3.5 px-4 max-w-sm">
                    <h4 className="font-semibold text-ink-900 text-sm">{art.title}</h4>
                    <p className="text-ink-500 text-[11px] line-clamp-2 mt-0.5">{art.summary}</p>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                      {art.category.replace('_', ' ')}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-ink-600 font-medium">
                    {art.evidenceSource}
                  </td>

                  <td className="py-3.5 px-4 text-ink-500 tabular-nums">
                    {art.readTime}
                  </td>

                  <td className="py-3.5 px-4">
                    {art.dangerSign ? (
                      <span className="inline-flex items-center gap-1 text-brand-700 bg-brand-50 border border-brand-200 px-2 py-0.5 rounded-md font-bold text-[10px]">
                        <AlertTriangle className="w-3 h-3" />
                        Danger Sign
                      </span>
                    ) : (
                      <span className="text-ink-400 text-[11px]">Standard</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleEditClick(art)}
                        className="p-1.5 text-ink-600 hover:text-ink-900 rounded-lg hover:bg-ink-100 cursor-pointer"
                        title="Edit Article"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete article: "${art.title}"?`)) {
                            deleteArticle(art.id);
                          }
                        }}
                        className="p-1.5 text-brand-600 hover:text-brand-800 rounded-lg hover:bg-brand-50 cursor-pointer"
                        title="Delete Article"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Article Modal */}
      {showAddArticleModal && (
        <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-ink-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-ink-900">
                {editingArticle ? 'Edit Maternal Content' : 'Publish New Maternal Educational Resource'}
              </h3>
              <button
                onClick={() => {
                  setShowAddArticleModal(false);
                  setEditingArticle(null);
                }}
                className="text-ink-400 hover:text-ink-600 text-xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOrUpdateArticle} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-ink-700 mb-1">Article Title</label>
                <input
                  type="text"
                  placeholder="e.g. Recognizing Signs of Labor: The 5-1-1 Rule"
                  value={artTitle}
                  onChange={(e) => setArtTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-ink-700 mb-1">Category</label>
                  <select
                    value={artCategory}
                    onChange={(e) => setArtCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  >
                    <option value="danger_signs">Danger Signs (Red Flags)</option>
                    <option value="nutrition">Nutrition & Diet</option>
                    <option value="labor_prep">Labor & Birth Preparation</option>
                    <option value="mental_health">Maternal Mental Health</option>
                    <option value="postpartum_9months">First 9 Months Postnatal</option>
                    <option value="baby_care">Newborn Care</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-ink-700 mb-1">Reading Time</label>
                  <input
                    type="text"
                    value={artReadTime}
                    onChange={(e) => setArtReadTime(e.target.value)}
                    placeholder="3 min read"
                    className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Summary (1-2 sentences)</label>
                <textarea
                  rows={2}
                  value={artSummary}
                  onChange={(e) => setArtSummary(e.target.value)}
                  placeholder="Brief summary displayed on cards..."
                  required
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Evidence Citation / Clinical Standard</label>
                <input
                  type="text"
                  value={artEvidence}
                  onChange={(e) => setArtEvidence(e.target.value)}
                  placeholder="e.g. WHO Guidelines on Maternal and Newborn Health 2024"
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Full Article Body</label>
                <textarea
                  rows={4}
                  value={artContent}
                  onChange={(e) => setArtContent(e.target.value)}
                  placeholder="Write complete educational guidance, paragraph by paragraph..."
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="dangerCheckbox"
                  checked={artDanger}
                  onChange={(e) => setArtDanger(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <label htmlFor="dangerCheckbox" className="text-xs text-ink-700 font-semibold cursor-pointer">
                  Tag as Obstetric Danger Sign Material (Red Flag)
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddArticleModal(false);
                    setEditingArticle(null);
                  }}
                  className="px-4 py-2 bg-white text-ink-700 border border-ink-200 hover:bg-ink-50 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold text-xs shadow-sm cursor-pointer"
                >
                  {editingArticle ? 'Save Changes' : 'Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
