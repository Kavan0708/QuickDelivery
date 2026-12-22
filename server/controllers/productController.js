const Product=require("../models/Product");
const FIELDS=["name","description","category","price","oldPrice","unit","tag","image","stock","active"];
const pick=body=>Object.fromEntries(FIELDS.filter(k=>body[k]!==undefined).map(k=>[k,body[k]]));
const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const owned=req=>req.user.role==="admin"?{_id:req.params.id}:{_id:req.params.id,seller:req.user.id};
exports.list=async(req,res)=>{try{const filter={active:{$ne:false}};if(typeof req.query.category==="string")filter.category=req.query.category;if(typeof req.query.search==="string")filter.name={$regex:escapeRegex(req.query.search),$options:"i"};res.json(await Product.find(filter).sort({createdAt:-1}).limit(100));}catch(e){res.status(500).json({message:"Could not load products"});}};
exports.create=async(req,res)=>{try{const p=await Product.create({...pick(req.body),seller:req.user.id});res.status(201).json(p);}catch(e){res.status(400).json({message:e.message});}};
exports.update=async(req,res)=>{try{const p=await Product.findOneAndUpdate(owned(req),pick(req.body),{new:true,runValidators:true});p?res.json(p):res.status(404).json({message:"Product not found"});}catch(e){res.status(400).json({message:e.message});}};
// Products are hidden rather than deleted so old orders stay intact.
exports.remove=async(req,res)=>{try{const p=await Product.findOneAndUpdate(owned(req),{active:false},{new:true});p?res.json(p):res.status(404).json({message:"Product not found"});}catch(e){res.status(400).json({message:"Could not remove product"});}};
