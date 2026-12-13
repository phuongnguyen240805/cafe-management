import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useTranslation } from '../../i18n/Language';
import { createTransferQR } from '../../utils/transferQR';
import formatCurrency from '../../utils/currency';
import toast from 'react-hot-toast';

export default function BankTransferQR({amount,reference,ready}) {
  const {t}=useTranslation();
  const supported=Number.isSafeInteger(amount)&&amount>0&&amount<=500000000;
  return <section className="checkout-bank-qr" aria-label={t('Bank transfer QR')}>
    <h4>{t('Scan to transfer')}</h4>
    {ready&&supported?<><div className="checkout-qr-image"><QRCodeSVG value={createTransferQR(amount,reference)} size={224} marginSize={4} level="M" title={t('Techcombank payment QR')}/></div><strong className="checkout-qr-amount">{formatCurrency(amount)}</strong><p>{t('Transfer description')}</p><div className="checkout-qr-reference"><code>{reference}</code><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(reference);toast.success(t('Transfer description copied'));}catch{toast.error(t('Please copy the transfer description manually.'));}}}>{t('Copy')}</button></div><small>{t('Scan with your banking app and verify the recipient and amount. Payment is confirmed by staff.')}</small></>:<p role="status">{t(!ready?'The QR will appear once the delivery fee is ready.':'Please contact staff to arrange payment for this amount.')}</p>}
  </section>;
}
