import { Router } from "express";
import * as US from "./user.service.js"
import * as UV from "./user.validation.js"
import { validation } from "../../common/middleware/validation.js";
import { multer_local } from "../../common/middleware/multer.js";
const userRouter = Router()


userRouter.get("/getUser" , US.getUser)

export default userRouter