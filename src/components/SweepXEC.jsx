// src/components/SweepXEC.jsx
import { useState } from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { notificationAtom, walletAtom, walletConnectedAtom } from '../atoms';
import QrCodeScanner from './QrCodeScanner';
import { isValidWIF, sanitizeInput } from '../utils/validation';
import { useTranslation } from '../hooks/useTranslation';
import '../components.css';

const SweepXEC = () => {
  const { t } = useTranslation();
  const [wallet] = useAtom(walletAtom);
  const [walletConnected] = useAtom(walletConnectedAtom);
  const setNotification = useSetAtom(notificationAtom);
  const [busy, setBusy] = useState(false);

  // State management
  const [sweepKey, setSweepKey] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [phase, setPhase] = useState('input'); // 'input', 'checking', 'confirm', 'sweeping'
  const [paperWalletInfo, setPaperWalletInfo] = useState(null);
  const [validationError, setValidationError] = useState('');

  // Handle QR code scan result
  const handleAddressDetected = (scannedData) => {
    if (!walletConnected) {
      setNotification({ type: 'error', message: t('sweep.errors.walletNotConnected') });
      return;
    }

    try {
      let key = '';

      if (Array.isArray(scannedData) && scannedData.length > 0) {
        key = scannedData[0].rawValue || scannedData[0].text || scannedData[0];
      } else if (typeof scannedData === 'string') {
        key = scannedData;
      } else if (scannedData && (scannedData.rawValue || scannedData.text)) {
        key = scannedData.rawValue || scannedData.text;
      }

      if (key && typeof key === 'string') {
        const sanitizedKey = sanitizeInput(key.trim(), 'wif');
        setSweepKey(sanitizedKey);
        validateWIF(sanitizedKey);
        setNotification({ type: 'success', message: t('sweep.success.keyScanned') });
      } else {
        setNotification({ type: 'error', message: t('sweep.errors.couldNotExtractQR') });
      }
    } catch (error) {
      console.error('Error processing scanned data:', error);
      setNotification({ type: 'error', message: t('sweep.errors.errorProcessingQR') });
    }

    setShowScanner(false);
  };

  // Real-time WIF validation
  const validateWIF = (wif) => {
    if (!wif) {
      setValidationError('');
      return false;
    }

    if (!isValidWIF(wif)) {
      setValidationError(t('sweep.errors.invalidWIF'));
      return false;
    }

    setValidationError('');
    return true;
  };

  // Handle input change with validation
  const handleInputChange = (value) => {
    const sanitized = sanitizeInput(value, 'wif');
    setSweepKey(sanitized);
    validateWIF(sanitized);
  };

  // Check paper wallet balance before sweep
  const checkPaperWallet = async () => {
    if (!validateWIF(sweepKey)) return;

    try {
      setPhase('checking');
      setBusy(true);
      setNotification({ type: 'info', message: t('sweep.errors.checkingBalance') });

      // Create isolated temporary wallet - no interference with main wallet
      const tempWallet = new window.MinimalXecWallet(sweepKey);

      await tempWallet.walletInfoPromise;

      // Validate wallet was created successfully
      if (!tempWallet.walletInfo?.xecAddress) {
        throw new Error(t('sweep.errors.invalidPrivateKey'));
      }


      const xecBalance = await tempWallet.getXecBalance();

      if (xecBalance === 0) {
        setNotification({ type: 'warning', message: t('sweep.errors.zeroBalance') });
        setPhase('input');
        return;
      }

      // Check if trying to sweep to same address
      if (tempWallet.walletInfo.xecAddress === wallet.walletInfo.xecAddress) {
        setNotification({ type: 'error', message: t('sweep.errors.sameAddress') });
        setPhase('input');
        return;
      }

      setPaperWalletInfo({
        address: tempWallet.walletInfo.xecAddress,
        xecBalance,
        targetAddress: wallet.walletInfo.xecAddress
      });

      setPhase('confirm');
      setNotification({
        type: 'success',
        message: t('sweep.success.balanceFound', { balance: xecBalance.toFixed(2) })
      });
    } catch (error) {
      console.error('🔍 SWEEP DEBUG - Error in checkPaperWallet:', error);
      console.error('🔍 SWEEP DEBUG - Error message:', error.message);
      console.error('🔍 SWEEP DEBUG - Error stack:', error.stack);
      console.error('🔍 SWEEP DEBUG - Full error object:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));

      let errorMessage = t('sweep.errors.checkFailed');

      if (error.message.includes('Invalid private key')) {
        errorMessage = t('sweep.errors.invalidFormat');
      } else if (error.message.includes('network') || error.message.includes('connection')) {
        errorMessage = t('sweep.errors.networkError');
      }

      setNotification({ type: 'error', message: errorMessage });
      setPhase('input');
    } finally {
      setBusy(false);
    }
  };

  // Execute the sweep
  const handleSweep = async () => {
    if (!paperWalletInfo) return;

    try {
      setPhase('sweeping');
      setBusy(true);
      setNotification({ type: 'info', message: t('sweep.info.sweepingFunds') });

      // Create isolated temporary wallet for sweeping - no interference with main wallet
      const tempWallet = new window.MinimalXecWallet(sweepKey);
      await tempWallet.walletInfoPromise;

      // Use sendAllXec to sweep all funds
      const txid = await tempWallet.sendAllXec(paperWalletInfo.targetAddress);

      setNotification({
        type: 'success',
        message: t('sweep.success.sweepComplete', {
          balance: paperWalletInfo.xecBalance.toFixed(2),
          txid: txid.substring(0, 8)
        })
      });

      // Reset state
      resetSweepState();
    } catch (error) {
      console.error('Error sweeping wallet:', error);
      setNotification({
        type: 'error',
        message: t('sweep.errors.sweepFailed') + error.message
      });
      setPhase('confirm');
    } finally {
      setBusy(false);
    }
  };

  // Reset all state
  const resetSweepState = () => {
    setSweepKey('');
    setPaperWalletInfo(null);
    setValidationError('');
    setPhase('input');
    setShowScanner(false);
  };

  // Cancel operation
  const handleCancel = () => {
    if (busy) return;
    resetSweepState();
  };

  // Render different phases
  const renderInputPhase = () => (
    <>
      <div className="form-group">
        <label htmlFor="private-key" className="form-label">
          {t('sweep.privateKeyLabel')}
        </label>
        <div className="form-input-group">
          <input
            id="private-key"
            type="text"
            value={sweepKey}
            onChange={(e) => handleInputChange(e.target.value)}
            disabled={busy}
            className={`form-input ${validationError ? 'error' : ''}`}
            placeholder={t('sweep.privateKeyPlaceholder')}
          />
          <button
            type="button"
            onClick={() => setShowScanner(true)}
            disabled={busy}
            className="scan-button"
            title={t('sweep.scanQR')}
          >
            {t('sweep.scanQR')}
          </button>
        </div>
        {validationError && (
          <div className="validation-error">
            {validationError}
          </div>
        )}
        {sweepKey && !validationError && (
          <div className="validation-success">
            {t('sweep.validWIF')}
          </div>
        )}
      </div>

      {showScanner && (
        <div className="qr-scanner-modal">
          <div className="qr-scanner-header">
            <h3>{t('sweep.scanModalTitle')}</h3>
            <button
              type="button"
              disabled={busy}
              className="close-scanner-button"
              onClick={() => setShowScanner(false)}
            >
              ✕
            </button>
          </div>
          <QrCodeScanner onAddressDetected={handleAddressDetected} />
        </div>
      )}

      <div className="form-actions">
        <button
          type="button"
          onClick={checkPaperWallet}
          className={`check-button primary-button ${busy && phase === 'checking' ? 'loading' : ''}`}
          disabled={!walletConnected || busy || !sweepKey || validationError}
        >
          {busy && phase === 'checking' ? t('sweep.checking') : t('sweep.checkBalance')}
        </button>
      </div>
    </>
  );

  const renderConfirmPhase = () => (
    <>
      <h3>{t('sweep.confirmTitle')}</h3>
      <div className="sweep-info">
        <div className="info-row">
          <span className="label">{t('sweep.fromAddress')}</span>
          <span className="value monospace">{paperWalletInfo?.address}</span>
        </div>
        <div className="info-row">
          <span className="label">{t('sweep.toAddress')}</span>
          <span className="value monospace">{paperWalletInfo?.targetAddress}</span>
        </div>
        <div className="info-row">
          <span className="label">{t('sweep.amount')}</span>
          <span className="value highlight">{paperWalletInfo?.xecBalance?.toFixed(2)} XEC</span>
        </div>
      </div>

      <div className="warning-box">
        <strong>{t('sweep.warning')}</strong>
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={handleCancel}
          className="cancel-button secondary-button"
          disabled={busy}
        >
          {t('sweep.cancel')}
        </button>
        <button
          type="button"
          onClick={handleSweep}
          className={`sweep-button primary-button ${busy && phase === 'sweeping' ? 'loading' : ''}`}
          disabled={busy}
        >
          {busy && phase === 'sweeping' ? t('sweep.sweeping') : t('sweep.confirmSweep')}
        </button>
      </div>
    </>
  );

  return (
    <div className="sweep-content">
      <p className="sweep-description">
        {t('sweep.description')}
      </p>

      {phase === 'input' && renderInputPhase()}
      {phase === 'checking' && renderInputPhase()}
      {(phase === 'confirm' || phase === 'sweeping') && renderConfirmPhase()}
    </div>
  );
};

export default SweepXEC;
