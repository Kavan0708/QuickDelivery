const Product=require("../models/Product");
async function restock(lines){
 for(const l of lines)await Product.updateOne({_id:l.product},{$inc:{stock:l.quantity}});
}
module.exports={restock};
