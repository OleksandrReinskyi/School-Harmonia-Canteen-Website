//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import {checkAccessWrapper } from "../middlewares/middlewares.js";
import { getMenuUpdatePage, insertIngridientsIntoMenu, updateMenuInfo } from "../controllers/menu.js";
import { SQLaccessTypes } from "../helpers/data.js";


const router = new express.Router();

router.use(checkAccessWrapper(SQLaccessTypes.menu))

router
.route("/")
.get(errorHandler(getMenuUpdatePage))

router
.route("/menuUpdate")
.post(errorHandler(updateMenuInfo)) 

router
.route("/ingridientsUpdate")
.post(errorHandler(insertIngridientsIntoMenu)) 

export default router;