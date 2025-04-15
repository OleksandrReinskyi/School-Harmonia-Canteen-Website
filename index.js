/**
 * Abandon hope, all ye who enter here
 */

import express from "express";
import dotenv from "dotenv"
import schedule from "node-schedule"

import connectServer from "./app/api/connectServer.js";

import { errorLogger, redirectMiddleware } from "./app/middlewares/middlewares.js";

import loginRouter from "./app/routers/login.js";
import homeRouter from "./app/routers/home.js"
import logoutRouter from "./app/routers/logout.js"
import orderRouter from "./app/routers/order.js"
import classesRouter from "./app/routers/classes.js"
import menuRouter from "./app/routers/menu.js"
import controlUsersRouter from "./app/routers/control/users.js"
import dashboardRouter from "./app/routers/dashboard.js"
import profileRouter from "./app/routers/profile.js"
import databaseRouter from "./app/routers/control/database.js"
import viewPasswordRouter from "./app/routers/control/passwordView.js"
import exportRouter from "./app/routers/export.js"

import { errorHandler } from "./app/helpers/Helpers.js";
import { setUpDBBackuping } from "./app/services/control/database.js";

dotenv.config();

const app = express();

connectServer(app);

app.use(redirectMiddleware)


app.use("/login",loginRouter)


app.get("/",errorHandler((req,res,next)=>{
    res.redirect("/login")
}))
 

app.use("/home",homeRouter)

app.use("/logout",logoutRouter)

app.use("/order",orderRouter) 

app.use ("/classes",classesRouter)

app.use("/menu",menuRouter)

app.use("/control/users",controlUsersRouter)

app.use("/control/database",databaseRouter);

app.use("/control/viewPass",viewPasswordRouter)

app.use("/dashboard", dashboardRouter)
 
app.use("/profile",profileRouter)

app.use("/export",exportRouter)

setUpDBBackuping()

app.use(errorLogger)