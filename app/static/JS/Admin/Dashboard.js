import { handleErrors, setUpErrorHandling } from "../../../helpers/ErrorMessages.js";
import {formatData} from "../../../helpers/Helpers.js"

let data = window.serverData;



let maxOrders = 40 // assumed maxAmount of orders.



let barPadding = 5;

/**
 * Adds plots to created svgs for every class.
 * @param {Object}
 * @return {Number} Sum of all orders
 */
function renderRects(data){
    let allSum = {
        normal: 0,
        privileged: 0
    };
    for(let i in data){
        let classesContainer = document.querySelector(`[data-name="${i}"]`);

        let windowWidth = classesContainer.clientWidth;
        let windowHeight = window.innerHeight;
        
        let yOffset = 30;
        let xOffset = 30;
        
        let svgWidth = windowWidth*0.9;
        let svgWidhtForRectWidth = svgWidth+xOffset;
        
        let svgHeight = windowHeight/3 + 4*yOffset;

        let elem = Object.values(data[i]);
        let classes = Object.keys(data[i]);
        let barWidth = ((svgWidth)/elem.length);
        let scaleKoef = svgHeight/maxOrders; // the height of "one order"



        let itemSum = elem.reduce((prev,cur)=>{
            return {
                normal:prev.normal+cur.normal,
                privileged: prev.privileged + cur.privileged
            };
        },{normal:0,privileged:0});

        let svg = d3.select(`[data-name="${i}"]`)
        .attr("width",svgWidhtForRectWidth)
        .attr("height",svgHeight);

        //for normal orders
        let barChartNormal = svg.selectAll("rectNormal")
        .data(elem)
        .enter()
        .append("rect")
        .attr("class","normal")
        .attr("y",function(d){
            return svgHeight - d.normal*scaleKoef - yOffset
        })
        .attr("height",function(d){
            return d.normal*scaleKoef ; 
        })
        .attr("width", function(d){
            return barWidth-barPadding
        })
        .attr("transform",function(d,i){
            return `translate(${barWidth*i + xOffset},0)`
        })


        //for privileged
        let barChartPrivileged = svg.selectAll("rectPriv")
        .data(elem)
        .enter()
        .append("rect")
        .attr("class","privileged")
        .attr("y",function(d){

            return svgHeight - d.privileged*scaleKoef - yOffset - d.normal * scaleKoef
        })
        .attr("height",function(d){
            return d.privileged*scaleKoef; 
        })
        .attr("width", function(d){
            return barWidth-barPadding
        })
        .attr("transform",function(d,i){
            return `translate(${barWidth*i + xOffset},0)`
        })

        let textNormal = svg.selectAll("textNormal")
        .data(elem)
        .enter()
        .append("text")
        .text(function(d){
            if(d.normal==0){return ""}
            return d.normal;
        })
        .attr("y",function(d){
            return svgHeight - d.normal*scaleKoef/2 - yOffset +5 
        })
        .attr("x",function(d,i){
            let x = barWidth * i + barWidth/2 + xOffset -7;
            if(d.normal>9){
                x -=7.5
            }
            return x ;
        })
        .attr("fill","#000")

        
        let textPriv = svg.selectAll("textPriv")
        .data(elem)
        .enter()
        .append("text")
        .text(function(d){
            if(d.privileged==0){return ""}
            return d.privileged;
        })
        .attr("y",function(d){
            return svgHeight - d.privileged*scaleKoef - d.normal*scaleKoef  - yOffset 
        })
        .attr("x",function(d,i){
            let x = barWidth * i + barWidth/2 + xOffset -7;
            if(d.privileged>9){
                x -=7.5
            }
            return x;
        })
        .attr("fill","#000")


        let yScale = d3.scaleLinear()
        .domain([0,maxOrders])
        .range([svgHeight,0]);

        let xScale = d3.scaleBand(classes,[0,svgWidth])

        let yAxis = d3.axisLeft().scale(yScale);
        let xAxis = d3.axisBottom().scale(xScale);

        svg.append("g")
        .attr("transform",`translate(${xOffset},-${yOffset})`).call(yAxis);

        svg.append("g")
        .attr("transform",`translate(${xOffset},${svgHeight-yOffset})`).call(xAxis);

        classesContainer.closest(".shift").insertAdjacentHTML("beforeend",`<p class="class__sum">Всього на зміні: <span class="standout"> ${extractDetailedInfo(itemSum,true)}</span><br>  </p>`) // Adds  the number of orders for these classes after a diagram 

        allSum.normal+=itemSum.normal
        allSum.privileged += itemSum.privileged

        data[i]["Всього на зміні"] = itemSum; // modifies passed object for further export
    }
    return allSum; 
}


function extractDetailedInfo(cls,formatted){
    //&nbsp to make the text stand in one line on small screens. Needs to be removed when extracting text for reports
    let string =  `${cls.normal}&nbsp+&nbsp${cls.privileged}П&nbsp(${cls.normal + cls.privileged})`;

    if(formatted) return string;
    else return string.replace(/&nbsp/g," ");

}

function renderSVG(){
    let allSum = renderRects(data);
    document.querySelector("#info__allsum").innerHTML = `Замовлень на день: <span class="standout"> ${extractDetailedInfo(allSum,true)}</span>`;
    data.allSum = allSum;

}


function getDate(){
    let url = new URL(location.href);
    let params = url.searchParams
    return formatData(params.get("day"),params.get("month"),params.get("year"))
}

function extractText(data){
    let string = "";
    for(let shift in data){
        if(shift == "allSum"){
            string+= `Всього замовень на день: ${extractDetailedInfo(data[shift],false)}\n`
            continue;
        }
        string+= `---------- ${shift} ----------\n`
        for(let cls in data[shift]){
            string += `${cls}: ${extractDetailedInfo(data[shift][cls],false)}\n`
        }
        string+="\n"
    }
    return string;
}

/**
 * Exports data about today's orders in .txt file;
 */

function exportData(data){
    let fileName = `Замовлення на ${getDate()}`
    let UTFBOM = "\uFEFF";
    const file = new File([UTFBOM+extractText(data)], { type: 'text/plain;charset=utf-8' });
    const link = document.querySelector("#info__link");
    link.href = URL.createObjectURL(file);
    link.download = `${fileName}.txt`;
    link.click();
}


setUpErrorHandling(window)

document.addEventListener("DOMContentLoaded",(event)=>{
    document.querySelector("#info__export").addEventListener("click",(event)=>{exportData(data)})
    renderSVG(); 
})


