const router=require("express").Router();
const controller=require("../controllers/productController");
const {auth,allow}=require("../middleware/auth");
const approved=(req,res,next)=>req.user.role!=="seller"||req.user.approved?next():res.status(403).json({message:"Waiting for admin approval"});
router.get("/",controller.list);
router.post("/",auth,allow("seller","admin"),approved,controller.create);
router.patch("/:id",auth,allow("seller","admin"),approved,controller.update);
router.delete("/:id",auth,allow("seller","admin"),approved,controller.remove);
module.exports=router;
