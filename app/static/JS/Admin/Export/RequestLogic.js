import { setUpErrorHandling } from "../../../../helpers/ErrorMessages.js";
import { formatErrors, handleErrors } from "../../../../helpers/ErrorMessages.js";
import { formatData } from "../../../../helpers/Helpers.js";
import { currentMonth,currentYear } from "../../RenderHome.js";

const XLSX = window.xlsx;

/**
 * Makes a request to server to send data for all classes orders for this month and then exports it in .csv file
 * Warning: very resource demanding process 
 */


const exportButton = document.getElementById("export_button");
let url = "/home/export"
let rbgForPrivileged = "f5ce42";

async function exportData(event){
    let response = await fetch(url,{
        method:"POST",
        body:JSON.stringify({
            month: currentMonth,
            year: currentYear
        }),
        headers:{"Content-Type":"application/json"},
        credentials:"include"
    }) 

    if(!response.ok){
        throw await formatErrors(response);
    }

    const data = await response.json();
    const wb = XLSX.utils.book_new();

    for(let index in data){
        const ws = XLSX.utils.aoa_to_sheet([[]]);

        let item = data[index];
        if(Object.keys(item).length == 0){
            continue;
        }
        let days = []; // Create days arr for columns in excel sheet
        for(let i of (((Object.values(item)[0])["orders"]).keys())){
            let index = i+1;
            days.push(`${index<10 ? ("0"+index) : index}.${currentMonth+1}`)
            
        }

        XLSX.utils.sheet_add_aoa(ws,[
            ["Учні",...days]
        ],{origin:-1})
        
        let number = 3;

        for(let pupil in item){
            XLSX.utils.sheet_add_aoa(ws,[
                [pupil,...item[pupil].orders]
            ],{origin:-1})
            if(item[pupil].info.privileged){ //Different color if privileged
                ws[`A${number}`].s = {
                    fill : {fgColor:{rgb:rbgForPrivileged}},

                }
            }
            number++
        }
        XLSX.utils.book_append_sheet(wb,ws,index);
    }

    XLSX.writeFile(wb,`Звіт ${formatData(null,currentMonth,currentYear)}.xlsx`);
}



setUpErrorHandling(window)

exportButton.addEventListener("click", exportData)