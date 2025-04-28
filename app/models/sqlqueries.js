import { idOfNotPrivileged } from "../helpers/data.js";

export let singleClassQuery = `SELECT id,_name,class,privileged FROM pupil WHERE class=?`



export let classOrdersForDayMonthExport = `SELECT ppl.id,
            CASE 
                WHEN ord.user_id IS NOT NULL THEN ""
                ELSE "Н"
            END AS ordered
            FROM pupil AS ppl
            Left JOIN \`order\` AS ord
                ON ppl.id = ord.user_id
                AND ord._day = ?
                AND ord._month = ?
                AND ord._year = ? 
            WHERE ppl.class = ?
            `;

export let exportQuery = `SELECT ppl.id,ord.user_privilegeId,
            CASE 
                WHEN ord.user_id IS NOT NULL THEN "+"
                ELSE ""
            END AS ordered
            FROM pupil AS ppl
            Left JOIN \`order\` AS ord
                ON ppl.id = ord.user_id
                AND ord._day = ?
                AND ord._month = ? 
                AND ord._year = ? 
            WHERE ppl.class = ?
            `;

            
export let pupilOrder = `SELECT * FROM \`order\` WHERE _day=? AND _month=? AND _year=? AND user_id = ?;
        `
export let menuOrder = `SELECT id,_name FROM menu WHERE _day = ? AND _month = ? AND _year = ?;`; 

export let ingridientsOrder = `SELECT * FROM menu_ingridients WHERE menu_id = ?; `;

export let classOrders = `SELECT ppl.id as user_id, _name, privileged,
        CASE 
            WHEN ord.user_id IS NOT NULL THEN true
            ELSE false
        END AS ordered
        FROM pupil AS ppl
        Left JOIN \`order\` AS ord
            ON ppl.id = ord.user_id
            AND ord._day = ? 
            AND ord._month = ? 
            AND ord._year = ?
        WHERE ppl.class = ?;
        `


export let deleteOrder = `DELETE FROM \`order\` 
        WHERE user_id = ? 
        AND _day=? AND _month=? AND _year=?;`;

export let insertOrder = `INSERT INTO \`order\` (user_id,_day,_month,_year,user_privilegeId) 
        VALUES(?,?,?,?,?);`

export let allClasses = `SELECT * FROM class;`;

export let ingridientsInMenu = `SELECT ingridient_name, ingridient_price, ingridient_weight FROM menu_ingridients WHERE menu_id = ?;`

export let menuQuery = `SELECT id,_name FROM menu WHERE _day=? AND _month=? AND _year=?;`

export let snapshotsQuery = `SELECT prices FROM prices_snapshots WHERE _day = ? AND _month = ? AND _year = ?;`

export let insertSnapshot = "INSERT INTO prices_snapshots (prices,_day,_month,_year) VALUES (?,?,?,?);"

export let insertIngridients = `INSERT INTO menu_ingridients (menu_id,ingridient_name,ingridient_price,ingridient_weight) VALUES (?,?,?,?)`;

export let deleteAllIngridients = `DELETE FROM menu_ingridients WHERE menu_id = ?;`

export let insertMenu = `INSERT INTO menu (_name,_day,_month,_year) VALUES (?,?,?,?)`;

export let updateMenu = `UPDATE menu SET _name = ? WHERE id = ?;`;

export let dashboardQuery = `SELECT SUM(CASE WHEN ppl.privileged != ${idOfNotPrivileged} THEN 1 ELSE 0 END) as "privilegedOrders", COUNT(ord.id) as "allOrders", cls._name as "class", cls.shift_id as shift FROM \`order\` as ord 
                RIGHT JOIN pupil as ppl 
                ON ppl.id = ord.user_id 
                LEFT JOIN class as cls ON ppl.class = cls.id
                WHERE ord._day = ?
                AND ord._month = ?
                AND ord._year = ?
                GROUP BY ppl.class;`

export let shiftsQuery = `SELECT * FROM shift;`
                
export let addTeachers = `INSERT INTO teacher (_name,_login,_password,class_tutor) VALUES(?,?,?,?);`

export let deleteTeachers = `DELETE FROM teacher WHERE _name=?;`

export let updateTeachers = `UPDATE teacher SET class_tutor=? WHERE _name = ?;` 

export let addStudents = `INSERT INTO pupil (id,_name,_login,_password,class,privileged) VALUES(?,?,?,?,?,${idOfNotPrivileged});`

export let deleteStudents =  `DELETE FROM pupil WHERE id=?;`

export let updateStudents = `UPDATE pupil SET class=? WHERE id = ?;` 

export let updateStudentPrivilege = `UPDATE pupil SET privileged = ? WHERE id = ?;`

export let getPrivilegedInfo = `SELECT * FROM privilege;` 

export let privilegeInsertQuery = "INSERT INTO privilege (id,_name,price,color) VALUES(?,?,?,?)";

export let privilegeUpdateQuery = "UPDATE privilege SET _name = ?, price = ?, color=? WHERE id=?;"

export let privilegeDeleteQuery = "DELETE FROM privilege WHERE id = ?;"


export let classDeleteQuery = "DELETE FROM class WHERE id = ?;"
export let classUpdateQuery = "UPDATE class SET _name = ?, shift_id=? WHERE id=?;"
export let classInsertQuery = "INSERT INTO class (_name,shift_id,id) VALUES(?,?,?)";

export let shiftDeleteQuery = "DELETE FROM shift WHERE id = ?;"
export let shiftUpdateQuery = "UPDATE shift SET _name = ? WHERE id=?;"
export let shiftInsertQuery = "INSERT INTO shift (_name,id) VALUES(?,?)";

