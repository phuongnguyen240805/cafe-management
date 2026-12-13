const jwt=require('jsonwebtoken');
const bcrypt=require('bcryptjs');
const Joi=require('joi');
const supabase=require('../config/supabase');
const publicUser=user=>({id:user.id,name:user.name,username:user.username,role:user.role});
const session=user=>({token:jwt.sign({id:user.id,role:user.role},process.env.JWT_SECRET,{expiresIn:'4h'}),user:publicUser(user)});
const loginSchema=Joi.object({username:Joi.string().trim().min(1).max(100).required(),password:Joi.string().min(1).max(256).required()});
const registerSchema=Joi.object({name:Joi.string().trim().min(2).max(100).required(),username:Joi.string().trim().lowercase().pattern(/^[a-z0-9][a-z0-9_.-]{3,39}$/).required(),password:Joi.string().min(8).max(72).required()}).unknown(false);
async function login(req,res,next){try{const {value,error}=loginSchema.validate(req.body);if(error)return res.status(400).json({message:'Please enter your username and password.'});const {data:user,error:err}=await supabase.from('users').select('*').eq('username',value.username).single();if(err||!user||!(await bcrypt.compare(value.password,user.password)))return res.status(401).json({message:'Invalid credentials'});res.json(session(user));}catch(e){next(e);}}
async function register(req,res,next){try{const {value,error}=registerSchema.validate(req.body);if(error||Buffer.byteLength(value?.password||'','utf8')>72)return res.status(400).json({message:'Use a name, a 4–40 character username and an 8–72 byte password.'});const password=await bcrypt.hash(value.password,12);const {data:user,error:err}=await supabase.from('users').insert([{name:value.name,username:value.username,password,role:'customer'}]).select('id,name,username,role').single();if(err){if(err.code==='23505')return res.status(409).json({message:'This username is already in use.'});throw err;}res.status(201).json(session(user));}catch(e){next(e);}}
const me=(req,res)=>res.json({user:publicUser(req.user)});
// Refresh only an unexpired, authenticated session. Expired tokens require sign-in.
const refreshToken=(req,res)=>res.json(session(req.user));
module.exports={login,register,me,refreshToken};
