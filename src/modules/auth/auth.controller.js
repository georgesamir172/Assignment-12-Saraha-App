import { Router } from "express";
import * as US from "./auth.service.js"
import * as UV from "./../users/user.validation.js"
import { validation } from "../../common/middleware/validation.js";
import { multer_local } from "../../common/middleware/multer.js";
const authRouter = Router()


// userRouter.post("/signup" , validation(UV.signUpSchema) , US.signUp)
authRouter.post("/signup" , multer_local().single("attachment") , US.signUp)
authRouter.post("/signup/gmail"  , US.signUpWithGmail)
authRouter.post("/signin" , validation(UV.signInSchema) ,  US.signIn)
authRouter.post("/verify" , US.verifyOtp)


export default authRouter