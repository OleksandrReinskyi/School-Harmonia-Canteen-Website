import express from "express";
import layouts from "express-ejs-layouts"
import bodyParser from "body-parser";
import path from "path";
import cookieParser from "cookie-parser";
import cors from "cors"
import { accessError } from "../helpers/ErrorMessages.js";



let __dirname = process.cwd();

const mimeTypes = {
    "css": "text/css",
    "js": "application/javascript",
    "json": "application/json",
    "csv": "text/csv",
    "cjs":"application/javascript",
    "mjs":"application/javascript"
};
const allowedModules = ["docx","xlsx-js-style"]


function sendFiles(req,res,pathToFolder){
    let extension = req.params.file.split(".").pop()
    let MIMEType = mimeTypes[extension];

    let base = path.join(__dirname,pathToFolder);
    let filePath = path.resolve(base,req.params.file);
    if (!filePath.startsWith(base) || req.params.file == "data.js") { // allow access from client side scripts to helpers folder, but exclude to data.js, since it is really problematic now to transfer data.js into another folder. 
        return res.status(403).send(accessError.message);
    }

    res.set({"Content-Type":MIMEType})
    res.sendFile(filePath)
}

async function connectServer(app){
    app.use(layouts);

    app.set('view engine',"ejs");
    app.set("views",path.join(__dirname,"app/views"))
    app.use(bodyParser.urlencoded({extended:false}));
    app.use(bodyParser.json())
    app.use(cookieParser());
    app.use(express.json())
    app.use(cors({origin:["localhost:3000"],credentials:true}))

    app.use("/static/:file",(req,res)=>{
        sendFiles(req,res,"static")
    })

    app.use("/utils/:file",(req,res)=>{sendFiles(req,res,"app/utils")})

    app.get("/helpers/:file",(req,res)=>{sendFiles(req,res,"app/helpers")})

    app.use(express.static("app/static"));
    

    app.listen(process.env.PORT,()=>{
        console.log("Listening on "+process.env.PORT);
    })
    

}

export default connectServer;