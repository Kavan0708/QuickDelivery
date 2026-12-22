const router=require("express").Router();
const bcrypt=require("bcryptjs");
const mongoose=require("mongoose");
const Order=require("../models/Order");
const User=require("../models/User");
const Product=require("../models/Product");
const handle=require("../middleware/handle");
const rateLimit=require("../middleware/rateLimit");
const {auth,allow}=require("../middleware/auth");
const {restock}=require("../services/stock");
const {getStats}=require("../services/stats");
const ai=require("../services/ai");

router.use(auth,allow("admin"));
router.param("id",(req,res,next,id)=>mongoose.isValidObjectId(id)?next():res.status(400).json({message:"Invalid id"}));

router.get("/stats",handle(async(req,res)=>res.json(await getStats())));
router.post("/ai-summary",rateLimit(6,60000),handle(async(req,res)=>res.json(await ai.adminSummary(await getStats()))));

router.get("/orders",handle(async(req,res)=>{
 const filter=Order.STATUSES.includes(req.query.status)?{status:req.query.status}:{};
 res.json(await Order.find(filter).sort({createdAt:-1}).limit(200).populate("deliveryPartner","name phone"));
}));

// Status changes an admin may make. Pickup and delivery belong to the delivery partner.
const NEXT={PENDING:["CONFIRMED","CANCELLED"],CONFIRMED:["PREPARING","CANCELLED"],PREPARING:["READY_FOR_PICKUP","CANCELLED"],READY_FOR_PICKUP:["CANCELLED"],ASSIGNED:["CANCELLED"],PICKED_UP:["CANCELLED"],OUT_FOR_DELIVERY:["CANCELLED"]};
router.patch("/orders/:id/status",handle(async(req,res)=>{
 const {status}=req.body;
 const from=Object.keys(NEXT).filter(s=>NEXT[s].includes(status));
 const order=await Order.findOneAndUpdate({_id:req.params.id,status:{$in:from}},{status},{new:true});
 if(!order)return res.status(409).json({message:"That status change is not allowed. Refresh and try again."});
 if(status==="CANCELLED")await restock(order.items);
 res.json(order);
}));

router.patch("/orders/:id/assign",handle(async(req,res)=>{
 const {partnerId}=req.body;
 const partner=mongoose.isValidObjectId(partnerId)&&await User.findOne({_id:partnerId,role:"delivery",active:true,approved:true,available:true});
 if(!partner)return res.status(400).json({message:"Choose an approved partner who is online"});
 const order=await Order.findOneAndUpdate({_id:req.params.id,status:{$in:["READY_FOR_PICKUP","ASSIGNED"]}},{deliveryPartner:partner._id,status:"ASSIGNED"},{new:true});
 order?res.json(order):res.status(409).json({message:"Order is not ready for assignment"});
}));

router.get("/users",handle(async(req,res)=>{
 const filter=["customer","seller","delivery"].includes(req.query.role)?{role:req.query.role}:{};
 res.json(await User.find(filter).sort({createdAt:-1}).limit(500));
}));

router.post("/delivery-partners",handle(async(req,res)=>{
 const {name,email,password,phone=""}=req.body;
 if(![name,email,password,phone].every(v=>typeof v==="string")||!name.trim()||!email.trim()||password.length<8)
  return res.status(400).json({message:"Name, email and password (8+ characters) are required"});
 const clean=email.trim().toLowerCase();
 if(await User.findOne({email:clean}))return res.status(409).json({message:"Email already registered"});
 const user=await User.create({name,email:clean,password:await bcrypt.hash(password,12),phone,role:"delivery",approved:true});
 res.status(201).json({id:user._id,name:user.name,email:user.email});
}));

router.patch("/users/:id",handle(async(req,res)=>{
 const change={};
 if(typeof req.body.approved==="boolean")change.approved=req.body.approved;
 if(typeof req.body.active==="boolean")change.active=req.body.active;
 if(change.approved===false||change.active===false)change.available=false;
 await User.updateOne({_id:req.params.id,role:{$ne:"admin"}},change);
 const user=await User.findOne({_id:req.params.id,role:{$ne:"admin"}});
 // A blocked seller's products leave the store
 if(user&&user.role==="seller"&&change.active===false)await Product.updateMany({seller:user._id},{active:false});
 user?res.json(user):res.status(404).json({message:"User not found"});
}));

router.get("/products",handle(async(req,res)=>res.json(await Product.find().sort({createdAt:-1}).limit(500))));
module.exports=router;
