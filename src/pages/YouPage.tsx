import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AtSign,
  Check,
  ChevronRight,
  CreditCard,
  HelpCircle,
  MoreVertical,
  Plus,
  QrCode,
  Repeat,
  Settings,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ContactAvatar } from '../components/ContactAvatar';
import {
  IconBankTemple,
  IconReferFriends,
  IconRewardsTicket,
  IconRupayCard,
  IconUpiLiteArrows,
  YouBannerArtwork,
} from '../components/GpayArtwork';
import { BottomSheet } from '../components/BottomSheet';
import { formatINR } from '../utils/format';

export const YouPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, bankAccounts, upiLite, scratchCards, showToast } = useApp();

  const [referOpen, setReferOpen] = useState(false);
  const [rupayOpen, setRupayOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const rewardCount = scratchCards.filter((c) => !c.expired).length + 6;
  const setupCount = (bankAccounts.length > 0 ? 1 : 0) + 1 + (upiLite.enabled ? 1 : 0);

  return (
    <div className="min-h-full bg-[var(--sp-bg)]">
      {/* Warm Pastel Illustrated Top Header matching Screenshot 3 */}
      <div className="relative pb-6 overflow-hidden">
        <div className="absolute inset-0 h-56 pointer-events-none">
          <YouBannerArtwork />
        </div>

        <div className="relative z-10 px-5 pt-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="More options"
              className="h-9 w-9 rounded-full flex items-center justify-center text-[#1F1F1F] hover:bg-black/5"
            >
              <MoreVertical className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-2 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-[28px] font-normal text-[#1F1F1F] dark:text-white leading-tight">
                {profile.name}
              </h1>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(profile.primaryUpiId);
                  showToast('UPI ID copied', 'success');
                }}
                className="mt-2 text-left text-[15px] text-[#1F1F1F] dark:text-[#E3E3E3] leading-snug block break-all"
              >
                UPI ID: {profile.primaryUpiId}
              </button>
              <p className="mt-2.5 text-[15px] text-[#1F1F1F] dark:text-white">
                {profile.phone}
              </p>

              <button
                type="button"
                onClick={() => navigate('/upi-ids?tab=numbers')}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#D3E3FD] text-[#041E49] px-3 py-1 text-[13px] font-medium"
              >
                <span className="h-4 w-4 rounded-full bg-[#0B57D0] text-white flex items-center justify-center">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </span>
                UPI number
              </button>
            </div>

            {/* Large Profile Circle + Overlapping QR Badge -> Full-screen My QR Page */}
            <button
              type="button"
              onClick={() => navigate('/my-qr')}
              aria-label="Show my QR code"
              className="relative shrink-0 mt-7 sp-press"
            >
              <ContactAvatar
                initials={profile.avatarInitials}
                color={profile.avatarColor}
                image={profile.avatarImage}
                size="xl"
                className="!h-20 !w-20 !text-3xl !font-normal"
              />
              <span className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-white shadow-md border border-[#E0E2E0] flex items-center justify-center text-[#1F1F1F]">
                <QrCode className="h-4.5 w-4.5" />
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 space-y-5 pb-6">
        {/* Two Pastel Action Pills matching Screenshot 3 */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigate('/rewards')}
            className="rounded-[28px] bg-[#F4E7FE] dark:bg-[#2F213B] p-4 flex items-center gap-3 text-left sp-press"
          >
            <IconRewardsTicket className="h-6 w-6 text-[#7B1FA2] dark:text-[#D7AEFB] shrink-0" />
            <div>
              <p className="text-[15px] font-medium text-[#1F1F1F] dark:text-white leading-tight">
                {rewardCount}
                <br />
                rewards
              </p>
              <p className="text-[13px] text-[#7B1FA2] dark:text-[#D7AEFB] mt-1">
                View now
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setReferOpen(true)}
            className="rounded-[28px] bg-[#E1F3FA] dark:bg-[#19333F] p-4 flex items-center gap-3 text-left sp-press"
          >
            <IconReferFriends className="h-6 w-6 text-[#006874] dark:text-[#84D8E8] shrink-0" />
            <div>
              <p className="text-[15px] font-medium text-[#1F1F1F] dark:text-white leading-tight">
                Get ₹121
              </p>
              <p className="text-[13px] text-[#006874] dark:text-[#84D8E8] mt-1">
                Refer a friend
              </p>
            </div>
          </button>
        </div>

        {/* Set up payment methods 2/3 card */}
        <section className="rounded-3xl bg-[#F8FAFD] dark:bg-[var(--sp-surface)] p-4">
          <button
            type="button"
            onClick={() => navigate('/banks')}
            className="w-full flex items-center justify-between text-left mb-4"
          >
            <h2 className="text-[17px] font-normal text-[var(--sp-text)]">
              Set up payment methods {Math.min(3, setupCount)}/3
            </h2>
            <ChevronRight className="h-5 w-5 text-[#0B57D0] dark:text-[#A8C7FA]" />
          </button>

          <div className="grid grid-cols-3 gap-2 text-center">
            <button
              type="button"
              onClick={() => navigate('/banks')}
              className="flex flex-col items-center sp-press"
            >
              <div className="h-14 w-14 flex items-center justify-center text-[#0B57D0] dark:text-[#A8C7FA]">
                <IconBankTemple className="h-7 w-7" />
              </div>
              <p className="text-[13px] font-medium text-[var(--sp-text)] leading-tight">
                Bank
                <br />
                account
              </p>
              <p className="text-[12px] text-[var(--sp-text-muted)] mt-0.5">
                {bankAccounts.length} {bankAccounts.length === 1 ? 'account' : 'accounts'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRupayOpen(true)}
              className="flex flex-col items-center sp-press"
            >
              <div className="relative h-14 w-14 rounded-full border-2 border-dashed border-[#C4C7C5] flex items-center justify-center">
                <div className="h-10 w-10 rounded-full bg-[#D3E3FD] text-[#041E49] flex items-center justify-center">
                  <IconRupayCard className="h-5 w-5" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-[#0B57D0] text-white flex items-center justify-center border-2 border-[#F8FAFD]">
                  <Plus className="h-3 w-3 stroke-[2.5]" />
                </span>
              </div>
              <p className="text-[13px] font-medium text-[var(--sp-text)] leading-tight mt-0.5">
                RuPay
                <br />
                credit card
              </p>
              <p className="text-[12px] text-[var(--sp-text-muted)] mt-0.5">Pay with UPI</p>
            </button>

            <button
              type="button"
              onClick={() => navigate('/upi-lite')}
              className="flex flex-col items-center sp-press"
            >
              <div className="relative h-14 w-14 flex items-center justify-center">
                <IconUpiLiteArrows className="h-8 w-8" />
                {!upiLite.enabled && (
                  <span className="absolute bottom-1 right-1 h-4.5 w-4.5 rounded-full bg-[#B3261E] text-white text-[10px] font-bold flex items-center justify-center">
                    !
                  </span>
                )}
              </div>
              <p className="text-[13px] font-medium text-[var(--sp-text)] leading-tight">
                UPI Lite
              </p>
              <span
                className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  upiLite.enabled
                    ? 'bg-[var(--sp-success-bg)] text-[var(--sp-success)]'
                    : 'bg-[#F9DEDC] text-[#410E0B]'
                }`}
              >
                {upiLite.enabled ? formatINR(upiLite.balance) : 'Inactive'}
              </span>
            </button>
          </div>
        </section>

        {/* Clean GPay Menu List below */}
        <section className="space-y-1 pt-1">
          {[
            { label: 'Your QR code', sub: 'Show your UPI QR to receive money', icon: QrCode, action: () => navigate('/my-qr') },
            { label: 'Pay with credit or debit cards', sub: 'Add RuPay or Visa/Mastercard', icon: CreditCard, action: () => setRupayOpen(true) },
            { label: 'Autopay', sub: 'Manage recurring payments', icon: Repeat, action: () => navigate('/autopay') },
            { label: 'UPI IDs & numbers', sub: profile.primaryUpiId, icon: AtSign, action: () => navigate('/upi-ids') },
            { label: 'Settings', sub: 'Privacy, security, notifications & theme', icon: Settings, action: () => navigate('/settings') },
            { label: 'Help & feedback', sub: 'Get help with transactions & FAQs', icon: HelpCircle, action: () => navigate('/help') },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="w-full flex items-center justify-between gap-3 px-2 py-3.5 rounded-2xl hover:bg-[var(--sp-surface)] text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Icon className="h-5 w-5 text-[#0B57D0] dark:text-[#A8C7FA] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-[var(--sp-text)]">{item.label}</p>
                    <p className="text-xs text-[var(--sp-text-muted)] truncate">{item.sub}</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
              </button>
            );
          })}
        </section>
      </div>

      {/* Refer a Friend Sheet */}
      <BottomSheet open={referOpen} onClose={() => setReferOpen(false)} title="Invite friends, get ₹121">
        <div className="space-y-4">
          <p className="text-sm text-[var(--sp-text-muted)]">
            Invite friends to Google Pay. You get ₹121 cashback when they make their first payment, and they get ₹21!
          </p>
          <div className="rounded-2xl border border-dashed border-[var(--sp-primary)] bg-[var(--sp-surface)] p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-[var(--sp-text-muted)]">Your referral code</p>
              <p className="text-lg font-bold font-mono text-[var(--sp-text)]">KK77GPAY</p>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText('KK77GPAY');
                showToast('Referral code copied', 'success');
              }}
              className="rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] px-4 py-1.5 text-xs font-semibold"
            >
              Copy
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText('Join me on Google Pay using code KK77GPAY!');
              showToast('Referral invite copied to share', 'success');
              setReferOpen(false);
            }}
            className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3 text-sm font-semibold flex items-center justify-center gap-2"
          >
            <Share2 className="h-4 w-4" /> Share invite link
          </button>
        </div>
      </BottomSheet>

      {/* RuPay Credit Card Sheet */}
      <BottomSheet open={rupayOpen} onClose={() => setRupayOpen(false)} title="Add RuPay credit card">
        <div className="space-y-3">
          <p className="text-xs text-[var(--sp-text-muted)]">
            Select your bank to link a RuPay credit card on UPI:
          </p>
          {['HSBC RuPay Credit Card', 'HDFC Bank RuPay', 'ICICI Bank RuPay', 'SBI Card RuPay'].map((card) => (
            <button
              key={card}
              type="button"
              onClick={() => {
                showToast(`${card} linked for UPI payments`, 'success');
                setRupayOpen(false);
              }}
              className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-[var(--sp-border)] hover:bg-[var(--sp-surface)] text-left"
            >
              <span className="text-sm font-medium text-[var(--sp-text)]">{card}</span>
              <span className="text-xs font-semibold text-[var(--sp-primary)]">Link</span>
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* 3-dot Menu */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/my-qr');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Your QR code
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
              navigate('/notifications');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Notifications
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
    </div>
  );
};
