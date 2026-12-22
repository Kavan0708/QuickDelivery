const mongoose=require("mongoose");
const STATUSES=["PENDING","CONFIRMED","PREPARING","READY_FOR_PICKUP","ASSIGNED","PICKED_UP","OUT_FOR_DELIVERY","DELIVERED","CANCELLED","REFUNDED"];
const orderSchema=new mongoose.Schema({
 customer:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
 customerName:{type:String,default:""},
 items:[{product:{type:mongoose.Schema.Types.ObjectId,ref:"Product"},name:String,price:Number,quantity:Number}],
 deliveryFee:{type:Number,default:0,min:0},
 total:{type:Number,required:true,min:0},
 address:{type:String,required:true},
 destination:{lat:Number,lng:Number}, // only if the customer shares it
 phone:{type:String,required:true},
 paymentMethod:{type:String,enum:["COD","ONLINE"],default:"COD"},
 paymentStatus:{type:String,enum:["PENDING","PAID","FAILED"],default:"PENDING"},
 status:{type:String,enum:STATUSES,default:"PENDING"},
 deliveryPartner:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
 partnerEarning:{type:Number,default:0},
 deliveredAt:Date
},{timestamps:true});
module.exports=mongoose.model("Order",orderSchema);
module.exports.STATUSES=STATUSES;
