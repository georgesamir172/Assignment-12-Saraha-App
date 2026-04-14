import userModel from '../../db/models/user.model.js';
import jwt  from 'jsonwebtoken';


export const getUser = async (req,res,next)=>{
    const { token } = req.headers
    const decoded = jwt.verify(token , "MY_SECRET_KEY")

    const user = await userModel.findById(decoded.id).select('-password')
    if(!user){
       throw new Error("user not exist", {cause:404})
    }
    // const buffer = Buffer.from(user.phone, 'base64');
    // const phoneDecrypted = crypto.privateDecrypt(
    //   {
    //     key: myPrivateKey,
    //     padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
    //   },
    //   buffer
    // );
    // const phoneDecrypted = crypto.privateDecrypt(privateKey, Buffer.from(user.phone, 'base64')).toString();
    // res.status(200).json({message:"done" , data:{user , phoneDecrypted}})
    res.status(200).json({message:"done" , data:{user}})

} 