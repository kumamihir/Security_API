const BlockedIp = require("../models/Blockedip");

const checkBlockedIP = async(req,res,next)=>{
    try{
        const ip = req.headers["x-forwarded-for"] || req.ip;
        const blocked = await BlockedIp.findOne({ip});
        if(blocked){
            return res.status(403).json({message:"Your IP has been blocked due to suspicious activity !"})

        }
        next();
    }catch(err){
        res.status(500).json({message:"Server error"})
    }

};

module.exports = checkBlockedIP;