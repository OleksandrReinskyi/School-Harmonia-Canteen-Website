export const SQLUserType = { // must have the same values as SQL table "user_type"
    pupil:1,
    teacher:2,
    admin:3
}

export let imgsIngrPath = "imgs/ingridients/"; // folder where imgs for ingridients are stored

export const staticPath = "static.png"; //the name of an image that is assigned to ingridients if admin didn't provide any image when creating them


export let backupsPath = "db";  //folder where backups of database are stored

export let myIniFileUse = `--defaults-extra-file="C:\\ProgramData\\MySQL\\MySQL Server 8.0\\my.ini"`