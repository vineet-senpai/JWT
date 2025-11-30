const jwt=require('jsonwebtoken');
const mongoose=require('mongoose');

const jwtAuthMiddleware=async(req,res,next)=>{
    const authorization=req.headers.authorization;
    
    // Passing messages as queries
    if(!authorization) return res.status(401).json({error:'Authorization denied'});
    const token=authorization.split(' ')[1];
    if(!token) return res.status(401).json({error:'Token not found'});

    //Decoding token
    try{
        const decoded=await jwt.verify(token,process.env.JWT_SECRET);
        req.user=decoded;
        next();
    }catch(err){
        res.status(403).json({error:'Invalid Token/Expired Token'});
    }
}

const generateToken=(payload)=>{
    return jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:600});
}

module.exports={jwtAuthMiddleware,generateToken};