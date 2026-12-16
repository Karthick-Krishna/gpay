import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MessageSquare,
  QrCode,
  Receipt,
  RefreshCw,
  Search,
  Send,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SubPageHeader } from '../components/AppShell';
import { BottomSheet } from '../components/BottomSheet';
import { formatDateTime, formatINR } from '../utils/format';

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Failed transaction assistance',
    question: 'Money debited on a failed payment — when will refund happen?',
    answer:
      'If a transaction fails, failed debits auto-refund to your source bank account within 3–5 business days. Check the status in Transaction Details.',
  },
  {
    id: 'faq-2',
    category: 'Pending payment assistance',
    question: 'Why is my payment showing Pending?',
    answer:
      'Pending status means the transaction is awaiting confirmation from the beneficiary bank. You can track the UPI transaction ID in Transaction Details.',
  },
  {
    id: 'faq-3',
    category: 'Refund-related FAQs',
    question: 'How do I check refund status for a merchant or bill payment?',
    answer:
      'Select the transaction from Transaction History and check its status badge and simulated reference number. Merchant refunds are credited back to the original source account.',
  },
  {
    id: 'faq-4',
    category: 'Bank account problems',
    question: 'Unable to link a bank account or switch primary account?',
    answer:
      'Visit You → Bank accounts to add a bank account, set a primary account, or check your balance.',
  },
  {
    id: 'faq-5',
    category: 'QR scanning help',
    question: 'Camera access is unavailable on my device — how do I scan QR?',
    answer:
      'The Scan & Pay screen works without a camera! Tap any QR in the bottom tray, upload a QR image, or enter a UPI ID manually.',
  },
  {
    id: 'faq-6',
    category: 'Recharge & bill payment help',
    question: 'My electricity or mobile recharge is taking longer to update',
    answer:
      'BBPS bill settlements and telecom recharges can occasionally show Pending before confirmation. Keep the simulated Bill Number handy.',
  },
  {
    id: 'faq-7',
    category: 'Payment-related issues',
    question: 'How is my payment security protected?',
    answer:
      'Your UPI IDs and account preferences are protected with Screen Lock and biometric preferences in Settings → Privacy & security.',
  },
];

const TOPIC_TILES = [
  { label: 'Payment issues', icon: AlertCircle, cat: 'Payment-related issues' },
  { label: 'Failed payment', icon: RefreshCw, cat: 'Failed transaction assistance' },
  { label: 'Pending status', icon: Receipt, cat: 'Pending payment assistance' },
  { label: 'Refund FAQs', icon: HelpCircle, cat: 'Refund-related FAQs' },
  { label: 'Bank problems', icon: Building2, cat: 'Bank account problems' },
  { label: 'QR scan help', icon: QrCode, cat: 'QR scanning help' },
  { label: 'Bills & recharge', icon: Smartphone, cat: 'Recharge & bill payment help' },
];

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
}

export const HelpSupportPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTxId = searchParams.get('tx');
  const { transactions, showToast } = useApp();

  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');
  const [selectedTxId, setSelectedTxId] = useState<string | null>(initialTxId);
  const [txPickerOpen, setTxPickerOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(Boolean(initialTxId));

  const selectedTx = transactions.find((t) => t.id === selectedTxId) ?? null;

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'm-init',
      sender: 'bot',
      text: initialTxId
        ? `Hi! I see you selected transaction ref ${
            transactions.find((t) => t.id === initialTxId)?.referenceId ?? initialTxId
          }. How can I help?`
        : 'Hi! Welcome to Google Pay Support. Select a topic or ask a question below.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((f) => {
      if (selectedCat !== 'All' && f.category !== selectedCat) return false;
      if (
        q &&
        !f.question.toLowerCase().includes(q) &&
        !f.answer.toLowerCase().includes(q) &&
        !f.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, selectedCat]);

  const sendChatMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, sender: 'user', text: trimmed };
    const ticketNo = `TKT-${Math.floor(10000 + Math.random() * 89999)}`;
    const replyText = selectedTx
      ? `Thanks for reaching out about ${selectedTx.counterpartyName} (${formatINR(
          selectedTx.amount
        )}, Ref ${selectedTx.referenceId}). Ticket ${ticketNo} has been logged — current status is "${
          selectedTx.status
        }".`
      : `Got it! Ticket ${ticketNo} created for "${trimmed}". Our support team will follow up shortly.`;

    setMessages((prev) => [...prev, userMsg, { id: `b-${Date.now() + 1}`, sender: 'bot', text: replyText }]);
    setChatInput('');
  };

  return (
    <div>
      <SubPageHeader title="Help & support" subtitle="Search FAQs or get transaction help" />

      <div className="p-4 space-y-5">
        {/* Search FAQs */}
        <div className="relative">
          <Search className="h-4 w-4 text-[var(--sp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help articles (refund, failed, QR, bank...)"
            className="w-full h-11 rounded-full bg-[var(--sp-surface)] border border-[var(--sp-border)] pl-10 pr-4 text-sm text-[var(--sp-text)]"
          />
        </div>

        {/* Selected Transaction Assistance Card */}
        <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-4 space-y-3">
          <h2 className="text-sm font-bold text-[var(--sp-text)]">Help with a transaction</h2>

          {selectedTx ? (
            <div className="rounded-2xl bg-[var(--sp-bg)] border border-[var(--sp-border)] p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--sp-text)] truncate">
                  {selectedTx.counterpartyName} • {formatINR(selectedTx.amount)}
                </p>
                <p className="text-xs text-[var(--sp-text-muted)]">
                  Status: <strong className="capitalize">{selectedTx.status}</strong> • Ref{' '}
                  {selectedTx.referenceId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTxPickerOpen(true)}
                className="text-xs font-semibold text-[var(--sp-primary)] shrink-0"
              >
                Change
              </button>
            </div>
          ) : (
            <p className="text-xs text-[var(--sp-text-muted)]">
              Pick a recent payment to raise an issue or check status.
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTxPickerOpen(true)}
              className="flex-1 rounded-full border border-[var(--sp-border)] bg-[var(--sp-bg)] py-2 text-xs font-semibold text-[var(--sp-text)]"
            >
              {selectedTx ? 'Select another' : 'Select transaction'}
            </button>
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="flex-1 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-2 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <MessageSquare className="h-3.5 w-3.5" /> Open Support Chat
            </button>
          </div>
        </div>

        {/* Topic Filter Pills */}
        <div className="sp-hscroll gap-2 pb-1">
          <button
            type="button"
            onClick={() => setSelectedCat('All')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border ${
              selectedCat === 'All'
                ? 'border-[var(--sp-primary)] bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] font-semibold'
                : 'border-[var(--sp-border)] bg-[var(--sp-bg)] text-[var(--sp-text-muted)]'
            }`}
          >
            All topics
          </button>
          {TOPIC_TILES.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.cat}
                type="button"
                onClick={() => setSelectedCat(t.cat)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium border ${
                  selectedCat === t.cat
                    ? 'border-[var(--sp-primary)] bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] font-semibold'
                    : 'border-[var(--sp-border)] bg-[var(--sp-bg)] text-[var(--sp-text-muted)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* FAQs Accordion */}
        <section className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--sp-text-subtle)] px-1">
            Frequently Asked Questions ({filteredFaqs.length})
          </h2>
          <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] divide-y divide-[var(--sp-border)]/60 overflow-hidden">
            {filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--sp-surface)]"
                  >
                    <div>
                      <span className="text-[10px] font-semibold uppercase text-[var(--sp-primary)]">
                        {faq.category}
                      </span>
                      <p className="text-sm font-medium text-[var(--sp-text)] mt-0.5">
                        {faq.question}
                      </p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs text-[var(--sp-text-muted)] leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <button
          type="button"
          onClick={() => showToast('Issue report submitted', 'success')}
          className="w-full rounded-full border border-[var(--sp-border)] py-3 text-xs font-semibold text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
        >
          Send feedback
        </button>
      </div>

      {/* Transaction Picker Modal */}
      <BottomSheet
        open={txPickerOpen}
        onClose={() => setTxPickerOpen(false)}
        title="Select a Transaction"
      >
        <div className="space-y-2">
          {transactions.slice(0, 10).map((tx) => (
            <button
              key={tx.id}
              type="button"
              onClick={() => {
                setSelectedTxId(tx.id);
                setTxPickerOpen(false);
                setChatOpen(true);
                setMessages((prev) => [
                  ...prev,
                  {
                    id: `b-sel-${Date.now()}`,
                    sender: 'bot',
                    text: `Selected payment to ${tx.counterpartyName} for ${formatINR(
                      tx.amount
                    )} (${tx.status.toUpperCase()}, Ref ${tx.referenceId}). Tap an option below or type your issue.`,
                  },
                ]);
              }}
              className="w-full rounded-2xl border border-[var(--sp-border)] p-3 flex items-center justify-between text-left hover:bg-[var(--sp-surface)]"
            >
              <div>
                <p className="text-sm font-semibold text-[var(--sp-text)]">
                  {tx.counterpartyName}
                </p>
                <p className="text-xs text-[var(--sp-text-muted)]">
                  {formatDateTime(tx.timestamp)} • <span className="capitalize">{tx.status}</span>
                </p>
              </div>
              <span className="text-sm font-bold text-[var(--sp-text)]">
                {formatINR(tx.amount)}
              </span>
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Demo Support Chat Sheet */}
      <BottomSheet
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        title="Support Chat"
      >
        <div className="space-y-3">
          <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[var(--sp-primary)] text-[var(--sp-on-primary)]'
                      : 'bg-[var(--sp-surface-2)] text-[var(--sp-text)]'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['Payment failed', 'Status pending', 'Refund status', 'Bank issue'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendChatMessage(chip)}
                className="rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3 py-1 text-[11px] font-medium text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)]"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendChatMessage(chatInput);
            }}
            className="flex items-center gap-2 pt-1"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Describe your issue..."
              className="flex-1 rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] px-4 py-2.5 text-xs text-[var(--sp-text)]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="h-10 w-10 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] flex items-center justify-center shrink-0"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </BottomSheet>
    </div>
  );
};
