import  jwt  from "jsonwebtoken";
import { secret } from "./config.js";
import type { Request,Response,NextFunction } from "express";
export function auth(req:Request,res:Response,next:NextFunction){
     const authHeader =req.headers['authorization'];

     if(authHeader){
        

        try{
            const decoded : any=jwt.verify(authHeader as string,secret);
            (req as any).userId=decoded._id;
            (req as any).username=decoded.username;
            next();
        }
        catch{
            return res.json({message:"invalid token"});
        }
     }
     else return res.status(401).json({message:"no token given"})
     
}