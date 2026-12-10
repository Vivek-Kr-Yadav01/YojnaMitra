import { FileEdit, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ModalDialog } from '../components/ModalDialog';
import { OpportunityCard } from '../components/YojanaComponents';
import { AppStrings } from '../data/appStrings';
import {
  APPLICATION_STATUS_META,
  localizedTitle,
  type AppLanguage,
  type ApplicationStatus,
  type MatchedOpportunity,
  type Opportunity,
  type TrackedApplication
} from '../domain/types';

export function TrackerAndSavedScreen({
  language,
  allMatched,
  savedIds,
  applications,
  onOpportunityClick,
  onToggleSave,
  onUpdateApplication,
  onRemoveApplication
}: {
  language: AppLanguage;
  allMatched: MatchedOpportunity[];
  savedIds: string[];
  applications: Record<string, TrackedApplication>;
  onOpportunityClick: (id: string) => void;
  onToggleSave: (opp: Opportunity) => void;
  onUpdateApplication: (id: string, status: ApplicationStatus, notes?: string) => void;
  onRemoveApplication: (id: string) => void;
}) {
  const [tab, setTab] = useState<'apps' | 'saved'>('apps');
  const [editingOppId, setEditingOppId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const matchedById = new Map(allMatched.map((m) => [m.opportunity.id, m]));
  const trackedEntries = Object.values(applications);
  const savedSet = new Set(savedIds);
  const savedMatches = allMatched.filter((m) => savedSet.has(m.opportunity.id));

  return (
    <div className="content-container" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 className="font-display" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
        {AppStrings.t(language, 'My Applications & Saved', 'मेरे आवेदन और सेव की गई योजनाएँ')}
      </h1>

      <div role="tablist" aria-label="Tracker sections" className="tabs-row">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'apps'}
          className="tab-btn"
          onClick={() => setTab('apps')}
        >
          {`${AppStrings.t(language, 'Applications', 'आवेदन')} (${trackedEntries.length})`}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'saved'}
          className="tab-btn"
          onClick={() => setTab('saved')}
        >
          {`${AppStrings.t(language, 'Saved', 'सेव')} (${savedMatches.length})`}
        </button>
      </div>

      {tab === 'apps' ? (
        <div role="tabpanel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {trackedEntries.length === 0 ? (
            <EmptyCard
              title={AppStrings.t(language, 'No applications tracked yet', 'अभी कोई आवेदन ट्रैक नहीं है')}
              body={AppStrings.t(
                language,
                'Open any scheme, scholarship, or job and tick documents or choose a status (Planning / Applied) to track progress here.',
                'किसी भी योजना या नौकरी को खोलकर दस्तावेज़ टिक करें या स्थिति (योजना / आवेदन किया) चुनें।'
              )}
            />
          ) : (
            trackedEntries.map((app) => {
              const m = matchedById.get(app.opportunityId);
              if (!m) return null;
              const opp = m.opportunity;
              return (
                <article
                  key={opp.id}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => onOpportunityClick(opp.id)}
                      style={{
                        border: 0,
                        background: 'transparent',
                        padding: 0,
                        textAlign: 'start',
                        cursor: 'pointer',
                        flex: 1
                      }}
                    >
                      <h2 className="font-display" style={{ fontSize: '1.06rem', fontWeight: 800 }}>
                        {localizedTitle(opp, language)}
                      </h2>
                    </button>
                    <div style={{ display: 'flex', gap: 2 }}>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={AppStrings.t(language, 'Edit notes', 'नोट्स बदलें')}
                        onClick={() => {
                          setEditingOppId(opp.id);
                          setNoteDraft(app.notes);
                        }}
                      >
                        <FileEdit size={18} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={AppStrings.t(language, 'Remove tracker', 'ट्रैकर हटाएँ')}
                        onClick={() => onRemoveApplication(opp.id)}
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                    {AppStrings.t(
                      language,
                      `Documents ready: ${app.checkedDocumentIds.length}/${opp.requiredDocuments.length}${app.appliedOnIso ? ` • Applied ${app.appliedOnIso}` : ''}`,
                      `तैयार दस्तावेज़: ${app.checkedDocumentIds.length}/${opp.requiredDocuments.length}${app.appliedOnIso ? ` • आवेदन तिथि ${app.appliedOnIso}` : ''}`
                    )}
                  </p>

                  {app.notes && (
                    <p
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: 'var(--surface-variant)',
                        fontSize: '0.88rem'
                      }}
                    >
                      {app.notes}
                    </p>
                  )}

                  <div className="chip-row">
                    {(Object.keys(APPLICATION_STATUS_META) as ApplicationStatus[]).map((st) => {
                      const meta = APPLICATION_STATUS_META[st];
                      return (
                        <button
                          key={st}
                          type="button"
                          className="filter-chip"
                          aria-pressed={app.status === st}
                          onClick={() => onUpdateApplication(opp.id, st, app.notes)}
                        >
                          {language === 'hi' ? meta.labelHi : meta.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })
          )}
        </div>
      ) : (
        <div role="tabpanel">
          {savedMatches.length === 0 ? (
            <EmptyCard
              title={AppStrings.t(language, 'No saved schemes yet', 'अभी कोई योजना सेव नहीं है')}
              body={AppStrings.t(
                language,
                'Tap the bookmark icon on any scheme, scholarship, or job to save it for quick access.',
                'त्वरित एक्सेस के लिए किसी भी योजना पर बुकमार्क आइकन दबाएँ।'
              )}
            />
          ) : (
            <div className="cards-grid">
              {savedMatches.map((m) => (
                <OpportunityCard
                  key={m.opportunity.id}
                  matched={m}
                  language={language}
                  isSaved
                  onClick={() => onOpportunityClick(m.opportunity.id)}
                  onToggleSave={() => onToggleSave(m.opportunity)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <ModalDialog
        open={editingOppId !== null}
        title={AppStrings.t(language, 'Application Notes', 'आवेदन नोट्स')}
        onClose={() => setEditingOppId(null)}
      >
        {editingOppId && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const existing = applications[editingOppId];
              onUpdateApplication(
                editingOppId,
                existing?.status ?? 'PLANNING',
                noteDraft.slice(0, 500)
              );
              setEditingOppId(null);
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <div className="field-group">
              <label className="field-label" htmlFor="app-notes-textarea">
                {AppStrings.t(
                  language,
                  'Application ID, CSC receipt, or reminder',
                  'आवेदन संख्या, रसीद या रिमाइंडर'
                )}
              </label>
              <textarea
                id="app-notes-textarea"
                rows={4}
                maxLength={500}
                autoFocus
                className="textarea-input"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setEditingOppId(null)}
              >
                {AppStrings.t(language, 'Cancel', 'रद्द करें')}
              </button>
              <button type="submit" className="btn-primary">
                {AppStrings.t(language, 'Save', 'सहेजें')}
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}

function EmptyCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: 28 }}>
      <h2 className="font-display" style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 6 }}>
        {title}
      </h2>
      <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>{body}</p>
    </div>
  );
}
