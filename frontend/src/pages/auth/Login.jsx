import React,{useContext,useState} from 'react';
import {Link,Navigate,useLocation,useNavigate} from 'react-router-dom';
import {AuthContext} from '../../context/AuthContext';
import {useTranslation} from '../../i18n/Language';
export default function Login(){
 const {t}=useTranslation(),{login,register,user,loading}=useContext(AuthContext);const location=useLocation(),navigate=useNavigate();
 const signingUp=location.pathname==='/register';
 const [form,setForm]=useState({name:'',username:'',password:'',confirm:''}),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const destination=location.state?.from;
 const afterLogin=role=>role==='admin'?'/admin':role==='staff'?'/staff':(['/checkout','/orders','/account'].includes(destination)?destination:'/orders');
 async function submit(event){event.preventDefault();if(busy)return;setError('');if(signingUp&&form.password!==form.confirm){setError(t('Passwords do not match.'));return;}setBusy(true);try{const account=signingUp?await register({name:form.name,username:form.username,password:form.password}):await login(form.username,form.password);navigate(afterLogin(account.role),{replace:true});}catch(e){setError(t(e.response?.data?.message||'Unable to sign in. Please try again.'));}finally{setBusy(false);}}
 if(loading)return <p role="status">{t('Loading…')}</p>;if(user)return <Navigate to={afterLogin(user.role)} replace/>;
 return <section className="customer-auth"><div className="customer-auth-story"><p className="cafe-kicker">LEAXIE / {t('YOUR COFFEE ACCOUNT')}</p><h1>{t(signingUp?'A little more personal.':'Welcome back.')}<br/><em>{t('Your next cup awaits.')}</em></h1><p>{t('Keep your orders, delivery details and coffee moments in your own account.')}</p><Link to="/menu" className="cafe-underlink">{t('Explore the menu')}</Link></div><div className="customer-auth-form"><nav aria-label={t('Account access')}><Link className={!signingUp?'active':''} to="/login" state={{from:destination}}>{t('Sign In')}</Link><Link className={signingUp?'active':''} to="/register" state={{from:destination}}>{t('Create account')}</Link></nav><h2>{t(signingUp?'Create your account':'Sign in to Leaxie')}</h2><form onSubmit={submit}>
 {signingUp&&<label>{t('Full name')}<input name="name" autoComplete="name" required minLength={2} maxLength={100} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}
 <label>{t('Username')}<input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={signingUp?4:1} maxLength={40} pattern={signingUp?'[a-z0-9][a-z0-9_.\\-]{3,39}':undefined} value={form.username} onChange={e=>setForm({...form,username:e.target.value})}/></label>{signingUp&&<small>{t('Use 4–40 lowercase letters, numbers, dots, underscores or hyphens.')}</small>}
 <label>{t('Password')}<input name="password" type="password" autoComplete={signingUp?'new-password':'current-password'} required minLength={signingUp?8:1} maxLength={72} value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>
 {signingUp&&<label>{t('Confirm password')}<input name="confirm" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={form.confirm} onChange={e=>setForm({...form,confirm:e.target.value})}/></label>}
 {error&&<p role="alert" className="checkout-error">{error}</p>}<button className="cafe-button" disabled={busy}>{t(busy?'Please wait…':signingUp?'Create account':'Sign In')} <span aria-hidden="true">↗</span></button></form><p>{t('Customer accounts show only their own orders. Staff use the same sign-in page.')}</p></div></section>;
}
