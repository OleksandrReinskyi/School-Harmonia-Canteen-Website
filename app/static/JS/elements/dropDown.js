function handleToggleClick(elements){
    elements.split(",").forEach(element => {
        let elem = document.querySelector(element);
        let isDropDown = elem.getAttribute("data-isdropdown");
        let targetDropDown;

        if(isDropDown){
            targetDropDown = elem
        }else{
            targetDropDown = elem.querySelector("[data-isdropdown]")
        }

        if(targetDropDown){
            console.log(targetDropDown)
            targetDropDown.style.height = "auto";
            let height = targetDropDown.offsetHeight;
            targetDropDown.style.height = `${height}px`;
        }
        elem.classList.toggle("active");
    });


}   

function handleClickThrottle(){
    let allowClick = true;
    return function(event){
        let target = event.target;
        let dropTarget = target.getAttribute("data-toggleTarget")
        if(dropTarget && allowClick){
            handleToggleClick(dropTarget);
        }
        allowClick=false;
        setTimeout((()=>{
            allowClick=true;
        }),500)
    }
}

document.addEventListener("DOMContentLoaded",(event)=>{
    document.addEventListener("click",handleClickThrottle())
})
