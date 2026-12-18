import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, RotateCcw, Send, X } from 'lucide-react';
import type { WorkspaceTabId } from '../../types/workspace';

interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface AiAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  activeTab: WorkspaceTabId;
  initialQuestion?: string | null;
  onClearInitialQuestion?: () => void;
}

const TAB_CONTEXT: Record<
  WorkspaceTabId,
  { label: string; description: string; suggestions: string[] }
> = {
  overview: {
    label: 'Data Overview',
    description: 'Ask questions about your dataset in natural language.',
    suggestions: [
      'Why did reservations decline in November?',
      'Which hotel category has the highest reservation rate?',
      'Which columns have missing values?',
      'What is the relationship between nights stayed and reservation rate?',
    ],
  },
  data: {
    label: 'Data Quality',
    description: 'Ask about missing values, column distributions, and data quality issues.',
    suggestions: [
      'Which columns have the most missing values?',
      'Why are Legacy_Ref_Cd and Ext_Agency_Fee flagged?',
      'Which columns are protected?',
    ],
  },
  univariate: {
    label: 'Univariate',
    description: 'Ask about single-column distributions, skew, and outlier thresholds.',
    suggestions: [
      'Why is Total_Res_Rate right-skewed?',
      'How should I handle 137.4K missing rate rows?',
      'What does the IQR outlier count mean?',
    ],
  },
  bivariate: {
    label: 'Bivariate',
    description: 'Ask about pairwise relationships, statistical tests, and group differences.',
    suggestions: [
      'Why was Kruskal-Wallis selected for Rate_Typ_Grp_Cd × Total_Res_Rate?',
      'Which booking channel has the highest cancellation rate?',
      'How does Nights_Qty relate to Total_Res_Rate?',
    ],
  },
  multivariate: {
    label: 'Multivariate',
    description: 'Ask about correlations, drivers of cancellation, clusters, and PCA.',
    suggestions: [
      'What are the top drivers of cancellation?',
      'Which columns overlap in the correlation matrix?',
      'What distinguishes the 3 booking clusters?',
    ],
  },
  source: {
    label: 'Source & Configuration',
    description: 'Ask about time column selection, semantic types, or dataset updates.',
    suggestions: [
      'Why should arrival date be selected as the time column?',
      'How do semantic classifications affect charts?',
      'What happens when I add new rows?',
    ],
  },
  'alerts-reports': {
    label: 'Alerts & Reports',
    description: 'Ask about monitoring rules, PDF/Excel exports, or scheduled reports.',
    suggestions: [
      'Help me create an alert for cancelled reservations.',
      'Why does Confirmed Booking Above 500 need attention?',
      'How can I schedule a weekly reservation report?',
    ],
  },
};

function generateContextualAnswer(question: string): string {
  const q = question.toLowerCase();
  if (q.includes('november') || q.includes('decline') || q.includes('dropped')) {
    return 'Weekly arrivals in EDA Testing stepped down from ~3,196 reservations/week in late October to 809 in the week of 3 Nov 2025, then to 123 in the week of 5 Jan 2026. This reflects the seasonal booking window in IHCL_REDUCED.csv (Jul 2025 – Apr 2026), while average rate per reservation edged up 2.7% in Apr 2026 to 36,315.';
  }
  if (q.includes('rate type') || q.includes('int') || q.includes('contributes')) {
    return 'INT (Internet / Direct Web) contributes the largest share of total reservation rate at 570.6M (33%), followed by BAR at 390.0M (22%) and PRO at 355.9M (20%). Together, those three rate type groups account for 75% of total reservation value.';
  }
  if (q.includes('cancel')) {
    return 'The overall cancellation rate is 15.2% (down 2.3 percentage points in Apr 2026 vs Mar 2026). Cancel_Dt is populated on 15.2% of rows (matching Is_Cancelled = 1). You can monitor this metric in the Alerts tab by creating a rule on Cancellation Rate.';
  }
  if (q.includes('missing') || q.includes('empty')) {
    return 'Two columns are completely empty (Legacy_Ref_Cd and Ext_Agency_Fee: 100% missing). Five columns are mostly empty (>70% missing): Corp_Acct_Nm (86.4% missing), Cancel_Dt (84.8% missing, expected for non-cancelled bookings), Promo_Typ (73.1% missing), Group_Block_Id, and Special_Req_Txt. Total_Res_Rate is missing on 137.4K rows (29.1%).';
  }
  if (q.includes('protected')) {
    return 'Two columns are marked Protected and excluded from direct profiling: CUSTOMER_HASH_MAPPED (anonymized customer hash) and Confirm_No (booking confirmation number).';
  }
  if (q.includes('arrival date') || q.includes('time column')) {
    return 'Arrival_Dt (Arrival Date) has 100% completeness across all 471,720 rows (31 Jul 2025 to 30 Apr 2026) and aligns bookings with actual hotel stay periods. Changing the time column in Source recalculates trend charts without modifying your CSV file.';
  }
  if (q.includes('attention') || q.includes('confirmed booking') || q.includes('alert')) {
    return 'The alert "Confirmed Booking Above 500" is in Needs attention because the metric "confirmed booking" is no longer available in this workspace. Click "Select another metric" in the Alerts tab to remap it to Total Reservations, Cancellation Rate, Average Reservation Rate, or Loyal Customer Share.';
  }
  if (q.includes('schedule') || q.includes('report') || q.includes('export')) {
    return 'In the Reports tab, you can download an instant PDF or Excel export (choosing Full report, Overview and findings, Data quality summary, or Column details), or click "+ Schedule Report" to set up a Daily, Weekly, or Monthly email delivery.';
  }
  return 'Based on EDA Testing (IHCL_REDUCED.csv · 471,720 rows, 32 columns), reservations average 36,315 in rate with a 15.2% cancellation rate and 54.3% loyal customer share. Let me know if you want to drill into a specific column, quality issue, or metric.';
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  open,
  onClose,
  activeTab,
  initialQuestion,
  onClearInitialQuestion,
}) => {
  const ctx = TAB_CONTEXT[activeTab];
  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I have context on your EDA Testing workspace (471.7K hotel reservations). Ask a question or pick a suggestion below.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const sendQuestion = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const userMsg: AiMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const reply: AiMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: generateContextualAnswer(trimmed),
      };
      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
    }, 350);
  };

  useEffect(() => {
    if (open && initialQuestion) {
      sendQuestion(initialQuestion);
      onClearInitialQuestion?.();
    }
  }, [open, initialQuestion, onClearInitialQuestion]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <aside
      aria-label="TransorgIQ Contextual AI Assistant"
      className="fixed bottom-0 right-0 top-14 z-40 flex w-full flex-col border-l border-[#D0D7E2] bg-white shadow-[-12px_0_32px_-8px_rgba(23,43,69,0.14)] sm:w-[390px]"
    >
      {/* Compact Header with distinct surface */}
      <div className="flex items-start justify-between gap-3 border-b border-[#E5EAF0] border-t-2 border-t-[#2568B2] bg-[#F8FAFC] px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#2568B2]" aria-hidden="true" />
            <h2 className="text-[16px] font-semibold text-[#172B45]">Ask your data</h2>
            <span className="rounded bg-[#EBF3FB] px-1.5 py-0.5 text-[11px] font-semibold text-[#2568B2]">
              {ctx.label}
            </span>
          </div>
          <p className="mt-0.5 text-[12px] text-[#667085]">{ctx.description}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              setMessages([
                {
                  id: 'welcome-reset',
                  role: 'assistant',
                  text: 'Started a new conversation for EDA Testing (471.7K rows). What would you like to explore?',
                },
              ])
            }
            title="New conversation"
            aria-label="Start new conversation"
            className="rounded-md p-1.5 text-[#667085] hover:bg-[#F5F7FA] hover:text-[#172B45]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat panel"
            className="rounded-md p-1.5 text-[#667085] hover:bg-[#F5F7FA] hover:text-[#172B45]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Conversation Area */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-[12px] leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#2568B2] text-white'
                  : 'border border-[#E5EAF0] bg-[#F5F7FA] text-[#172B45]'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F7FA] px-3.5 py-2 text-xs text-[#667085]">
              Analyzing workspace context...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested Questions */}
      <div className="border-t border-[#E5EAF0] bg-[#F5F7FA]/60 px-4 py-2.5">
        <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#98A2B3]">
          Suggested for {ctx.label}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ctx.suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => sendQuestion(s)}
              className="rounded-full border border-[#E5EAF0] bg-white px-2.5 py-1 text-left text-[11px] font-medium text-[#172B45] transition-colors hover:border-[#2568B2]/50 hover:text-[#2568B2]"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="flex items-center gap-2 border-t border-[#E5EAF0] bg-white p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask about ${ctx.label.toLowerCase()}...`}
          aria-label="Ask a question about this page"
          className="flex-1 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172B45] placeholder:text-[#98A2B3] focus:border-[#2568B2] focus:bg-white"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          aria-label="Send message"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2568B2] text-white transition-colors hover:bg-[#1E5696] disabled:opacity-40"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>
    </aside>
  );
};
