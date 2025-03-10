//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../../helpers/Helpers.js";
import { adminOnly, checkAccess, redirectMiddleware } from "../../middlewares/middlewares.js";
import { createIngridient, deleteIngridient, getView, updateIngridient } from "../../controllers/control/ingridients.js";
import { multerIngridientsUpload } from "../../api/setupMulter.js";



const router = new express.Router();


router
.route("/")
.get((req,res,next)=>{checkAccess(req,res,next,"canControlIngrs")},errorHandler(getView))
.post(adminOnly, multerIngridientsUpload.single("img") ,errorHandler(updateIngridient))
.delete(adminOnly, errorHandler(deleteIngridient))
.put(adminOnly,multerIngridientsUpload.single("img"), errorHandler(createIngridient))



export default router;