import React,{useEffect,useState} from 'react';
import API from '../../services/api';
import {useTranslation} from '../../i18n/Language';
export default function PaymentProof({orderId}){
 const {t}=useTranslation();const [url,setUrl]=useState(''),[error,setError]=useState('');
 useEffect(()=>{let active=true,objectUrl;const controller=new AbortController();API.get(`/orders/${orderId}/proof`,{responseType:'blob',signal:controller.signal}).then(({data})=>{if(active){objectUrl=URL.createObjectURL(data);setUrl(objectUrl);}}).catch(()=>{if(active)setError(t('Payment proof unavailable.'));});return()=>{active=false;controller.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);};},[orderId,t]);
 return error?<p role="alert">{error}</p>:url?<img src={url} alt={t('Payment proof')} className="private-payment-proof"/>:<p role="status">{t('Loading…')}</p>;
}
