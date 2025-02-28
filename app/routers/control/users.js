//Global imports
import express from "express";

//Local imports
import { adminOnly, redirectMiddleware } from "../../middlewares/middlewares.js";
import { test } from "../../controllers/control/users.js";
import { errorHandler } from "../../helpers/Helpers.js";



const router = new express.Router();


router
.route("/")
.get(adminOnly,errorHandler(test))



export default router;