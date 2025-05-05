//Global imports
import express from "express";
import rateLimit from "express-rate-limit"

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { getView, login } from "../controllers/login.js";

const loginLimiter = rateLimit({
    windowMs:10*60*1000,
    max:7,
    message:"Забагато спроб входу. Спробуйте ще раз за 10 хвилин",
    standardHeaders:true,
    legacyHeaders:false
})

const router = new express.Router();


router
.route("")
.get(errorHandler(getView))
.post(loginLimiter,errorHandler(login))

export default router;