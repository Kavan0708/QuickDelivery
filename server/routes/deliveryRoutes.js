const router=require("express").Router();
const mongoose=require("mongoose");
const Order=require("../models/Order");
const User=require("../models/User");
const handle=require("../middleware/handle");
const {auth,allow}=require("../middleware/auth");

router.use(auth,allow("delivery"));
const approved=(req,res,next)=>req.user.approved?next():res.status(403).json({message:"Waiting for admin approval"});

router.get("/me",handle(async(req,res)=>{
 const [me,done]=await Promise.all([
  User.findById(req.user.id),
  Order.find({deliveryPartner:req.user.id,status:"DELIVERED"},"partnerEarning deliveredAt").lean()
 ]);
 const dayStart=new Date();dayStart.setHours(0,0,0,0);
 const sum=list=>list.reduce((s,o)=>s+o.partnerEarning,0);
 const todays=done.filter(o=>o.deliveredAt>=dayStart);
 res.json({name:me.name,approved:me.approved,available:me.available,delivered:done.length,earnings:sum(done),todayDelivered:todays.length,todayEarnings:sum(todays)});
}));

router.patch("/availability",approved,handle(async(req,res)=>{
 const available=req.body.available===true;
 await User.updateOne({_id:req.user.id},{available});
 res.json({available});
}));

router.patch("/location",approved,handle(async(req,res)=>{
 const {lat,lng}=req.body;
 if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return res.status(400).json({message:"Invalid location"});
 if(!await Order.exists({deliveryPartner:req.user.id,status:{$in:["ASSIGNED","PICKED_UP","OUT_FOR_DELIVERY"]}}))return res.status(409).json({message:"No active delivery"});
 await User.updateOne({_id:req.user.id},{location:{lat,lng,at:new Date()}});
 res.json({ok:true});
}));

router.get("/orders",approved,handle(async(req,res)=>res.json(await Order.find({deliveryPartner:req.user.id}).sort({updatedAt:-1}).limit(100))));

const PREVIOUS={PICKED_UP:"ASSIGNED",OUT_FOR_DELIVERY:"PICKED_UP",DELIVERED:"OUT_FOR_DELIVERY"};
router.patch("/orders/:id/status",approved,handle(async(req,res)=>{
 const {status}=req.body;
 if(!mongoose.isValidObjectId(req.params.id)||!Object.hasOwn(PREVIOUS,status))return res.status(400).json({message:"Invalid request"});
 const change={status};
 if(status==="DELIVERED")Object.assign(change,{deliveredAt:new Date(),paymentStatus:"PAID",partnerEarning:Number(process.env.DELIVERY_EARNING||40)});
 const order=await Order.findOneAndUpdate({_id:req.params.id,deliveryPartner:req.user.id,status:PREVIOUS[status]},change,{new:true});
 order?res.json(order):res.status(409).json({message:"Order has changed. Refresh and try again."});
}));
module.exports=router;
