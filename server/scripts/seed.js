// Creates the first admin account and sample products. Safe to run more than once.
require("dotenv").config({path:require("path").join(__dirname,"..",".env")});
const bcrypt=require("bcryptjs");
const mongoose=require("mongoose");
const connectDatabase=require("../config/database");
const User=require("../models/User");
const Product=require("../models/Product");

const img=id=>`https://images.unsplash.com/photo-${id}?w=700`;
const products=[
 ["Farm Fresh Avocados","Groceries",149,179,"2 pieces",4.8,"Bestseller","1523049673857-eb18f1d7b578"],
 ["Strawberry Delight Cake","Food",399,450,"500 g",4.9,"Popular","1578985545062-69928b1d9587"],
 ["Daily Essentials Basket","Groceries",249,299,"1 pack",4.7,"Value pack","1542838132-92c53300491e"],
 ["Wireless Headphones","Electronics",1299,1599,"1 unit",4.6,"Trending","1505740420928-5e560c06d30e"],
 ["Fresh Garden Flowers","Home",299,349,"1 bouquet",4.8,"Fresh pick","1490750967868-88aa4486c946"],
 ["Classic Running Shoes","Fashion",1899,2299,"1 pair",4.5,"New","1542291026-7eec264c27ff"],
 ["Organic Green Apples","Groceries",119,149,"500 g",4.7,"Organic","1560806887-1e4cd0b6cbd6"],
 ["Everyday Skincare Set","Fashion",549,699,"3 items",4.6,"Limited offer","1608248543803-ba4f8c70ae0b"]
].map(([name,category,price,oldPrice,unit,rating,tag,photo])=>({name,category,price,oldPrice,unit,rating,tag,image:img(photo),stock:50}));

(async()=>{
 const {ADMIN_EMAIL,ADMIN_PASSWORD}=process.env;
 if(!ADMIN_EMAIL||!ADMIN_PASSWORD||ADMIN_PASSWORD.length<8)throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in server/.env");
 await connectDatabase();
 const email=ADMIN_EMAIL.trim().toLowerCase();
 const existing=await User.findOne({email});
 if(!existing){await User.create({name:"Admin",email,password:await bcrypt.hash(ADMIN_PASSWORD,12),role:"admin"});console.log("Admin created:",email);}
 else console.log(existing.role==="admin"?"Admin already exists":`WARNING: ${email} is already a ${existing.role} account. Use a different ADMIN_EMAIL.`);
 for(const p of products)if(!await Product.exists({name:p.name}))await Product.create(p);
 console.log("Sample products ready");
 await mongoose.disconnect();
})().catch(e=>{console.error(e.message);process.exit(1);});
