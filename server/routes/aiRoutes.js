const router=require("express").Router();
const handle=require("../middleware/handle");
const rateLimit=require("../middleware/rateLimit");
const ai=require("../services/ai");
router.post("/chat",rateLimit(15,60000),handle(async(req,res)=>{
 const raw=Array.isArray(req.body.messages)?req.body.messages.slice(-9):[];
 const messages=raw.filter(m=>m&&["user","assistant"].includes(m.role)&&typeof m.content==="string"&&m.content.trim()).map(m=>({role:m.role,content:m.content.slice(0,500)}));
 while(messages.length&&messages[0].role!=="user")messages.shift();
 if(!messages.length||messages[messages.length-1].role!=="user")return res.status(400).json({message:"Ask a question first"});
 res.json(await ai.shopChat(messages));
}));
module.exports=router;
