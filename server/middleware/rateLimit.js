// Small in-memory limiter (per server process).
module.exports=(max,windowMs)=>{
 const hits=new Map();
 return (req,res,next)=>{
  const now=Date.now(),key=req.ip;
  const recent=(hits.get(key)||[]).filter(t=>now-t<windowMs);
  if(recent.length>=max)return res.status(429).json({message:"Too many requests. Please wait a minute."});
  recent.push(now);hits.set(key,recent);next();
 };
};
