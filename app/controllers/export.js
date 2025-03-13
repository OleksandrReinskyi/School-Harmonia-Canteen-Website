export function getView(req,res){
    if(res.locals.access["canExportForAll"]){
        res.render("Admin/Export.ejs")
        return;
    }else if(res.locals.access["canExport"]){
        res.render("Teacher/Export.ejs")
        return;
    }

}