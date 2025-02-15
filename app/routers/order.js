//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { getView, requestFromUser } from "../controllers/order.js";


const router = new express.Router();


router
.route("/")
.get(errorHandler(getView))
.delete(errorHandler(requestFromUser))
.post(errorHandler(requestFromUser))


export default router;