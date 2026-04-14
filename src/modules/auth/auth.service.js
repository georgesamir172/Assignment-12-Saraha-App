import userModel from '../../db/models/user.model.js';
import {hashSync , compareSync} from "bcrypt" 
import otpGenerator from 'otp-generator';
import nodemailer from "nodemailer";
import jwt  from 'jsonwebtoken';
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';

// const transporter = nodemailer.createTransport({
//   host: "smtp.ethereal.email",
//   port: 587,
//   secure: false, // Use true for port 465, false for port 587
//   auth: {
//     user: "boehski98@123mails.org",
//     // pass: "&6Zd%67Q*yfa#r",
//   },
// });

// export const sendOTP = async (email , otp)=>{
//   const info = await transporter.sendMail({
//     from: 'saraha app',
//     to: email ,
//     subject: "verification",
//     OTP: otp,
//   })
// }
// export const generateOtp = async(email)=>{
//     const otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false });
//     const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now
//     await sendOTP(email, otp);
//     res.status(200).json({message:"otp has been sent to your email and for verification go to /users/verify (put email and otp in the body)"})

// }
let myPrivateKey
export const signUp = async (req,res,next)=>{
    const {firstName, lastName , email , password , age, gender , phone} = req.body

    const emailExist = await userModel.findOne({email})
    if(emailExist){
       throw new Error("email already exists", {cause:409})
    }
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
    });
    const phoneEncrypted = crypto.publicEncrypt(publicKey, Buffer.from(phone)).toString('base64');
    // generateOtp(email)
    // const user = await userModel.create({firstName, lastName , email , password:hashSync(password , 12) , age, gender , phone:phoneEncrypted})
    const user = await userModel.create({firstName, lastName , email , password:hashSync(password , 12) , age, gender , phone})
    res.status(201).json({message:"done"})
} 

export const signUpWithGmail = async (req,res,next)=>{
    const {idToken} = req.body

    const client = new OAuth2Client();
    const ticket = await client.verifyIdToken({
        idToken,
        audience: "840159804894-pjqja98a011vfg35r9lu4u5pg4fjeta8.apps.googleusercontent.com",
    });
    const payload = ticket.getPayload();
    // const userid = payload['sub'];
    const {email , email_verified , name , picture} = payload
    let name_arr = name.split(" ")
    let firstName = name_arr[0]
    let lastName = name_arr[1]
    const emailExist = await userModel.findOne({email})
    if(!emailExist){
        const user = await userModel.create({firstName, lastName , email , confirmed:true , provider: "google"})
        //signin after signup with google
        const token = jwt.sign ({id:user._id , email:user.email} , "MY_SECRET_KEY" , {
            expiresIn:"1 day"
        })

        const refreshToken = jwt.sign ({id:user._id , email:user.email} , "MY_SECRET_KEY2" , {
        expiresIn:"1 year"
        })
        res.status(200).json({message:"done" , data:{token , refreshToken}})
    }
    if(emailExist.provider == "system"){
        throw new Error("Please log in on system only" , {cause:400})
    }
}


export const signIn = async (req,res,next)=>{
    const {email , password} = req.body

    const user = await userModel.findOne({email , provider:"system"})
    if(!user){
       throw new Error("user not exist", {cause:404})
    }
    // if(!user.confirmed){
    //     generateOtp(email)
    //    return res.status(200).json({message:"otp has been sent to your email and for verification go to /users/verify (put email and otp in the body)"})
    // }
    const match = compareSync(password , user.password)
    if(!match){
        throw new Error("invalid password", {cause:400})
    }
    const token = jwt.sign ({id:user._id , email:user.email} , "MY_SECRET_KEY" , {
        expiresIn:"1 day"
    })

    const refreshToken = jwt.sign ({id:user._id , email:user.email} , "MY_SECRET_KEY2" , {
    expiresIn:"1 year"
    })
    res.status(200).json({message:"done" , data:{token , refreshToken}})
} 

export const verifyOtp = async (req,res,next)=>{
    const {email , otp} = req.body
    const user = await userModel.findOne({ email });

    if (!user || user.otp !== req.body.otp) {
    return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (user.otpExpiresAt && new Date() > user.otpExpiresAt) {
    return res.status(401).json({ message: 'OTP expired' });
    }

    user.confirmed = true;
    user.otp = undefined;
    user.otpExpiresAt = undefined;
    await user.save({ validateBeforeSave: false }); // Save the verified status and clear OTP
    return res.status(200).json({ message: 'OTP verified successfully! User registered.' });
} 
