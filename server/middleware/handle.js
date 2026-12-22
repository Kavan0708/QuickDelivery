// Sends errors from async routes to the Express error handler.
module.exports=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
