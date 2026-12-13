import React,{createContext,useEffect,useState} from 'react';
import API from '../services/api';
import {queryClient} from '../lib/queryClient';
export const AuthContext=createContext();
export const THEME={background:'var(--bg-900)',background2:'var(--bg-800)',panel:'var(--panel)',textDark:'var(--text-dark)',textMuted:'var(--text-muted)',accent:'var(--accent-warm)'};
export function AuthProvider({children}){
 const [user,setUser]=useState(null),[loading,setLoading]=useState(true);
 useEffect(()=>{
  let active=true,generation=0;
  async function sync(){const request=++generation;queryClient.clear();if(!localStorage.getItem('token')){setUser(null);setLoading(false);return;}setLoading(true);try{const {data}=await API.get('/auth/me');if(active&&request===generation){setUser(data.user);localStorage.setItem('user',JSON.stringify(data.user));}}catch{if(active&&request===generation){localStorage.removeItem('token');localStorage.removeItem('user');setUser(null);}}finally{if(active&&request===generation)setLoading(false);}}
  sync();const changed=event=>{if(event.key==='token')sync();};window.addEventListener('storage',changed);
  return()=>{active=false;generation++;window.removeEventListener('storage',changed);};
 },[]);

 const accept=({token,user})=>{queryClient.clear();localStorage.setItem('token',token);localStorage.setItem('user',JSON.stringify(user));setUser(user);return user;};
 const login=async(username,password)=>accept((await API.post('/auth/login',{username,password})).data);
 const register=async(values)=>accept((await API.post('/auth/register',values)).data);
 const logout=()=>{localStorage.removeItem('token');localStorage.removeItem('user');queryClient.clear();setUser(null);};
 return <AuthContext.Provider value={{user,loading,login,register,logout}}>{children}</AuthContext.Provider>;
}
