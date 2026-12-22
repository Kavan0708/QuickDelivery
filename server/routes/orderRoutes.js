const router=require("express").Router();
const point=p=>Number.isFinite(p?.lat)&&Number.isFinite(p?.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180?{lat:p.lat,lng:p.lng}:undefined;
const ON_THE_WAY=["ASSIGNED","PICKED_UP","OUT_FOR_DELIVERY"];
const mongoose=require("mongoose");
const Order=require("../models/Order");
const Product=require("../models/Product");
const handle=require("../middleware/handle");
const {auth,allow}=require("../middleware/auth");
const {restock}=require("../services/stock");

router.post("/",auth,allow("customer"),handle(async(req,res)=>{
 const {items,address,phone,paymentMethod="COD"}=req.body;
 if(!Array.isArray(items)||!items.length||items.length>50||typeof address!=="string"||!address.trim()||!/^[0-9]{10}$/.test(phone))
  return res.status(400).json({message:"Items, address and a 10-digit phone number are required"});
 if(paymentMethod!=="COD")return res.status(400).json({message:"Only cash on delivery is available right now"});
 if(!items.every(i=>i&&mongoose.isValidObjectId(i.productId)&&Number.isInteger(i.quantity)&&i.quantity>0&&i.quantity<=50))
  return res.status(400).json({message:"Invalid item in cart. Clear the cart and add products again."});
 const lines=[];
 try{
  for(const item of items){
   // Check and reduce stock in one step so two orders cannot take the same unit
   const product=await Product.findOneAndUpdate({_id:item.productId,active:{$ne:false},stock:{$gte:item.quantity}},{$inc:{stock:-item.quantity}},{new:true});
   if(!product){await restock(lines);return res.status(400).json({message:"Product unavailable or insufficient stock"});}
   lines.push({product:product._id,name:product.name,price:product.price,quantity:item.quantity});
  }
  const subtotal=lines.reduce((s,l)=>s+l.price*l.quantity,0);
  const deliveryFee=subtotal>=499?0:29;
  const order=await Order.create({customer:req.user.id,customerName:typeof req.body.name==="string"&&req.body.name.trim()?req.body.name.trim():req.user.name,items:lines,deliveryFee,total:subtotal+deliveryFee,address:address.trim(),destination:point(req.body.destination),phone,paymentMethod});
  res.status(201).json(order);
 }catch(e){await restock(lines);throw e;}
}));

router.get("/mine",auth,handle(async(req,res)=>{
 const orders=await Order.find({customer:req.user.id}).sort({createdAt:-1}).populate("deliveryPartner","name phone location").lean();
 // The partner's location is visible only while this order is on the way
 for(const o of orders)if(o.deliveryPartner&&!ON_THE_WAY.includes(o.status))delete o.deliveryPartner.location;
 res.json(orders);
}));
module.exports=router;
