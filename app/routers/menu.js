//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { adminOnly } from "../middlewares/middlewares.js";
import { getMenuUpdatePage, updateMenuInfo, updateMenuIngridients, insertIngridientsIntoMenu, deleteIngridientsFromMenu } from "../controllers/menu.js";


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
.delete(adminOnly,errorHandler(deleteIngridientsFromMenu))
.put(adminOnly,errorHandler(insertIngridientsIntoMenu))

export default router;