//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { adminOnly } from "../middlewares/middlewares.js";
import { getMenuUpdatePage, updateMenuInfo, changeMenuIngridients, updateMenuIngridients } from "../controllers/menu.js";


const router = new express.Router();


router
.route("/")
.get(adminOnly,errorHandler(getMenuUpdatePage))

router
.route("/menuUpdate")
.post(adminOnly,errorHandler(updateMenuInfo)) 

router
.route("/ingridientsUpdate")
.post(adminOnly,errorHandler(updateMenuIngridients)) 
.delete(adminOnly,errorHandler(changeMenuIngridients))
.put(adminOnly,errorHandler(changeMenuIngridients))

export default router;