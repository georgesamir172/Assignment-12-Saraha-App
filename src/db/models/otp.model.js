import { string } from 'joi'
import {model , schema} from 'mongoose'

const schema = new schema({
    email:{
        type:String,
        required:true
    },
    otp:{
        type:String,
        required:true
    },
    expiresAt:{
        type:Date,
        index:{ expires:0 }
    }
})
export const OTP = model("otp" , schema)

