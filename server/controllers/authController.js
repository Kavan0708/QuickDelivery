const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
const User=require("../models/User");
const isText=v=>typeof v==="string"&&v.trim().length>0;
const session=user=>({
 token:jwt.sign({id:user._id,role:user.role},process.env.JWT_SECRET,{expiresIn:"7d"}),
 user:{id:user._id,name:user.name,email:user.email,role:user.role,phone:user.phone}
});
exports.register=async(req,res)=>{
 try{
  const {name,email,password,phone,role}=req.body;
  if(!isText(name)||!isText(email)||!isText(password)||password.length<8)return res.status(400).json({message:"Name, email and password (8+ characters) are required"});
  if(role==="admin")return res.status(403).json({message:"Admin accounts cannot be self-registered"});
  const cleanEmail=email.trim().toLowerCase();
  if(await User.findOne({email:cleanEmail}))return res.status(409).json({message:"Email already registered"});
  const safeRole=["seller","delivery"].includes(role)?role:"customer";
  const user=await User.create({name,email:cleanEmail,password:await bcrypt.hash(password,12),phone:isText(phone)?phone:"",role:safeRole,approved:safeRole==="customer"});
  res.status(201).json(session(user));
 }catch(e){console.error(e);res.status(500).json({message:"Could not register user"});}
};
exports.login=async(req,res)=>{
 try{
  const {email,password}=req.body;
  // Type check stops query-operator injection such as {"email":{"$ne":null}}
  if(!isText(email)||!isText(password))return res.status(400).json({message:"Email and password are required"});
  const user=await User.findOne({email:email.trim().toLowerCase()}).select("+password");
  if(!user||!await bcrypt.compare(password,user.password))return res.status(401).json({message:"Invalid email or password"});
  if(!user.active)return res.status(403).json({message:"This account has been blocked"});
  res.json(session(user));
 }catch(e){console.error(e);res.status(500).json({message:"Could not log in"});}
};
