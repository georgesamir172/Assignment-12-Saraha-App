import joi from "joi"

export const signUpSchema = joi.object({
    firstName: joi.string().min(10).max(40).required(),
    lastName : joi.string().min(10).max(40).required(),
    email : joi.string().email().required(),
    password : joi.string().min(6)
}).required()


export const signInSchema = joi.object({
    email : joi.string().email().required(),
    password : joi.string().min(6)
}).required()