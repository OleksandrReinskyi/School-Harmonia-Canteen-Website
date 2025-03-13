import { formatErrors } from "../../../helpers/ErrorMessages.js";
import { formatData } from "../../../helpers/Helpers.js";

/**
 * Month export
 */


const monthInput = document.querySelector("#month-select");
const monthExportButton = document.querySelector("#month__export");

const XLSX = window.xlsx;
let {Document,Table,Paragraph, TextRun,TableRow,TableCell, HeadingLevel, AlignmentType, VerticalAlign,Packer,WidthType, TableBorders, ShadingType} = window.docx;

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

async function handleMonthExport(){
    event.preventDefault()
    let data = await request({date:monthInput.value},"POST","export/month")

    

    let radios =  document.getElementsByName("month-fileType");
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

monthExportButton.addEventListener("click",handleMonthExport)




function createReportInExcel(data){
    let pupils = data.pupils;
    let date = data.date; 
    let privilegedInfo = data.privilegedInfo;

    const wb = XLSX.utils.book_new();

    const ws = XLSX.utils.aoa_to_sheet([[]]);
    let days = []; // Create days arr for columns in excel sheet
    for(let i of (((Object.values(pupils)[0])["orders"]).keys())){
        let index = i+1;
        days.push(formatData(index,date.month,null))
        
    }

    XLSX.utils.sheet_add_aoa(ws,[
        ["Учні",...days]
    ],{origin:-1})
    
    let number = 3;

    for(let pupil in pupils){
        XLSX.utils.sheet_add_aoa(ws,[
            [pupil,...pupils[pupil].orders]
        ],{origin:-1})

            let rbgForPrivileged = (privilegedInfo.find((elem)=>elem.id == pupils[pupil].info.privileged)).color.replace("#","")
            ws[`A${number}`].s = {
                fill : {fgColor:{rgb:rbgForPrivileged}},

            }
        
        number++
    }
    XLSX.utils.book_append_sheet(wb,ws);
    

    XLSX.writeFile(wb,`Звіт ${formatData(null,date.month,date.year)}.xlsx`);
}




/**
 * 
 * WORD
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
            ]}
        ]
    });

    downloadDocument(doc,data);


}

function renderRows(data){
    let date = data.date;
    let rows = [[],[]]
    let header = ["Учні"]; // Create days arr for columns in excel sheet
    for(let i of (((Object.values(data.pupils)[0])["orders"]).keys())){
        let index = i+1;
        header.push(formatData(index,null,null))
        
    }
    
    let headerRow = createRow(header);
    rows[0].push(headerRow[0])
    rows[1].push(headerRow[1])
    
    for(let i in data.pupils){
        let color = (data.privilegedInfo.find((item)=> item.id == data.pupils[i].info.privileged)).color.replace("#","")
        console.log(color)
        let row = createRow([i,...data.pupils[i].orders],color);
        rows[0].push(row[0])
        rows[1].push(row[1])
    }
    return rows;
}

function createRow(data,color){
    let cells = renderCells(data,color);
    let row1 = new TableRow({
        children: [...(cells.slice(0,16))]
    })
    let row2 = new TableRow({
        children: [...([cells[0],...cells.slice(16,cells.length)])]
    })
    return [row1,row2];
}

function renderCells(data,color){
    let cells = [];
    for(let i of data){
        cells.push(createCell(i,color))
    }

    return cells;
}

function createCell(text,color){
    let cell = new TableCell({
        children:[
            new Paragraph({
                children:[
                    new TextRun({
                        text:text,
                        bold: text == "+" ? true : false,
                        font: "Times New Roman", 
                        size: 22
                    })
                ]
            })
        ], 
        shading: { fill: color ? color : "ffffff" , type: ShadingType.CLEAR },
        width:{
            size:50,
            type: WidthType.AUTO
        },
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