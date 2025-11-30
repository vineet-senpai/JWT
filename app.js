require('dotenv').config();
const express = require('express');
const app= express();
const path = require('path');
const port = process.env.PORT || 3000;
const mongoose=require('mongoose');
const {Login,adminLogin}=require('./models/logins.js');
const {jwtAuthMiddleware,generateToken}=require('./jwt.js');

app.set('views',path.join(__dirname,'views'));
app.set('view engine','ejs');
app.use(express.urlencoded({extended:true}));
app.use(express.json());

async function connectDB(){
    await mongoose.connect(process.env.MONGO_LOCAL_URL);
    // await mongoose.connect(process.env.MONGO_URL);
}

// GET REQUESTS
app.get('/',(req,res)=>{
    res.render('home.ejs');
})

app.get('/login',(req,res)=>{
    res.render('login.ejs');
})

app.get('/signup',(req,res)=>{
    res.render('signup.ejs')
})

app.get('/signup/admin',(req,res)=>{
    res.render('adminSignup.ejs')
})

app.get('/records',jwtAuthMiddleware,async(req,res)=>{
    const role=req.user.role;
    if(role=='admin'){
        const records=await Login.find({});
        res.status(200).json({records});
    }
})

// app.get('/profile',jwtAuthMiddleware,async(req,res)=>{
//     const {id,role}=req.user;
//     if(role){
//         const profile=await Login.findById(id);
//         res.status(200).json({profile});
//     }
// })

app.get('/profile', jwtAuthMiddleware, async (req, res) => {
    const { id } = req.user;
    const profile = await Login.findById(id);
    return res.status(200).json({ profile });
});

// POST REQUESTS
app.post('/signup',async(req,res)=>{
    const{username,password,email,phone}=req.body;
    try{
        const user=await Login.create({username,password,email,phone});
        payload={
            role:'user',
            id:user.id,
            username:user.username
        }
        const token=generateToken(payload);
        res.status(200).json({user:user,token:token});
    }catch(err){
        res.status(500).json({error:err.message});
    }
})

app.post('/login',async(req,res)=>{
    const{username,password}=req.body;
    try{
        const user=await Login.findOne({username})
        if(!user) return res.status(401).json({error:"Username not found"});
        const matchPassword=user.compare(password);
        if(!matchPassword) return res.status(401).json({error:"Password doesn't match"});
        const payload={
            role:'user',
            id:user.id,
            username:user.username
        }
        const token=await generateToken(payload);
        res.status(200).json({user:user,token:token});
    }catch(err){
        res.status(500).json({error:'Internal server error'});
    }
})

// Admin Login route
app.post('/login/admin',async(req,res)=>{
    const{username,password}=req.body;
    try{
        const admin=await adminLogin.findOne({username});
        if(!admin) return res.status(401).json({error:"Username not found"});
        const matchPassword=admin.compare(password);
        if(!matchPassword) return res.status(401).json({error:"Password doesn't match"});
        const payload={
            role:'admin',
            id:admin.id,
            username:admin.username
        }
        const token=await generateToken(payload);
        res.status(200).json({admin:admin,token:token});
    }catch(err){
        res.status(500).json({error:'Internal server error'});
    }
})

connectDB()
.then(()=>{
    console.log('Database Connected')
    app.listen(port,()=>{
        console.log(`Connected to port ${port}`);
    })
}).catch((err)=>{
    console.log(err);
})