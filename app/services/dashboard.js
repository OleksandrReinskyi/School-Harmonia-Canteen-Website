export function dataSort(data,shifts){
    let sortedObj = {}
    let sorted = data.sort((a,b) => a.shift - b.shift);
    for(let i of sorted){
        let shift = (shifts.find((shift) => shift.id == i.shift))._name;
        if(!sortedObj[shift]){
            sortedObj[shift] = {}
        }
        sortedObj[shift][i.class] = {
            privileged: Number(i.privilegedOrders),
            normal: Number(i.allOrders - i.privilegedOrders),
        };

    }
    return sortedObj;
}