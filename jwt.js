const jwt=require('jsonwebtoken');
const mongoose=require('mongoose');

const jwtAuthMiddleware=async(req,res,next)=>{
    const authorization=req.headers.authorization;
    
    // Passing messages as queries
    if(!authorization) return res.redirect('/login?message=Authorization not found');;
    const token=authorization.split(' ')[1];
    if(!token) return res.redirect('/login?message=Token not found');;

    //Decoding token
    try{
        const decoded=await jwt.verify(token,process.env.JWT_SECRET);
        req.user=decoded;
        next();
    }catch(err){
        res.status(401).json({error:'Token verification unsuccessful'})
    }
}

const generateToken=async(payload)=>{
    token = await jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:600});
}

module.exports={jwtAuthMiddleware,generateToken};