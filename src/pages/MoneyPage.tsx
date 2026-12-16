import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  CreditCard,
  Gauge,
  MoreVertical,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BankEmblem, MoneyBannerArtwork } from '../components/GpayArtwork';
import { TransactionItem } from '../components/TransactionItem';
import { BottomSheet } from '../components/BottomSheet';

export const MoneyPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { bankAccounts, transactions, showToast } = useApp();

  const [menuOpen, setMenuOpen] = useState(false);
  const [cibilOpen, setCibilOpen] = useState(false);
  const [cibilScore, setCibilScore] = useState<number>(732);
  const [creditModal, setCreditModal] = useState<'loan' | 'flex' | null>(null);

  useEffect(() => {
    if (location.hash === '#history') {
      const el = document.getElementById('tx-history-section');
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      }
    }
  }, [location.hash]);

  return (
    <div className="min-h-full bg-[var(--sp-bg)]">
      {/* Top Illustrated Header Banner matching Screenshot 4 */}
      <div className="relative h-32 w-full overflow-hidden">
        <MoneyBannerArtwork />
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="More options"
          className="absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center text-[#1F1F1F] hover:bg-black/5"
        >
          <MoreVertical className="h-5 w-5" />
        </button>
        <h1 className="absolute bottom-3 left-5 text-[28px] font-normal text-[#1F1F1F] dark:text-white">
          Money
        </h1>
      </div>

      <div className="px-5 pt-2 pb-6 space-y-6">
        {/* Bank Accounts Rows */}
        <section className="space-y-4">
          {bankAccounts.map((bank) => (
            <div key={bank.id} className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <BankEmblem bank={bank} size={42} />
                <div className="min-w-0">
                  <p className="text-[16px] font-medium text-[var(--sp-text)] leading-snug">
                    {bank.bankName} {bank.maskedAccount}
                  </p>
                  <p className="text-[13px] text-[var(--sp-text-muted)] mt-0.5">
                    {bank.accountType} account
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/check-balance/${bank.id}`)}
                className="shrink-0 text-[14px] font-medium text-[#0B57D0] dark:text-[#A8C7FA] pt-1 hover:underline"
              >
                Check balance
              </button>
            </div>
          ))}

          {/* CIBIL Score Row */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-3.5">
              <div className="h-10.5 w-10.5 rounded-full bg-[var(--sp-surface)] border border-[var(--sp-border)] flex items-center justify-center">
                <Gauge className="h-5 w-5 text-[#188038]" />
              </div>
              <div>
                <p className="text-[16px] font-medium text-[var(--sp-text)]">CIBIL score</p>
                <p className="text-[13px] text-[var(--sp-text-muted)]">
                  {cibilScore} • Good
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCibilOpen(true)}
              className="text-[14px] font-medium text-[#0B57D0] dark:text-[#A8C7FA] hover:underline"
            >
              View
            </button>
          </div>
        </section>

        {/* Credit for you Section */}
        <section aria-labelledby="credit-heading">
          <h2 id="credit-heading" className="text-[22px] font-normal text-[var(--sp-text)] mb-3.5">
            Credit for you
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {/* Personal loan card */}
            <div className="rounded-3xl bg-[#F8FAFD] dark:bg-[var(--sp-surface)] p-4 flex flex-col justify-between min-h-[188px]">
              <div>
                <div className="h-10 w-10 rounded-full bg-[#E8F0FE] dark:bg-[#1E3A5F] flex items-center justify-center text-[#F9AB00]">
                  <Wallet className="h-5 w-5" />
                </div>
                <span className="mt-2.5 inline-block rounded-full bg-[#C4EED0] text-[#072711] px-2.5 py-0.5 text-[11px] font-medium">
                  ₹1000 offer
                </span>
                <h3 className="mt-2.5 text-[16px] font-medium text-[var(--sp-text)] leading-snug">
                  Personal loan
                </h3>
                <p className="mt-1 text-[13px] text-[var(--sp-text-muted)] leading-snug">
                  Finish applying in 2 minutes
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreditModal('loan')}
                className="mt-4 text-left text-[14px] font-medium text-[#0B57D0] dark:text-[#A8C7FA]"
              >
                Continue
              </button>
            </div>

            {/* Flex by Google Pay card */}
            <div className="rounded-3xl bg-[#F8FAFD] dark:bg-[var(--sp-surface)] p-4 flex flex-col justify-between min-h-[188px]">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="h-10 w-10 rounded-full bg-[#E8F0FE] dark:bg-[#1E3A5F] flex items-center justify-center text-[#0B57D0]">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#0B57D0] text-white px-2.5 py-0.5 text-[11px] font-medium">
                    New
                  </span>
                </div>
                <h3 className="mt-3 text-[16px] font-medium text-[var(--sp-text)] leading-snug">
                  Flex by Google Pay
                </h3>
                <p className="mt-1 text-[13px] text-[var(--sp-text-muted)] leading-snug">
                  UPI credit card made simple
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreditModal('flex')}
                className="mt-4 text-left text-[14px] font-medium text-[#0B57D0] dark:text-[#A8C7FA]"
              >
                Check details
              </button>
            </div>
          </div>
        </section>

        {/* Transaction history Section matching Screenshot 5 */}
        <section id="tx-history-section" aria-labelledby="tx-history-heading">
          <div className="flex items-center justify-between mb-2">
            <h2 id="tx-history-heading" className="text-[22px] font-normal text-[var(--sp-text)]">
              Transaction history
            </h2>
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="text-sm font-medium text-[#0B57D0] dark:text-[#A8C7FA] inline-flex items-center gap-0.5"
            >
              See all <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="-mx-4 divide-y-0">
            {transactions.slice(0, 6).map((tx) => (
              <TransactionItem key={tx.id} transaction={tx} />
            ))}
          </div>
        </section>
      </div>

      {/* Overflow Menu */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Money options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/banks');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Manage bank accounts
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/autopay');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Autopay mandates
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/settings');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Settings
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/help');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Help & feedback
          </button>
        </div>
      </BottomSheet>

      {/* CIBIL Score Sheet */}
      <BottomSheet open={cibilOpen} onClose={() => setCibilOpen(false)} title="CIBIL Score">
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] p-4 text-center">
            <p className="text-xs text-[var(--sp-text-muted)]">Current score</p>
            <p className="text-4xl font-semibold text-[var(--sp-success)] mt-1 tabular-nums">
              {cibilScore}
            </p>
            <p className="text-xs font-medium text-[var(--sp-text)] mt-1">Out of 900 • Good</p>
          </div>
          <p className="text-sm text-[var(--sp-text-muted)] leading-relaxed">
            Your CIBIL score is {cibilScore}. Maintaining on-time bill and EMI payments helps keep your credit profile healthy.
          </p>
          <button
            type="button"
            onClick={() => {
              setCibilScore(732);
              showToast('CIBIL score refreshed: 732', 'success');
              setCibilOpen(false);
            }}
            className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3 text-sm font-semibold"
          >
            Done
          </button>
        </div>
      </BottomSheet>

      {/* Credit Cards / Loan Details Sheet */}
      <BottomSheet
        open={Boolean(creditModal)}
        onClose={() => setCreditModal(null)}
        title={creditModal === 'loan' ? 'Personal loan' : 'Flex by Google Pay'}
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--sp-text-muted)] leading-relaxed">
            {creditModal === 'loan'
              ? 'Get instant personal loan offers up to ₹5,00,000 with paperless KYC and flat ₹1,000 cashback on your first EMI.'
              : 'Flex by Google Pay brings RuPay credit-on-UPI so you can scan any merchant QR and pay seamlessly with flexible repayment.'}
          </p>
          <button
            type="button"
            onClick={() => {
              showToast(
                creditModal === 'loan'
                  ? 'Loan eligibility check requested'
                  : 'Added to Flex priority waitlist',
                'success'
              );
              setCreditModal(null);
            }}
            className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3 text-sm font-semibold"
          >
            {creditModal === 'loan' ? 'Check Eligibility' : 'Apply for Flex'}
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
