import fs from "fs"
import path from "path"

export function deleteImage(imgPath,staticPath){
    if(imgPath == "imgs/"+staticPath){
        return;
    }
    fs.unlink(path.join("app/static",imgPath),(err)=>{
        if(err) throw err;
    });
}

export function getImagePath(req,staticPath){
    return "imgs/" + (req.file ? req.file.filename : staticPath);
}