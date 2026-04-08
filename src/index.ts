import dotenv from "dotenv";
dotenv.config(); 
import express from "express";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { secret } from "./config.js";
import cors from 'cors'
const port = process.env.PORT || 3000;
const app=express();
app.use(cors());
import {  ContentModel, LinkModel, UserModel } from "./db.js";
import { auth } from "./middleware.js";
app.use(express.json());
app.post("/api/v1/signUp", async function (req, res) {
  const { username, password } = req.body;
  const hashedPass=await bcrypt.hash(password,5);
  
  try {
  const user=  await UserModel.create({
      userName:username,
      passWord:hashedPass // hashed password should go here
    });

    await LinkModel.create({
      is_toBeShared:false,
      link:username,
      userId:user._id
    })

    return res.json({ message: "user singup done succesfully" });

  } catch (error) {
    console.error(error);
    return res.status(409).json({ message: "Error user already exsist" });
  }
});


app.post("/api/v1/signIn",async(req,res)=>{
    const {username,password}=req.body;
    
    const user=await UserModel.findOne({userName:username});
    if(user){
        const isPasswordCorrect = await bcrypt.compare(password, user.passWord);
      if (!isPasswordCorrect) {
       return res.status(400).json("Invalid password");
     }
     const token =jwt.sign({_id:user._id,username:user.userName},secret);
      return res.status(200).json({token});
    }
    else return res.status(400).json({message:"user not found"});
    
})

app.post("/api/v1/content",auth,async(req,res)=>{
      const {title,link,type}=req.body;
      await ContentModel.create({
        title,
        link,
        type,
        userId:(req as any).userId
      })

      return res.json({message:"content posted"})
})

app.get("/api/v1/content",auth,async(req,res)=>{ 
     const userId=(req as any).userId;
  const content=await ContentModel.find({userId:userId}).populate('userId',"userName");
   if(content){
    return res.json({content});
   }
   else return res.json({message:"error occured"});
})

app.delete("/api/v1/content",auth,async(req,res)=>{
  //@ts-ignore
     const userId=req.userId;
     const contentId=req.body.contentId;
     await ContentModel.deleteOne({
      _id:contentId,
      userId
     })
     return res.json("content deleted");
})

app.post("/api/v1/share",auth,async(req,res)=>{
    //@ts-ignore
   const userId=req.userId;
   //@ts-ignore
   //const username=req.username;
   try{
   await LinkModel.updateOne({
      userId:userId
    },{$set:{is_toBeShared:true}});
     
    const username=await UserModel.findOne({
      _id:userId
    })
    
    const link_share=`https://second-brain-frontend-pink.vercel.app/share/${username?.userName}`
    return res.json({link_share})
  }
  catch(e){
      return res.status(500).json(e);
  }

   

    
})

app.get("/api/v1/share/:shareLink",async(req,res)=>{ 
    const username=req.params.shareLink;
     try{
    const isShareable=await LinkModel.findOne({
      link:username as string
    })

    if(isShareable?.is_toBeShared){
      const content=await ContentModel.find({
        userId:isShareable.userId as any
      })

      return res.json({content});
    }
  }catch{

    return res.status(500).json({message:"ghode khull gaye"})
  }
})

//update end point


app.patch("/api/v1/update/content",auth,async(req,res)=>{

  //@ts-ignore
     const userId=req.userId;
     const contentId=req.body.contentId;
     const link=req.body.link;
     const type=req.body.type;
     const title=req.body.title;
     try{
     await ContentModel.findOneAndUpdate({
      _id:contentId,
      userId,
     },{$set:{
      title,
        link,
        type
     }})
     return res.json({message:'content updated succesfully'})
    }catch(e){
      console.log(e);
       return res.status(403).json({message:'ghode khul gye'})
    }
})

app.get("/hi", (req, res) => {
  return res.json({ message: "backend is running fine" });
});


// ============================
// 🚀 START SERVER
// ============================

app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});

