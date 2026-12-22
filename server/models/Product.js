const mongoose=require("mongoose");
const productSchema=new mongoose.Schema({
 name:{type:String,required:true,trim:true},
 description:{type:String,default:""},
 category:{type:String,required:true},
 price:{type:Number,required:true,min:0},
 oldPrice:{type:Number,min:0},
 unit:{type:String,default:"1 unit"},
 rating:{type:Number,min:0,max:5},
 tag:{type:String,default:""},
 image:{type:String,default:""},
 stock:{type:Number,default:0,min:0},
 active:{type:Boolean,default:true},
 seller:{type:mongoose.Schema.Types.ObjectId,ref:"User"}
},{timestamps:true});
module.exports=mongoose.model("Product",productSchema);
