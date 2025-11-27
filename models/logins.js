const mongoose=require('mongoose');
const bcrypt=require('bcrypt');

const loginSchema=new mongoose.Schema({
    username:{
        type:String,
        required:true,
        unique:true,
    },password:{
        type:String,
        required:true,
    },email:{
        type:String,
        required:true,
    },phone:{
        type:Number,
        required:true,
        unique:true,
    },
})

loginSchema.pre('save',async function(){
    const person=this;
    if(!person.isModified('password')){return;}
    try{
        const salt=await bcrypt.genSalt(10);
        const hashedPassword=await bcrypt.hash(person.password,salt);
        person.password=hashedPassword;
    }catch(err){
        throw err;
    }
})

loginSchema.methods.compare=async function(password){
    try{
        const isMatch=await bcrypt.compare(password,this.password);
        return isMatch;
    }catch(err){
        throw err;
    }
}

const Login=mongoose.model('Login',loginSchema);
const adminLogin=mongoose.model('adminLogin',loginSchema);
module.exports={Login,adminLogin};

//user.js (for schemas)