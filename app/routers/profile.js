//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { changePasword, getView } from "../controllers/profile.js";



const router = new express.Router();


router
.route("/")
.get(errorHandler(getView))
.post(errorHandler(changePasword))


export default router;