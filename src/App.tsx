import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/ToastContainer';
import { AppLockOverlay } from './components/AppLockOverlay';

import { HomePage } from './pages/HomePage';
import { MoneyPage } from './pages/MoneyPage';
import { YouPage } from './pages/YouPage';
import { MyQrPage } from './pages/MyQrPage';
import { CheckBalancePage } from './pages/CheckBalancePage';
import { CibilScorePage } from './pages/CibilScorePage';
import { ScanPayPage } from './pages/ScanPayPage';
import { PayAnyonePage } from './pages/PayAnyonePage';
import { BankTransferPage } from './pages/BankTransferPage';
import { MobileRechargePage } from './pages/MobileRechargePage';
import { BillCategoryPage, BillsHubPage } from './pages/BillsPage';
import { HistoryPage } from './pages/HistoryPage';
import { TransactionDetailPage } from './pages/TransactionDetailPage';
import { UpiLitePage } from './pages/UpiLitePage';
import { AutopayPage } from './pages/AutopayPage';
import { RewardsPage } from './pages/RewardsPage';
import {
  BusinessesListPage,
  ContactDetailPage,
  ContactsListPage,
  MerchantDetailPage,
} from './pages/ContactsAndMerchantsPage';
import { BankAccountsPage, UpiIdsPage } from './pages/BankAccountsPage';
import { BankAccountDetailPage } from './pages/BankAccountDetailPage';
import { AddBankAccountPage } from './pages/AddBankAccountPage';
import { AddCardPage } from './pages/AddCardPage';
import {
  AboutAppPage,
  AppearanceSettingsPage,
  GeneralSettingsPage,
  NotificationSettingsPage,
  NotificationsInboxPage,
  PersonalSettingsPage,
  PrivacySecurityPage,
  SettingsHubPage,
} from './pages/SettingsPage';
import { HelpSupportPage } from './pages/HelpSupportPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppRoutes: React.FC = () => {
  const { settings } = useApp();

  return (
    <MotionConfig reducedMotion={settings.reduceMotion ? 'always' : 'user'}>
      <ScrollToTop />
      <AppLockOverlay />
      <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/money" element={<MoneyPage />} />
          <Route path="/check-balance" element={<CheckBalancePage />} />
          <Route path="/check-balance/:bankId" element={<CheckBalancePage />} />
          <Route path="/cibil-score" element={<CibilScorePage />} />
          <Route path="/you" element={<YouPage />} />
          <Route path="/my-qr" element={<MyQrPage />} />
          <Route path="/profile" element={<YouPage />} />
          <Route path="/scan" element={<ScanPayPage />} />
          <Route path="/pay" element={<PayAnyonePage />} />
          <Route path="/pay/:recipientId" element={<PayAnyonePage />} />
          <Route path="/bank-transfer" element={<BankTransferPage />} />
          <Route path="/recharge" element={<MobileRechargePage />} />
          <Route path="/bills" element={<BillsHubPage />} />
          <Route path="/bills/:category" element={<BillCategoryPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/transactions/:id" element={<TransactionDetailPage />} />
          <Route path="/upi-lite" element={<UpiLitePage />} />
          <Route path="/autopay" element={<AutopayPage />} />
          <Route path="/rewards" element={<RewardsPage />} />
          <Route path="/contacts" element={<ContactsListPage />} />
          <Route path="/contacts/:id" element={<ContactDetailPage />} />
          <Route path="/businesses" element={<BusinessesListPage />} />
          <Route path="/merchants/:id" element={<MerchantDetailPage />} />
          <Route path="/banks" element={<BankAccountsPage />} />
          <Route path="/banks/add" element={<AddBankAccountPage />} />
          <Route path="/banks/:bankId" element={<BankAccountDetailPage />} />
          <Route path="/cards/add" element={<AddCardPage />} />
          <Route path="/upi-ids" element={<UpiIdsPage />} />
          <Route path="/notifications" element={<NotificationsInboxPage />} />
          <Route path="/settings" element={<SettingsHubPage />} />
          <Route path="/settings/personal" element={<PersonalSettingsPage />} />
          <Route path="/settings/privacy" element={<PrivacySecurityPage />} />
          <Route path="/settings/notifications" element={<NotificationSettingsPage />} />
          <Route path="/settings/appearance" element={<AppearanceSettingsPage />} />
          <Route path="/settings/general" element={<GeneralSettingsPage />} />
          <Route path="/settings/about" element={<AboutAppPage />} />
          <Route path="/help" element={<HelpSupportPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
      <ToastContainer />
    </MotionConfig>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
