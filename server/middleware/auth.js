const jwt=require("jsonwebtoken");
const User=require("../models/User");
// Loads the user on every request so blocking or approval takes effect immediately.
async function auth(req,res,next){
 const header=req.headers.authorization||"";
 const token=header.startsWith("Bearer ")?header.slice(7):null;
 if(!token)return res.status(401).json({message:"Authentication required"});
 let payload;
 try{payload=jwt.verify(token,process.env.JWT_SECRET);}
 catch{return res.status(401).json({message:"Invalid or expired token"});}
 try{
  const user=await User.findById(payload.id);
  if(!user||!user.active)return res.status(401).json({message:"Account unavailable"});
  req.user={id:user.id,role:user.role,name:user.name,approved:user.approved};
  next();
 }catch(e){next(e);}
}
function allow(...roles){return (req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({message:"Access denied"});}
module.exports={auth,allow};
