import { checkForRedirect, formatErrors, formatSciptWarning, scriptError, setUpErrorHandling } from "../../helpers/ErrorMessages.js";
import { formatData } from "../../helpers/Helpers.js";


/**
 * Month export
 */


const XLSX = window.xlsx;
let {Document,Table,Paragraph, TextRun,TableRow,TableCell, HeadingLevel, AlignmentType, VerticalAlign,Packer,WidthType, TableBorders, ShadingType, PageBreak} = window.docx;


const privilegedColorForTeachers = "40f793";


const weekSelect = document.querySelector("#week__select");
const monthInput = document.querySelector("#month__select");

/**
 * Creates document containing orders for all of the classes requested 
 */

function createReportInWord(classes, documentName){
    let sections = [
        {children:[]}
    ]

    for(let cls in classes){
        sections[0].children.push(...createDocumentInWord(classes[cls],cls))
    }
    const doc = new Document({
        sections:sections
    });

    downloadDocument(doc,documentName);
}


/**
 * Creates a table of orders for ONE class in WORD, divided into two tables, if there are more than 17 cells, to display the data conveniently
 */

function  createDocumentInWord(pupilRows,clsName){


    let rows = renderRows(pupilRows);
    const tableFirst = new Table({
        rows:[...rows[0]],
        width:{
            size:100,
            type:WidthType.PERCENTAGE
        }
    })
    let tableSecond;

    if(rows[1][0]){ // if the rows are not null
        tableSecond = new Table({
            rows:[...rows[1]],
            width:{
                size:100,
                type:WidthType.PERCENTAGE
            }
        })
    }

    let title = new Paragraph({
        children:[
            new TextRun({
                text:clsName.trim(),
                bold: true,
                font: "Times New Roman", 
                size: 48,
            },
        )
        ],
        alignment:AlignmentType.CENTER
    })

    let children = [  
        title,
        new Paragraph({children:[]}),        
        tableFirst,
        new Paragraph({children:[]}),
        tableSecond ? tableSecond : new Paragraph({children:[]}),
        new Paragraph({
            children:[
                new PageBreak()
            ]
        })
    ]
    return children;

}


/**
 * Renders rows and always divides them into two arrays, no matter the length 
 */
function renderRows(pupilRows){

    let rows = [[],[]]

        
    for(let pupilRow of pupilRows){
        let row = createRow(pupilRow);
        rows[0].push(row[0])
        rows[1].push(row[1])
    }
    return rows;
}

/**
 * Creates one row, divided into 2 if the length of the cells is more than 17.
 */

function createRow(row){

    let cells = renderCells(row);
    let row1 = new TableRow({
        children:[...cells]
    }) 

    let row2 = null;
    if(cells.length>=17){
        row1 = new TableRow({
            children: [...(cells.slice(0,17))]
        })

        row2 = new TableRow({
            children: [...([cells[0],...cells.slice(17,cells.length)])]
        })
    } 

    return [row1,row2];
}

/**
 * Renders cells based on the row
 */

function renderCells(row){
    let cells = [];
    for(let i in row[0]){
        cells.push(createCell(String(row[0][i]),row[1].color,i==0))
    }
    

    return cells;
}

function createCell(text,color,isFirstCell){
    let widthForFirstCell = {
        size:20,
        type: WidthType.PERCENTAGE
    }
    let widthForOtherCells = {
        size:20,
        type: WidthType.AUTO
    }

    let cell = new TableCell({
        children:[
            new Paragraph({
                children:[
                    new TextRun({
                        text:text.trim(),
                        bold: text.trim() == "+" ? true : false,
                        font: "Times New Roman", 
                        size: 22,
                        break:1
                    },
                )
                ],
                alignment:AlignmentType.CENTER
            })
        ], 
        shading: { fill: color ? color : "ffffff" , type: ShadingType.CLEAR },
        width: isFirstCell ? widthForFirstCell : widthForOtherCells,
        verticalAlign:VerticalAlign.CENTER,
        alignment: AlignmentType.CENTER,
    })

    return cell;
}


/**
 * Downloads the document automatically using self-clicking link
 */

function downloadDocument(doc,documentName){
    Packer.toBlob(doc).then((buffer)=>{
        let file = new File([buffer],documentName,{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"})
        const link = document.createElement("a");

        link.href = URL.createObjectURL(file);
        link.download = `${documentName}.docx`;
        link.click();

        URL.revokeObjectURL(link.href); // free memory from the blob
    });
}


//---------------------------------------------------------------------

/**
 * Creates an excel document for the classes selected
 */

function createReportInExcel(classes,documentName){
    const wb = XLSX.utils.book_new();
    for(let cls in classes){
        createSheetInExcel(wb,classes[cls],cls)
    }

    XLSX.writeFile(wb,`${documentName}.xlsx`);
}

/**
 * Create ONE sheet for ONE class in EXCEL
 */

function createSheetInExcel(wb,rows,cls){

    const ws = XLSX.utils.aoa_to_sheet([[]]);
    
    let number = 3;

    for(let row of rows){
        XLSX.utils.sheet_add_aoa(ws,[
            row[0]
        ],{origin:-1}) // insert row of orders
        
        number++
    }
    XLSX.utils.book_append_sheet(wb,ws,cls);

}


//--------------------------------------------------------------

/**
 * Creates header for the table this way [Students, ...dates, summary]
 */

function createHeader(date,length,exportType){
    let header = ["Учні"];
    let count = 0;
    let tempDate = new Date(date.getTime())

    while(count<length){
        if(exportType=="month"){
            header.push(formatData(tempDate.getUTCDate(),null,null))
        }else{
            header.push(formatData(tempDate.getUTCDate(),tempDate.getUTCMonth(),null))
        }

        tempDate.setUTCDate(tempDate.getUTCDate()+1);
        count++;
    }
    if(exportType=="month"){
        header.push("Пільговик не їв: ")
    }else if (exportType=="week"){
        header.push("Сума: ")
    }
    return header;
}

function findPrivilegeById(privilegedArr,id){
    return (privilegedArr.find((elem)=>elem.id == id))
}

/**
 * Makes a sorted array of pupils with their names out of object with their ids 
 */
function sortData(data){
    let sorted = Object.values(data).sort((a,b) =>{
        return a.info.name.localeCompare(b.info.name,"uk"); 
    })
    return sorted;
}


function createRows(privilegedInfo,pupils,date,type,isManager){
    let rows = [];
    rows.push([createHeader(date,pupils[0]["orders"].length,type),{color:"ffffff"}])

    for(let pupil of pupils){

        let row = [[],{}]
        row[0].push(pupil.info.name)

        let privilege = findPrivilegeById(privilegedInfo,pupil.info.privileged)

        let sum = 0;
        for(let order of pupil.orders){

            if(order != "" && type == "week"){
                sum+= privilege.price
            }else if(order == "Н" && type == "month"){
                sum++;
            }
        }
        let privilegeColor = privilege.color.replace("#","");
        row[1].color = isManager ? privilegeColor: (pupil.info.isNormal ? "ffffff" : privilegedColorForTeachers) ;
        row[0].push(...pupil.orders,sum)


        rows.push(row);
    }
    return rows;
} 
/**
 * Checks the chosen file type
 */

function checkFiletype(){
    let radios =  document.getElementsByName("fileType");
    let fileType;

    for(let item of radios){
        if(item.checked){
            fileType = item.value;
            break;
        }
    }
    return fileType;
}

function formDocument(data, date,documentName,type,isManager){
    let classes = {}
    for(let cls in data.pupils){

        if(Object.keys(data.pupils[cls]).length==0){ // if , for some reason the class is empty
            alert(`У класі ${cls} учні відсутні`)
            continue;
        }
        let sortedPupils = sortData(data.pupils[cls]);
        let rows = createRows(data.privilegedInfo,sortedPupils,date,type,isManager)
        classes[cls] = rows;
    }

    switch(checkFiletype()){
        case "Word":
            createReportInWord(classes,documentName) 
            break;
        case "Excel":
            createReportInExcel(classes,documentName)
            break;
    }
}


/**
 * A plain HTTP request to server 
 */

async function request(data,type,url){
    let response = await fetch(url,{
        credentials:"include",
        method:type,
        body:JSON.stringify(data),
        headers:{
            "Content-Type":"application/json"
        }
    })
    checkForRedirect(response,window);
    if(!response.ok){
        throw formatErrors(response)
    }else{
        return await response.json()
    }
}


/**
 * Month export
 */

export async function handleMonthExport(event,classes,isManager){
    event.preventDefault()

    if(!checkFiletype()){
        throw formatSciptWarning("Виберіть, будь ласка, формат експорту.")
    }

    let requestObj = {
        date:monthInput.value,
        classes: classes
    }
    let data = await request(requestObj,"POST","export/month")

    let selectedDate = new Date(monthInput.value);

    let documentName = `Звіт за ${formatData(null,selectedDate.getMonth(),selectedDate.getFullYear())}`

    formDocument(data,selectedDate,documentName,"month",isManager)
}


/**
 * Week export
 */
export async function handleWeekExport(event,classes,isManager){
    event.preventDefault()

    if(!checkFiletype()){
        throw formatSciptWarning("Виберіть, будь ласка, формат експорту.")
    }

    let selectedElem = weekSelect.value.split("__");

    let endDate = new Date(Number(selectedElem[1]))

    let startDate = new Date(Number(selectedElem[0]));


    let requestObj = {
        start:startDate.getTime(),
        end:endDate.getTime(),
        classes:classes
    }

    let data = await request(requestObj,"POST","/export/week");
    let documentName = `Звіт від ${formatData(startDate.getUTCDate(),startDate.getUTCMonth(),null)}-${formatData(endDate.getUTCDate(),endDate.getUTCMonth(),null)}`

    formDocument(data, new Date(requestObj.start),documentName,"week",isManager)
}

