export let singleClassQuery = "SELECT id,_name,class,privileged FROM pupil WHERE class=?;"
export let classOrdersForDay = `SELECT ppl._name,
            CASE 
                WHEN ord.user_id IS NOT NULL THEN "Так"
                ELSE "Ні"
            END AS ordered
            FROM pupil AS ppl
            Left JOIN \`order\` AS ord
                ON ppl.id = ord.user_id
                AND ord._day = ? 
                AND ord._month = ? 
                AND ord._year = ?
                AND ord.user_type = ?
            WHERE ppl.class = ?;
            `;

export let pupilOrder = `SELECT * FROM \`order\` WHERE _day=? AND _month=? AND _year=? AND user_id = ? AND user_type = ?;
        `
export let menuOrder = `SELECT id,_name,price FROM menu WHERE _day = ? AND _month = ? AND _year = ?;`; 

export let ingridientsOrder = `SELECT ing._name, ing.photo, ming.ingridient_price as price, ming.ingridient_weight as weight
FROM ingridient as ing 
CROSS JOIN menu_ingridients as ming ON ing.id = ming.ingridient_id WHERE menu_id = ?; `;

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
            AND ord.user_type = ?
        WHERE ppl.class = ?;
        `


export let deleteOrder = `DELETE FROM \`order\` 
        WHERE user_id = ? AND user_type = ? 
        AND _day=? AND _month=? AND _year=?;`;

export let insertOrder = `INSERT INTO \`order\` (user_id,user_type,_day,_month,_year) 
        VALUES(?,?,?,?,?);`

export let allClasses = `SELECT * FROM class;`;

export let ingridientsInMenu = `SELECT ing.id, ing._name, ing.photo, ming.ingridient_price as price, ming.ingridient_weight as weight
        FROM ingridient as ing 
        LEFT JOIN menu_ingridients as ming ON ing.id = ming.ingridient_id 
        WHERE ming.menu_id IN (SELECT id FROM menu as mn WHERE _day=? AND _month=? AND _year=?)`

export let menuQuery = `SELECT id,_name,price FROM menu WHERE _day=? AND _month=? AND _year=?;`

export let allIngridientsQuery = `SELECT * FROM ingridient;`

export let insertIngridients = `INSERT INTO menu_ingridients (menu_id,ingridient_id,ingridient_price,ingridient_weight) VALUES (?,?,?,?)`;

export let deleteIngridients = `DELETE FROM menu_ingridients WHERE menu_id=? AND ingridient_id = ?;`;

export let updateIngridientPrice = `UPDATE menu_ingridients SET ingridient_price = ? WHERE menu_id = ? AND ingridient_id = ?;`

export let updateIngridientWeight = `UPDATE menu_ingridients SET ingridient_weight = ? WHERE menu_id = ? AND ingridient_id = ?;`

export let insertMenu = `INSERT INTO menu (_name,_day,_month,_year,price) VALUES (?,?,?,?,?)`;

export let updateMenu = `UPDATE menu SET _name = ?, price = ? WHERE id = ?;`;

export let createIngridientQuery = "INSERT INTO ingridient (_name,photo) VALUES (?,?);"

export let deleteingridientQuery = "DELETE FROM ingridient WHERE id = ?";

export let updateIngridientQuery = "UPDATE ingridient SET _name = ?, photo = ? WHERE id = ?"

export let dashboardQuery = `SELECT COUNT(ord.id) as "orders", cls._name as "class" FROM \`order\` as ord 
                RIGHT JOIN pupil as ppl 
                ON ppl.id = ord.user_id 
                LEFT JOIN class as cls ON ppl.class = cls.id
                WHERE ord._day = ?
                AND ord._month = ?
                AND ord._year = ?
                GROUP BY ppl.class;`

                
export let addTeachers = `INSERT INTO teacher (_name,_login,_password,class_tutor) VALUES(?,?,?,?);`

export let deleteTeachers = `DELETE FROM teacher WHERE _name=?;`

export let updateTeachers = `UPDATE teacher SET class_tutor=? WHERE _name = ?;` 