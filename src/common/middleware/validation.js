export const validation = (schema)=>{
    return (req,res,next) =>{


    const {error} = schema.validate(req.body , {abortEarly : false})
    if(error){
        console.log(error);
        return res.status(400).json({message:"Validation Error" , error})
        
    }
    next()
}
}