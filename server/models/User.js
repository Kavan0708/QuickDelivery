const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true},
  email:{type:String,required:true,unique:true,lowercase:true,trim:true},
  password:{type:String,required:true,select:false},
  phone:{type:String,default:""},
  role:{type:String,enum:["customer","seller","delivery","admin"],default:"customer"},
  active:{type:Boolean,default:true},      // admin can block an account
  approved:{type:Boolean,default:true},    // sellers and delivery partners need admin approval
  available:{type:Boolean,default:false},  // delivery partner online/offline
  location:{lat:Number,lng:Number,at:Date} // delivery partner, saved only during a delivery
},{timestamps:true});
module.exports=mongoose.model("User",userSchema);
