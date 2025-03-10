export const SQLTables = { // must have the same values as SQL table "user_type"
    pupil:1,
    teacher:2,
    admin:3
}


export let hourOrderLimit = 9;
export let minuteOrderLimit = 20;

export let backupsPath = "db";  //folder where backups of database are stored

export let myIniFileUse = `--defaults-extra-file="C:\\ProgramData\\MySQL\\MySQL Server 8.0\\my.ini"`

export let transliterationObj = {
    "А": "A", "Б": "B", "В": "V", "Г": "H", "Ґ": "G", "Д": "D", "Е": "E", "Є": "Ye", 
    "Ж": "Zh", "З": "Z", "И": "Y", "І": "I", "Ї": "Yi", "Й": "Y", "К": "K", "Л": "L", 
    "М": "M", "Н": "N", "О": "O", "П": "P", "Р": "R", "С": "S", "Т": "T", "У": "U", 
    "Ф": "F", "Х": "Kh", "Ц": "Ts", "Ч": "Ch", "Ш": "Sh", "Щ": "Shch", "Ь": "", 
    "Ю": "Yu", "Я": "Ya",
    "а": "a", "б": "b", "в": "v", "г": "h", "ґ": "g", "д": "d", "е": "e", "є": "ie", 
    "ж": "zh", "з": "z", "и": "y", "і": "i", "ї": "i", "й": "i", "к": "k", "л": "l", 
    "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", 
    "ф": "f", "х": "kh", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "shch", "ь": "", 
    "ю": "iu", "я": "ia"
};

export let passwordStr = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"


export const SQLaccessTypes = {
    orderForSelf:"canOrderForSelf",
    orderForClass:"canOrderForClass",
    orderForAll:"canOrderForAll",
    dashboard:"canViewDashboard",
    users:"canControlUsers",
    db:"canControlDB",
    menu:"canControlMenu",
    exportDay:"canExportDay",
    exportMonth:"canExportMonth",
    exportWeek:"canExportWeek"
}