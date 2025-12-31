import mongoose, { model, Model,Schema } from "mongoose";
mongoose.connect(process.env.MONGODB_URI);
const UserSchema=new Schema({
    userName:{type:String,unique:true},
    passWord:{type:String,required:true}
}
)
const UserContent=new Schema({
    type:String,
    title:String,
    link:String,
    userId:{type:mongoose.Types.ObjectId,ref:'user'}
})

const LinkSchema=new Schema({
    is_toBeShared:Boolean,
    link:String,
    userId:{type:mongoose.Types.ObjectId,ref:'user', require:true}


})


 export const LinkModel=model('link',LinkSchema);
 export const ContentModel=model('conten',UserContent);
 export const UserModel=model('user',UserSchema);