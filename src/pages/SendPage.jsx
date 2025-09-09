import MobileLayout from '../components/Layout/MobileLayout';
import SendXEC from '../components/SendXEC';
import { useTranslation } from '../hooks/useTranslation';
import { useAtom } from 'jotai';
import { walletConnectedAtom } from '../atoms';
import '../components.css';

const SendPage = () => {
  const { t } = useTranslation();
  const [walletConnected] = useAtom(walletConnectedAtom);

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
    <MobileLayout title={t('navigation.send')}>
      <div className="send-page-content">
        <SendXEC />
      </div>
    </MobileLayout>
  );
};

export default SendPage;
