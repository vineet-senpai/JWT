require('dotenv').config();
const express = require('express');
const app= express();
const path = require('path');
const port = process.env.PORT || 8080;
const mongoose=require('mongoose');
const {Login,adminLogin}=require('./models/logins.js');
const {jwtAuthMiddleware,generateToken}=require('./jwt.js');

app.set('views',path.join(__dirname,'views'));
app.set('view engine','ejs');
app.use(express.urlencoded({extended:true}));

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
    const {role}=req.user.role;
    console.log(`records verified ${role}`);
    res.render('records.ejs');
})

app.get('/profile',jwtAuthMiddleware,async(req,res)=>{
    res.render('profile.ejs');
})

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
        const token=await generateToken(payload);
        res.status(200).json({response:user,token:token});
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
        if(!matchPassword) return res.status(401).json({error:"Password doesn't not found"});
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
        const matchPassword=user.compare(password);
        if(!matchPassword) return res.status(401).json({error:"Password doesn't not found"});
        const payload={
            role:'admin',
            id:user.id,
            username:user.username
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