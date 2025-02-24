import fs from "fs"
import path from "path"
import { imgsIngrPath, staticPath } from "../../helpers/data.js";

export function deleteImage(imgPath){
    if(path.join(imgPath) == path.join(imgsIngrPath,staticPath)){
        return;
    }
    fs.unlink(path.join("app/static/",imgPath),(err)=>{
        if(err) throw err;
    });
}

export function getImagePath(req){
    return imgsIngrPath + (req.file ? req.file.filename : staticPath);
} 