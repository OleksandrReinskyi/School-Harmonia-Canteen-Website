import { checkForRedirect, formatErrors, formatSciptWarning, scriptError, setUpErrorHandling } from "../../helpers/ErrorMessages.js";
import { formatData } from "../../helpers/Helpers.js";


/**
 * Month export
 */


const XLSX = window.xlsx;
let {Document,Table,Paragraph, TextRun,TableRow,TableCell, HeadingLevel, AlignmentType, VerticalAlign,Packer,WidthType, TableBorders, ShadingType, PageBreak} = window.docx;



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




class Range{

    constructor(tablesBody,tablesControls,classes){
        this.startDate = null;
        this.endDate = null;
        this.classes = classes;
        this.fileFormat = null;
        this.showPrice = false;
        this.showNormal = false;
        this.showPrivileged = false;
        
        this.tablesBody = tablesBody;
        this.tableControls = tablesControls;
        this.renderControls();

        this.tableRows = {};

        this.tableControls.addEventListener("change",this.handleChange.bind(this))
        this.tableControls.addEventListener("click",this.handleClick.bind(this))
        

        this.tables = [];


    }

    renderControls(){
        let controls = ``;

        let otherControls = `
        <div class="form__block">
            <div class="form__subBlock">
                <input type="checkbox" id="price-checkbox" data-type="price"> 
                <label for="price-checkbox" class="form__label"> Відобразити ціну</label>
            </div>
            <div class="form__subBlock">
                <input type="checkbox" id="normal-checkbox" data-type="normal"> 
                <label for="normal-checkbox" class="form__label"> Відобразити не пільговиків</label>
            </div>
            <div class="form__subBlock">
                <input type="checkbox" id="privileged-checkbox" data-type="privileged"> 
                <label for="privileged-checkbox" class="form__label"> Відобразити пільговиків</label>
            </div>
            <div class="form__subBlock">
                <button class="form__button" data-type="showInfo">Показати</button>
            </div>
        </div>
        `

        let dateControls = `
        <div class="form__block" id="date-controls">
            <div class="form__subBlock">
                <label for="start-date" class="form__label">Початок: </label>
                <input type="date" id="start-date" class="form__input" data-type="date">
            </div>
            <div class="form__subBlock">
                <label for="end-date" class="form__label">Кінець: </label>
                <input type="date" class="form__input" id="end-date" data-type="date">
            </div>

        </div>

        
        `

        let fileTypeControls = `
        <div class="form__block">
            <div class="form__subBlock">
                <input type="radio" required id="radio-word" name="fileType"  value="Word" data-type="fileFormat"> 
                <label for="radio-word" class="form__label">Word</label>     
            </div>
            <div class="form__subBlock">
                <input type="radio" required id="radio-excel" name="fileType" value="Excel" data-type="fileFormat">
                <label for="radio-excel" class="form__label">Excel</label>
            </div>
            <div class="form__subBlock">
                <button class="form__button" data-type="export">Експортувати</button>
            </div>
        </div>`


      
        controls += dateControls;
        controls += otherControls;
        controls += fileTypeControls;

        this.tableControls.insertAdjacentHTML("beforeend",controls);
    }

 


    handleChange(event){
        let target = event.target;
        let inputType = target.getAttribute("data-type");

        switch(inputType){
            case "date":
                this.updateDate(target)
                break;
        }
    }

    async handleClick(event){
        let target = event.target;
        let inputType = target.getAttribute("data-type");

        switch(inputType){
            case "export":
                this.export()
                break;
            case "showInfo":
                let data = await this.request();
                console.log(data)
                this.createRows(data);
                this.renderTables();
                break;
            case "fileFormat":
                this.fileFormat = target.value;
                break;
            case "price":
                this.showPrice = target.checked;
                break;
            case "normal":
                this.showNormal = target.checked;
                break;
            case "privileged":
                this.showPrivileged = target.checked;
                break;
        }
    }

    updateDate(target){
        let id = target.getAttribute("id");
        if(id == "end-date"){
            this.endDate = target.value;
        }else{
            this.startDate = target.value;
        }
    }

    async request(){
        let data = {
            start:this.startDate,
            end:this.endDate,
            classes: this.classes,
            price : this.showPrice,
            normal: this.showNormal,
            privileged: this.showPrivileged
        }

        if(!data.start || !data.end || (!data.normal && !data.privileged) || data.classes.length == 0){
            throw formatSciptWarning("Введіть більше даних!");
        }

        let response = await fetch("/export",{
            credentials:"include",
            method:"POST",
            body:JSON.stringify(data),
            headers:{
                "Content-Type":"application/json"
            }
        })

        checkForRedirect(response,window);
        if(!response.ok){
            throw formatErrors(response)
        }else{
            //?????
            return await response.json()
        }
    }

    renderTables(){
        this.tables.length = 0;
        this.tablesBody.innerHTML = "";

        for(let row in this.tableRows){
            let table = new TableElement(this.tableRows[row],row);
            this.tables.push(table);
            this.tablesBody.insertAdjacentElement("beforeend",table.table);
        }
    }


    createRows(data){
        let {exportData,privileges,currentPrivileges,headers} = data;

        let globalRows = {}
        for(let cls in exportData){
            let classRow = [headers];
            let sortedPupilEntries = Helpers.sortPupils(exportData[cls])
            
            for(let ppl in sortedPupilEntries){
                let pupil = sortedPupilEntries[ppl];
                let color = currentPrivileges.find(elem => elem.id == pupil.info.privileged).color;
                let row = [
                    {
                        value: pupil.info.name,
                        color:color,
                        price:0
                    }
                ]
                let index = 0;
                let generalPrice = 0;
                let generalOrders = 0;
                for(let order of pupil.orders){
                    let price = order.privilege ? privileges[index][order.privilege] : 0;
                    let rowValue = {
                        value:order.ordered,
                        color: color,
                        price: price 
                    }
                    row.push(rowValue);
                    generalPrice+=price;
                    index++;
                    generalOrders += order.ordered == "+" ? 1 : 0
                }
                row.push({
                    value:generalOrders,
                    color:color,
                    price:0
                },{
                    value:generalPrice,
                    color:color,
                    price:generalPrice
                })

                classRow.push(row);
            }
            globalRows[cls] = classRow;
        }
        this.tableRows = globalRows;
    }

    
    export(){}


}

class Helpers{
    static sortPupils(data){
        let sorted = Object.values(data).sort((a,b) =>{
            return a.info.name.localeCompare(b.info.name,"uk"); 
        })
        return sorted;
    }
    static sortClasses(data){
        let sorted = Object.keys(data).sort((a,b) =>{
            return Number(a.replace(/\-./g,"")) - Number(b.replace(/\-./g,"")); 
        })
        return sorted; // sorted
    }


}

class TableElement{
    constructor(rows,title){
        this.rows = rows;
        this.title = title;
        this.createTable();
        this.renderBody();
    }
    createTable(){
        this.table = document.createElement("div");
        this.table.classList.add("table");


        this.tableBody = document.createElement("div")
        this.tableBody.classList.add("table__body")
        this.table.insertAdjacentElement("beforeend",this.tableBody);
    }
    renderBody(){
        for(let i = 0; i < this.rows.length; i++){
            let row = `
            <div class="table__row">
            `

            for(let j = 0; j<this.rows[i].length;j++){
                if(i == 0){ //headers
                    row += this.createCell({value:this.rows[i][j],color:"#ffffff",price:0})
                }else{
                    row += this.createCell(this.rows[i][j]);
                }
            }
            row+= `</div>`
            this.tableBody.insertAdjacentHTML("beforeend",row);
        }
    }

    createCell({value,color,price}){
        return `
        <div class="table__cell" data-bgColor="${color}" data-price="${price}">${value}</div>
        `
    }

}

class adminRange{
    constructor(range,classes){
        this.range = range,
        this.possibleClasses = classes
        this.range.tableControls.addEventListener("click",this.handleClick.bind(this))
        this.renderClassesButtons();
    }

    handleClick(event){
        let target = event.target;
        let inputType = target.getAttribute("data-type");

        switch(inputType){
            case "chooseClass":
                this.chooseClass(target);
                break;
            case "chooseAllClasses":
                this.chooseAllClasses();
                break;
        }
    }

    renderClassesButtons(){
        let classes = `
        <section id="form__classes" class="form__block">
            <button id="classes__all" class="form__button" data-type="chooseAllClasses">
                Вибрати всі класи
            </button>`

        let classesBody = `<div id="classes__body">`;
        for(let par in this.possibleClasses){
            let parralel = `<div class="classes__row"> `
            for(let cls of this.possibleClasses[par]){
                parralel += `<div class="classes__item" data-classId=${cls.id} data-type="chooseClass">${cls._name}</div>`
            }
            parralel+= "</div>"
            classesBody+=parralel;
        }


        classesBody+="</div>"
        classes += classesBody;
        classes += "</section>";

        this.range.tableControls.querySelector(".form__title").insertAdjacentHTML("afterend",classes);
    }

    chooseClass(target){
        let value = target.getAttribute("data-classid");
        let index = this.range.classes.findIndex(elem=>elem==value)
        if(index != -1){
            this.range.classes.splice(index,1);
            target.classList.remove("chosen");
        }else{
            this.range.classes.push(value);
            target.classList.add("chosen");
        }
    }

    chooseAllClasses(){
        this.range.classes.length = 0;
        this.range.tableControls.querySelectorAll(`[data-type="chooseClass"]`).forEach(elem=>{
            this.chooseClass(elem);
        })
    }
}

document.addEventListener("DOMContentLoaded",(event)=>{
    let data = window.serverData;
    let tables = document.querySelector("#export__tables");
    let tablesControls = document.querySelector("#tables__controls")
    let range = new adminRange(new Range(tables,tablesControls,[]),data)
})

setUpErrorHandling(window);