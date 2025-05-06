//Global imports
import express from "express";
import rateLimit from "express-rate-limit"

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { getView, login } from "../controllers/login.js";

const loginLimiter = rateLimit({
    windowMs:5*60*1000,
    max:10,
    message:"Забагато спроб входу. Спробуйте ще раз за 10 хвилин",
    standardHeaders:true,
    legacyHeaders:false,
    skipSuccessfulRequests:true,
    keyGenerator:(req,res)=>{
        return req.body.userName || req.ip
    }
})

const router = new express.Router();


router
.route("")
.get(errorHandler(getView))
.post(loginLimiter,errorHandler(login))

export default router;