import { formatErrors, formatSciptWarning, setUpErrorHandling } from "../../../helpers/ErrorMessages.js";
import { formatData } from "../../../helpers/Helpers.js";

/**
 * Month export
 */


const monthInput = document.querySelector("#month__select");
const monthExportButton = document.querySelector("#month__export");

const XLSX = window.xlsx;
let {Document,Table,Paragraph, TextRun,TableRow,TableCell, HeadingLevel, AlignmentType, VerticalAlign,Packer,WidthType, TableBorders, ShadingType} = window.docx;


let privilegedColorForTeachers = "40f793";

/**
 * Creates report of orders for ONE class in WORD, divided into two tables to display the data conveniently
 */
function createReportInWord(data){
    let rows = renderRows(data);
    const tableFirst = new Table({
        rows:[...rows[0]],
        width:{
            size:100,
            type:WidthType.PERCENTAGE
        }
    })

    const tableSecond = new Table({
        rows:[...rows[1]],
        width:{
            size:100,
            type:WidthType.PERCENTAGE
        }
    })
    
    const doc = new Document({
        sections:[
            {children:[
                tableFirst,
                new Paragraph({children:[]}),
                tableSecond
            ]} // new section is a new group that can be placed on new page (properties:{type:SectionType.CONTINUOUS})
        ]
    });

    downloadDocument(doc,data);


}

function renderRows(data){

    let rows = [[],[]]

    let header = createHeader(data.pupils);
    
    let headerRow = createRow(header);
    rows[0].push(headerRow[0])
    rows[1].push(headerRow[1])
    
    for(let i in data.pupils){
        let color = privilegedColorForTeachers;
        if(data.managerExport){
            color = findPrivilegeById(data.privilegedInfo,data.pupils[i].info.privileged).color.replace("#","") 
        }


        let row = createRow([i,...data.pupils[i].orders],color);
        rows[0].push(row[0])
        rows[1].push(row[1])
    }
    return rows;
}

function createRow(data,color){
    let cells = renderCells(data,color);
    let row1 = new TableRow({
        children:[...cells]
    }) 

    let row2 = new TableRow({
        children:[]
    })
    if(cells.length>=16){
        row1 = new TableRow({
            children: [...(cells.slice(0,16))]
        })

        row2 = new TableRow({
            children: [...([cells[0],...cells.slice(16,cells.length)])]
        })
    } 

    return [row1,row2];
}

function renderCells(data,color){
    let cells = [];
    for(let i in data){
        cells.push(createCell(data[i],color,i==0))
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
                        bold: text == "+" ? true : false,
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

function downloadDocument(doc,data){
    Packer.toBlob(doc).then((buffer)=>{
        let documentName = `Звіт за ${formatData(null,data.date.month,data.date.year)}`

        let file = new File([buffer],documentName,{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"})
        const link = document.createElement("a");

        link.href = URL.createObjectURL(file);
        link.download = `${documentName}.docx`;
        link.click();
    });
}


//---------------------------------------------------------------------


/**
 * Create ONE sheet from ONE class in EXCEL
 */
function createReportInExcel(data){
    let pupils = data.pupils;
    let date = data.date; 

    const wb = XLSX.utils.book_new();

    const ws = XLSX.utils.aoa_to_sheet([[]]);

    let header = createHeader(data.pupils);

    XLSX.utils.sheet_add_aoa(ws,[
        [...header]
    ],{origin:-1}) // insert header (pupils, ...days)
    
    let number = 3;

    for(let pupil in pupils){
        XLSX.utils.sheet_add_aoa(ws,[
            [pupil,...pupils[pupil].orders]
        ],{origin:-1}) // insert row of orders

        let color = findPrivilegeById(data.privilegedInfo,data.pupils[pupil].info.privileged).color.replace("#","");

        ws[`A${number}`].s = {
            fill : {fgColor:{rgb:color}},

        } // color appropriately
        
        number++
    }
    XLSX.utils.book_append_sheet(wb,ws);
    

    XLSX.writeFile(wb,`Звіт ${formatData(null,date.month,date.year)}.xlsx`);
}


//--------------------------------------------------------------


function createHeader(daysArr){
    let header = ["Учні"]; // Create days arr for columns in excel sheet
    for(let i of (((Object.values(daysArr)[0])["orders"]).keys())){
        let index = i+1;
        header.push(formatData(index,null,null).replace(".",""))
        
    }
    return header;
}

function findPrivilegeById(privilegedArr,id){
    return (privilegedArr.find((elem)=>elem.id == id))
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
    if(!response.ok){
        throw formatErrors(response)
    }else{
        return await response.json()
    }
}

/**
 * Structures everything to make export in format that user has chosen
 */

async function handleMonthExport(event,managerExport){
    event.preventDefault()
    let data = await request({date:monthInput.value},"POST","export/month")

    let selectedDate = new Date(monthInput.value);
    data.date = {
        month: selectedDate.getMonth(),
        year: selectedDate.getFullYear()
    }

    let radios =  document.getElementsByName("fileType");
    let fileType;

    for(let item of radios){
        if(item.checked){
            fileType = item.value;
            break;
        }
    }
    
    switch(fileType){
        case "Word":
            createReportInWord(data) 
            break;
        case "Excel":
            createReportInExcel(data)
            break;
    }
}






/**
 * Week export
 */
const weekSelect = document.querySelector("#week__select");
const week__export = document.querySelector("#week__export");




async function handleWeekExport(event){
    event.preventDefault()
    let selectedElem = weekSelect.value.split("__");
    let data = {
        start:selectedElem[0],
        end:selectedElem[1]
    }

    let response = await request(data,"POST","/export/week")
    console.log(response)
}


monthExportButton.addEventListener("click",handleMonthExport)
week__export.addEventListener("click",handleWeekExport)

setUpErrorHandling(window)