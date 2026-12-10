import { Send, Sparkles, Trash2, X } from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { AppStrings } from '../data/appStrings';
import { localizedTitle, type AppLanguage, type MatchedOpportunity } from '../domain/types';
import type { AiStatus, ChatMessage } from '../state/useYojanaStore';

export function MitraChatScreen({
  language,
  messages,
  chatStatus,
  focusedOpportunity,
  onClearFocus,
  onSendMessage,
  onClearChat
}: {
  language: AppLanguage;
  messages: ChatMessage[];
  chatStatus: AiStatus;
  focusedOpportunity: MatchedOpportunity | null;
  onClearFocus: () => void;
  onSendMessage: (q: string) => void;
  onClearChat: () => void;
}) {
  const [inputText, setInputText] = useState('');
  const isBusy = chatStatus.kind === 'loading';

  const suggestions =
    language === 'hi'
      ? [
          'मेरी सबसे अच्छी योजना सरल हिंदी में समझाएँ',
          'आवेदन के लिए कौन-से दस्तावेज़ चाहिए?',
          'आवेदन करने की चरणबद्ध प्रक्रिया बताएँ'
        ]
      : [
          'Explain my top eligible schemes',
          'Which documents do I need to prepare first?',
          'Summarize step-by-step how to apply safely'
        ];

  function submitQuestion() {
    const q = inputText.trim();
    if (!q || isBusy) return;
    setInputText('');
    onSendMessage(q);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submitQuestion();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submitQuestion();
    }
  }

  return (
    <div
      className="content-container"
      style={{
        display: 'flex',
        flexDirection: 'column',
        minBlockSize: 'calc(100dvb - 90px)',
        gap: 12
      }}
    >
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Sparkles size={22} style={{ color: 'var(--emerald)', flexShrink: 0 }} aria-hidden="true" />
          <div>
            <h1 className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
              {AppStrings.t(language, 'Mitra Help Assistant', 'मित्र सहायता सहायक')}
            </h1>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              {AppStrings.t(
                language,
                'Grounded only in verified scheme data • Never decides eligibility',
                'केवल सत्यापित डेटा पर आधारित • पात्रता तय नहीं करता'
              )}
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            className="icon-btn"
            aria-label={AppStrings.t(language, 'Clear chat', 'चैट साफ़ करें')}
            onClick={onClearChat}
          >
            <Trash2 size={19} aria-hidden="true" />
          </button>
        )}
      </header>

      {focusedOpportunity && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            borderRadius: 12,
            background: 'var(--civic-navy-container)',
            color: 'var(--on-civic-navy-container)',
            fontSize: '0.88rem',
            fontWeight: 700
          }}
        >
          <span>
            {AppStrings.t(language, 'Focused', 'चयनित')}:{' '}
            {localizedTitle(focusedOpportunity.opportunity, language)}
          </span>
          <button
            type="button"
            className="icon-btn"
            style={{ minInlineSize: 32, minBlockSize: 32 }}
            aria-label={AppStrings.t(language, 'Clear focus', 'फ़ोकस हटाएँ')}
            onClick={onClearFocus}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          overflowY: 'auto',
          paddingBlock: 4
        }}
      >
        {messages.length === 0 && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', textAlign: 'center' }}>
            <img
              src="./images/mitra-guide.jpg"
              alt="Mitra AI Citizen Guide"
              style={{
                display: 'block',
                width: '100%',
                maxInlineSize: 460,
                height: 170,
                objectFit: 'cover',
                borderRadius: 14
              }}
            />
            <h2 className="font-display" style={{ fontSize: '1.08rem', fontWeight: 700 }}>
              {AppStrings.t(
                language,
                'Ask anything about your matched schemes, documents, or application steps',
                'अपनी योजनाओं, दस्तावेज़ों या आवेदन प्रक्रिया के बारे में कुछ भी पूछें'
              )}
            </h2>
            <div className="chip-row" style={{ justifyContent: 'center' }}>
              {suggestions.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="filter-chip"
                  onClick={() => onSendMessage(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`chat-bubble ${msg.fromUser ? 'user' : 'bot'}`}>
            {msg.text}
          </div>
        ))}

        {chatStatus.kind === 'loading' && (
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
            {AppStrings.t(
              language,
              'Mitra is checking verified scheme details...',
              'मित्र सत्यापित जानकारी देख रहा है...'
            )}
          </p>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          gap: 8,
          alignItems: 'flex-end',
          background: 'var(--surface)',
          border: '1px solid var(--outline)',
          borderRadius: 16,
          padding: 10
        }}
      >
        <label htmlFor="mitra-chat-input" className="visually-hidden">
          {AppStrings.t(language, 'Ask Mitra AI', 'मित्र AI से पूछें')}
        </label>
        <textarea
          id="mitra-chat-input"
          rows={1}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={AppStrings.t(
            language,
            'Ask in English or Hindi...',
            'हिंदी या अंग्रेज़ी में पूछें...'
          )}
          style={{
            flex: 1,
            border: 0,
            background: 'transparent',
            resize: 'none',
            padding: '8px 6px',
            minBlockSize: 44
          }}
        />
        <button
          type="submit"
          className="btn-primary"
          disabled={!inputText.trim() || isBusy}
          aria-label={AppStrings.t(language, 'Send', 'भेजें')}
          style={{ minBlockSize: 44, padding: '8px 14px' }}
        >
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
