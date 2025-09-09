import MobileLayout from '../components/Layout/MobileLayout';
import WalletDetails from '../components/WalletDetails';
import SweepXEC from '../components/SweepXEC';
import { useTranslation } from '../hooks/useTranslation';
import { useAtom } from 'jotai';
import { walletConnectedAtom } from '../atoms';
import { useState } from 'react';
import '../components.css';

const ToolsPage = () => {
  const { t } = useTranslation();
  const [walletConnected] = useAtom(walletConnectedAtom);
  const [showWalletInfo, setShowWalletInfo] = useState(false);

  if (!walletConnected) {
    return (
      <MobileLayout title={t('tools.title')}>
        <div className="tools-page-content">
          <div className="tools-empty">
            <p>{t('token.walletNotConnected')}</p>
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout title={t('tools.title')}>
      <div className="tools-page-content">
        {/* Sweep Paper Wallet Section - always visible */}
        <div className="tools-section">
          <h3 className="wallet-info-title">
            {t('sweep.title')}
          </h3>
          <SweepXEC />
        </div>

        {/* Wallet Information Section - collapsible */}
        <div className="tools-section">
          <h3
            className="wallet-info-title clickable"
            onClick={() => setShowWalletInfo(!showWalletInfo)}
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span className="toggle-icon">{showWalletInfo ? '▼' : '▶'}</span>
            {t('tools.walletInfo')}
          </h3>
          {showWalletInfo && <WalletDetails />}
        </div>
      </div>
    </MobileLayout>
  );
};

export default ToolsPage;
