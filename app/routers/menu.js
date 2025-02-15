//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { adminOnly } from "../middlewares/middlewares.js";
import { getMenuUpdatePage, updateMenuInfo, updateMenuIngridients } from "../controllers/menu.js";


const router = new express.Router();


router
.route("/")
.get(adminOnly,errorHandler(getMenuUpdatePage))
.post(adminOnly,errorHandler(updateMenuIngridients))
.delete(adminOnly,errorHandler(updateMenuIngridients))
.put(adminOnly,errorHandler(updateMenuInfo))

export default router;