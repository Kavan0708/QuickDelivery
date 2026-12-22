const router=require("express").Router();
const mongoose=require("mongoose");
const Order=require("../models/Order");
const Product=require("../models/Product");
const handle=require("../middleware/handle");
const {auth,allow}=require("../middleware/auth");

router.use(auth,allow("seller"),(req,res,next)=>req.user.approved?next():res.status(403).json({message:"Waiting for admin approval"}));

const myProducts=id=>Product.find({seller:id}).sort({createdAt:-1});
// A seller sees only their own lines and no customer address or phone.
async function myOrders(sellerId){
 const mine=new Set((await myProducts(sellerId)).map(p=>String(p._id)));
 const orders=await Order.find({"items.product":{$in:[...mine].map(id=>new mongoose.Types.ObjectId(id))}}).sort({createdAt:-1}).limit(200).lean();
 return orders.map(o=>{
  const items=o.items.filter(i=>mine.has(String(i.product)));
  return {_id:o._id,createdAt:o.createdAt,status:o.status,items,total:items.reduce((s,i)=>s+i.price*i.quantity,0),canUpdate:items.length===o.items.length};
 });
}

router.get("/products",handle(async(req,res)=>res.json(await myProducts(req.user.id))));
router.get("/orders",handle(async(req,res)=>res.json(await myOrders(req.user.id))));

const PREVIOUS={CONFIRMED:"PENDING",PREPARING:"CONFIRMED",READY_FOR_PICKUP:"PREPARING"};
router.patch("/orders/:id/status",handle(async(req,res)=>{
 const {status}=req.body;
 if(!mongoose.isValidObjectId(req.params.id)||!Object.hasOwn(PREVIOUS,status))return res.status(400).json({message:"Invalid request"});
 const own=(await myOrders(req.user.id)).find(o=>String(o._id)===req.params.id);
 if(!own?.canUpdate)return res.status(403).json({message:"Admin handles orders that include other sellers"});
 const order=await Order.findOneAndUpdate({_id:req.params.id,status:PREVIOUS[status]},{status},{new:true});
 order?res.json({status:order.status}):res.status(409).json({message:"Order has changed. Refresh and try again."});
}));
module.exports=router;
