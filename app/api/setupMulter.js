import multer from "multer";
import path from "path"
import { imgsIngrPath } from "../helpers/data.js";

const ingridientStorage = multer.diskStorage({
    destination:function(req,file,cb){
        cb(null,`app/static/${imgsIngrPath}`)
    },
    filename:function(req,file,cb){
        const extension = path.extname(file.originalname);
        cb(null, `ingridient-${Date.now()}${extension}`);
    }

})

export const multerIngridientsUpload = multer({storage:ingridientStorage})
