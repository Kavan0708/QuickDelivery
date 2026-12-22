const Order=require("../models/Order");
const User=require("../models/User");
const Product=require("../models/Product");
async function getStats(){
 const [orders,customers,partners,lowStock]=await Promise.all([
  Order.find({},"status total items createdAt").lean(),
  User.countDocuments({role:"customer"}),
  User.find({role:"delivery"},"approved available active").lean(),
  Product.find({active:{$ne:false},stock:{$lte:5}},"name stock").lean()
 ]);
 const sellersPending=await User.countDocuments({role:"seller",approved:false,active:true});
 const byStatus={},sold={};
 let revenue=0;
 const dayStart=new Date();dayStart.setHours(0,0,0,0);
 let today=0;
 for(const o of orders){
  byStatus[o.status]=(byStatus[o.status]||0)+1;
  if(o.createdAt>=dayStart)today++;
  if(o.status==="DELIVERED")revenue+=o.total;
  if(o.status!=="CANCELLED")for(const i of o.items)sold[i.name]=(sold[i.name]||0)+i.quantity;
 }
 return {
  orders:orders.length,today,revenue,customers,byStatus,sellersPending,
  partners:partners.length,
  partnersOnline:partners.filter(p=>p.active&&p.approved&&p.available).length,
  partnersPending:partners.filter(p=>p.active&&!p.approved).length,
  lowStock:lowStock.map(p=>({name:p.name,stock:p.stock})),
  topProducts:Object.entries(sold).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([name,quantity])=>({name,quantity}))
 };
}
module.exports={getStats};
