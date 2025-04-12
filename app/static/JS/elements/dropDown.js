
function handleToggleClick(elements){
    elements.split(",").forEach(element => {
        let elem = document.querySelector(element);
        handleDropDown(elem);
        elem?.classList.toggle("active");
    });


}   

function handleRemoveClick(elements){
    elements.split(",").forEach(element => {
        let elem = document.querySelector(element);
        elem?.classList.remove("active");
    });
}

function handleDropDown(elem){
    let isDropDown = elem.getAttribute("data-isdropdown");
    if(isDropDown){
        if(elem.style.maxHeight == "0px" || elem.style.maxHeight == ""){
            let height = 0;
            Array.from(elem.children).forEach(item=>{
                height+=item.offsetHeight;
            })

            elem.style.maxHeight = `${height}px`;
        }else{
            elem.style.maxHeight = "0px";
            elem.style.minHeight = "0px";
        }
    }
}



document.addEventListener("DOMContentLoaded",(event)=>{
    document.addEventListener("click",(event)=>{
        let target = event.target;
        let dropTarget = target.getAttribute("data-toggleTarget");

        let removeTarget = target.getAttribute("data-removeTarget");
        if(dropTarget){
            handleToggleClick(dropTarget);
        }
        if(removeTarget){
            handleRemoveClick(removeTarget);
        }
    })
})

