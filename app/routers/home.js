//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { getView } from "../controllers/home.js";



const router = new express.Router();


router
.route("/")
.get(errorHandler(getView))



export default router;