import React,{useContext} from 'react';
import {Link} from 'react-router-dom';
import {AuthContext} from '../../context/AuthContext';
import {useTranslation} from '../../i18n/Language';
export default function Account(){const {user}=useContext(AuthContext),{t}=useTranslation();return <section className="customer-account"><p className="cafe-kicker">LEAXIE / {t('MY ACCOUNT')}</p><h1>{t('My account')}</h1><dl><dt>{t('Full name')}</dt><dd>{user.name}</dd><dt>{t('Username')}</dt><dd>{user.username}</dd></dl><p>{t('Your order history and delivery details are visible only to you and the café team handling your order.')}</p><Link className="cafe-button" to="/orders">{t('My purchases')} ↗</Link></section>;}
