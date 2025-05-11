import { checkForRedirect, formatErrors, formatSciptWarning, setUpErrorHandling } from "../../helpers/ErrorMessages.js";


/**
 * Month export
 */


const XLSX = window.xlsx;
let {Document,Table,Paragraph, TextRun,TableRow,TableCell, AlignmentType, VerticalAlign,Packer,WidthType, ShadingType, PageBreak, PageOrientation} = window.docx;



export class Range{

    constructor(tablesBody,tablesControls,classes,privileges,isPupil){
        this.startDate = null;
        this.endDate = null;
        this.classes = classes;
        this.fileFormat = null;
        this.showPrice = null;
        this.showNormal = null;
        this.showPrivileged = null;

        this.isPupil = isPupil;
        
        this.tablesBody = tablesBody;
        this.tableControls = tablesControls;
        this.renderControls();

        this.tableRows = {};
        this.privileges = privileges;
        this.privilegeRows = {}

        this.tableControls.addEventListener("change",this.handleChange.bind(this))
        this.tableControls.addEventListener("click",this.handleClick.bind(this))


        this.tables = [];
        this.renderPrivilegesTable();


    }

    renderControls(){
        let controls = ``;

        let otherControls="";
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
        
    `

        let showButton = `
                <div class="form__subBlock">
                    <button class="form__button" data-type="showInfo">Показати</button>
                </div>`

        if(!this.isPupil){
            otherControls=`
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
                ${showButton}
            </div>`
        }else{
           dateControls+=showButton 
        }

        dateControls+="</div>"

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

    async showInfo(){
        let data = await this.request();
        this.createRows(data);
        this.renderTables();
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
                if(Object.keys(this.tableRows).length == 0) {
                    throw formatSciptWarning("Для експорту спочатку завантажте дані з сервера!")
                }
                if(!this.fileFormat){
                    throw formatSciptWarning("Оберіть формат експорту")
                }
                if(this.fileFormat.toLowerCase()=="word") this.exportInWord()
                else if(this.fileFormat.toLowerCase()=="excel") this.exportInExcel();
                break;
            case "showInfo":
                await this.showInfo();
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
            return await response.json()
        }
    }


    renderPrivilegesTable(){
        this.privilegeRows["Пільги"] = [[{value:"ID",price:false,color:"#FFFFFF"},{value:"Назва",price:false,color:"#FFFFFF"}]]; //headers

        for(let index in this.privileges){ //make rows
            let item = this.privileges[index];
            this.privilegeRows["Пільги"].push(
                [{value:item.id,price:false,color:item.color},
                    {value:item._name,price:false,color:item.color}]
            )
        }
        for(let row in this.privilegeRows){
            let table = new TableElement(this.privilegeRows[row],row);
            
            this.tables.push(table);
            this.tablesBody.insertAdjacentElement("beforeend",table.table);
        }
    }

    renderTables(){
        
        this.tables.length = 0;
        this.tablesBody.innerHTML = "";
        this.renderPrivilegesTable();
        for(let row in this.tableRows){
            let table = new TableElement(this.tableRows[row],row);
            this.tables.push(table);
            this.tablesBody.insertAdjacentElement("beforeend",table.table);
        }


    }


    createRows(data){
        let {exportData,privileges,currentPrivileges,headers} = data;

        let globalRows = {}
        let sortedClassesKeys = Helpers.sortClasses(exportData); 

        for(let cls of sortedClassesKeys){
            let classRow = [[]];

            for(let header of headers){
                classRow[0].push({value:header,color:"#ffffff",price:false})
            }

            let sortedPupilEntries = Helpers.sortPupils(exportData[cls])
            
            let pupilIndex = 0;

            for(let ppl in sortedPupilEntries){
                let pupil = sortedPupilEntries[ppl];
                let color = currentPrivileges.find(elem => elem.id == pupil.info.privileged).color;

                let row = [
                    {
                        value: pupilIndex+1,
                        color:color,
                        price:false
                    },
                    {
                        value: pupil.info.name.split(" ").splice(0,2).join(" "),
                        color:color,
                        price:false
                    }
                ]

                let index = 0;
                let generalPrice = 0;
                let generalOrders = 0;
                for(let order of pupil.orders){
                    let price = false;
                    if(this.showPrice && order.orderedInfo){
                        price = Number(privileges[index][order.privilege]);
                        generalPrice+=price;
                    }


                    let orderDayColor = currentPrivileges.find(elem => elem.id == order.privilege)?.color;
                    
                    let rowValue = {
                        value:order.ordered,
                        color:  orderDayColor || color,
                        price: price 
                    }
                    row.push(rowValue);
                   
                    index++;
                    generalOrders += Number(order.orderedInfo)
                }

                if(this.showPrice){
                    row.push({
                        value:generalPrice,
                        color:color,
                        price:generalPrice
                    })
                }
                row.push({
                    value:generalOrders,
                    color:color,
                    price:false
                })

                classRow.push(row);
                pupilIndex++;
            }
            globalRows[cls] = classRow;
        }
        this.tableRows = globalRows;
    }

    
    exportInWord(){
        let maxColumns = 31;
        let dataForDocuments = [];

        for(let cls in this.tableRows){
            let classData = this.tableRows[cls];
            let dataForTables = [];

            let numberOfRows = classData.length;
            let numberOfColumns = classData[0].length;

            let tablesNumber = Math.ceil(numberOfColumns/maxColumns);
            for(let i = 0;i<tablesNumber;i++){
                let row = [];
                for(let j =0;j<numberOfRows;j++ ){
                    row.push([]);
                }
                dataForTables.push(row);
            }

            for(let rowIndex = 0; rowIndex < classData.length;rowIndex++){
            let tableIndex = 0;
            let cellIndexInNewTable = 0;
                for(let cellIndex = 0;cellIndex<classData[rowIndex].length;cellIndex++, cellIndexInNewTable++){
                    if(cellIndexInNewTable>maxColumns){
                        cellIndexInNewTable=0;
                        tableIndex++;
                        dataForTables[tableIndex][rowIndex].push(Helpers.createCell(String(classData[rowIndex][0].value),classData[rowIndex][0].color,false))
                        
                        dataForTables[tableIndex][rowIndex].push(Helpers.createCell(String(classData[rowIndex][1].value),classData[rowIndex][1].color,true))
                    }
                    let isCellImportant = cellIndexInNewTable==0||cellIndexInNewTable==1 ||cellIndexInNewTable == (classData[rowIndex].length-1) || (cellIndex == (classData[rowIndex].length-2) && this.showPrice); 

                    dataForTables[tableIndex][rowIndex].push(Helpers.createCell(String(classData[rowIndex][cellIndex].value),classData[rowIndex][cellIndex].color,isCellImportant))
                    
                }
                
            }

            dataForDocuments.push({title:cls,tables:dataForTables})


        }

        let sections = [
            {
                properties:{
                    page:{
                        size:{
                            orientation: PageOrientation.LANDSCAPE
                        },
                        margin: {
                            top: 350,     
                            bottom: 350,
                            left: 250,      
                            right: 250,     
                        }
                    }
                },
                children:[]
            }
        ]

        for(let doc of dataForDocuments){
            let title = new Paragraph({
                children:[
                    new TextRun({
                        text:doc.title.trim(),
                        bold: true,
                        font: "Times New Roman", 
                        size: 28,
                    },
                )
                ],
                alignment:AlignmentType.CENTER
            })
            let children = [  
                title,
                new Paragraph({children:[]})
            ]
            for(let table of doc.tables){
                let createdTable = new Table({
                    rows:[...Helpers.createRows(table)],
                    layout: "autofit",
                    width:{
                        size:100,
                        type:WidthType.PERCENTAGE
                    }
                })
                children.push(createdTable);
                children.push(new Paragraph({
                    children:[]
                }))
            
            }
            children.push(new Paragraph({
                children:[
                    new PageBreak()
                ] 
            }))
            sections[0].children.push(...children)
        }

        const doc = new Document({
            sections:sections
        })

        Helpers.downloadDocument(doc,`Експорт ${this.startDate}/${this.endDate}`)
    }

    exportInExcel(){
        const wb = XLSX.utils.book_new();
        for(let cls in this.tableRows){
            XLSX.utils.book_append_sheet(wb,Helpers.createSheetInExcel(this.tableRows[cls]),cls)
        }
    
        XLSX.writeFile(wb,`Експорт ${this.startDate}/${this.endDate}.xlsx`);
    }


}


export class adminRange{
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

        this.range.tableControls.children[0].insertAdjacentHTML("afterend",classes);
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

export class pupilRange{
    constructor(range){
        this.range = range;
        this.range.showPrice = true;
        this.range.showPrivileged = true;
        this.range.showNormal = true;
    }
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
        return sorted; 
    }
    static createCell(text,color,importantCell){
        let cell = new TableCell({
            children:[
                new Paragraph({
                    children:[
                        new TextRun({
                            text:text.trim(),
                            bold: importantCell,
                            font: "Times New Roman", 
                            size: importantCell ? 24 : 20
                        },
                    )
                    ],
                    alignment:AlignmentType.CENTER,
                    spacing: { before: 0, after: 0 },
                    line: { line: 240, lineRule: "exact" }
                })
            ], 
            shading: { fill: color ? color : "ffffff" , type: ShadingType.CLEAR },
            width:{size:10,type: WidthType.AUTO},
            verticalAlign:VerticalAlign.CENTER,
            margins: {
                top: 25,
                bottom: 25,
                left: 50,
                right: 50,
              },
        })
    
        return cell;
    }

    static createRows(rows){
        let createdRows = []
        for(let row of rows){
            createdRows.push(new TableRow({
                children:[...row]
            }))
        }
        return createdRows;
    }

    static downloadDocument(doc,documentName){
        Packer.toBlob(doc).then((buffer)=>{
            let file = new File([buffer],documentName,{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"})
            const link = document.createElement("a");
    
            link.href = URL.createObjectURL(file);
            link.download = `${documentName}.docx`;
            link.click();
    
            URL.revokeObjectURL(link.href); // free memory from the blob
        });
    }

    static createSheetInExcel(rows){
        const ws = {};
        let cellAdrress;
        let rowIndex = 0;
        let cellIndex;
        for(let row of rows){
            cellIndex = 0;
            for(let cell of row){
                cellAdrress = XLSX.utils.encode_cell({c:cellIndex,r:rowIndex})
                let color = cell.color.replace("#","").toLowerCase();
                ws[cellAdrress] = {
                    v:cell.value,
                    t:"s",
                    s: color=="ffffff" ? {} : {
                        fill:{
                            patterType:"solid",
                            fgColor:{rgb:color}
                        }
                    }
                }
                cellIndex++;

            }
            rowIndex ++;
        }
        
        ws["!ref"] = `A1:${cellAdrress}`;
        
        return ws;
    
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

        this.tableTitle = document.createElement("h2");
        this.tableTitle.classList.add("table__title");
        this.tableTitle.innerText = this.title;
        this.table.insertAdjacentElement("beforeend",this.tableTitle)

        this.tableHeader = document.createElement("div")
        this.tableHeader.classList.add("table__header")
        this.table.insertAdjacentElement("beforeend",this.tableHeader);

        this.tableBody = document.createElement("div")
        this.tableBody.classList.add("table__body")
        this.table.insertAdjacentElement("beforeend",this.tableBody);


    }
    renderBody(){
        for(let i = 0; i < this.rows.length; i++){
            let row = `
            <div class="table__row" style='background-color:${this.rows[i][0].color || "#ffffff"}'>
            `

            for(let j = 0; j<this.rows[i].length;j++){
                let cellType = ""
                if(j==0) cellType="cell__number"
                else if(j==1){
                    cellType = "cell__name"
                }else if(j==this.rows[i].length-2 && this.showPrice){
                    cellType = "cell__price"
                }else if(j==this.rows[i].length-1){
                    cellType = "cell__orders"
                }else{
                    cellType="cell__date"
                }
                row += this.createCell(this.rows[i][j],cellType);
                
            }
            row+= `</div>`
            if(i == 0) this.tableHeader.insertAdjacentHTML("beforeend",row)
            else this.tableBody.insertAdjacentHTML("beforeend",row);
        }
    }

    createCell({value,color,price},type){
        return `
        <div class="table__cell ${type}" style='background-color:${color}' ${price || price === 0? `data-price='${price}'` : "" }>${value}</div>
        `
    }

}




setUpErrorHandling(window);