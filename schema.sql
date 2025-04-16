DROP DATABASE IF EXISTS project;
CREATE DATABASE project;
USE project;

CREATE TABLE shift(
    id integer PRIMARY KEY AUTO_INCREMENT,
    _name varchar(20) NOT NULL
);

CREATE TABLE class(
    id integer PRIMARY KEY AUTO_INCREMENT,
    _name VARCHAR(10) NOT NULL UNIQUE,
    shift_id integer,

    FOREIGN KEY (shift_id) REFERENCES shift(id) ON DELETE SET NULL
);

CREATE TABLE user_type(
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    _name VARCHAR(15) NOT NULL,
    canOrderForSelf BOOLEAN NOT NULL DEFAULT FALSE,
    canOrderForClass BOOLEAN NOT NULL DEFAULT FALSE,
    canOrderForAll BOOLEAN NOT NULL DEFAULT FALSE,
    canViewDashboard BOOLEAN NOT NULL DEFAULT FALSE,
    canControlUsers BOOLEAN NOT NULL DEFAULT FALSE,
    canControlDB BOOLEAN NOT NULL DEFAULT FALSE,
    canControlMenu BOOLEAN NOT NULL DEFAULT FALSE,
    canExport BOOLEAN NOT NULL DEFAULT FALSE,
    canExportForAll BOOLEAN NOT NULL DEFAULT FALSE,
    canChangePasswordForClass BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE privilege(
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    _name TEXT NOT NULL,
    color TEXT NOT NULL,
    price INTEGER NOT NULL
);

CREATE TABLE teacher(
    id integer PRIMARY KEY AUTO_INCREMENT,
    _name varchar(255) NOT NULL UNIQUE,
    class_tutor integer DEFAULT NULL,
    _login varchar(255) NOT NULL UNIQUE,
    _password text NOT NULL,
    user_type INTEGER DEFAULT 2,

    CHECK (user_type = 2),
    FOREIGN KEY (class_tutor) REFERENCES class(id)
);

CREATE TABLE pupil(
    id varchar(20) PRIMARY KEY NOT NULL,
    _name varchar(255) NOT NULL,
    _login varchar(255) NOT NULL UNIQUE,
    _password text NOT NULL,
    class integer NOT NULL,
    privileged INTEGER NOT NULL DEFAULT 5,
    user_type INTEGER DEFAULT 1,

    CHECK (user_type = 1),
    FOREIGN KEY (privileged) REFERENCES privilege(id),
    FOREIGN KEY (class) REFERENCES class(id)
);

CREATE TRIGGER set_default_pupil_privilege_on_delete
BEFORE DELETE ON privilege
FOR EACH ROW
UPDATE pupil 
SET privileged = DEFAULT
WHERE privileged = OLD.id;



CREATE TABLE admin(
    id integer PRIMARY KEY,
    _name varchar(255) NOT NULL UNIQUE,
    _login varchar(255) NOT NULL UNIQUE,
    _password text NOT NULL,
    user_type INTEGER NOT NULL,

    FOREIGN KEY (user_type) REFERENCES user_type(id)
);



CREATE TABLE `order`(
    id integer PRIMARY KEY AUTO_INCREMENT,
    _day integer NOT NULL,
    _month integer NOT NULL,
    _year integer NOT NULL,
    user_id varchar(20) NOT NULL,

    UNIQUE (user_id, _day,_month,_year),
    FOREIGN KEY (user_id) REFERENCES pupil(id) ON DELETE CASCADE
);


CREATE TABLE menu(
    id integer PRIMARY KEY AUTO_INCREMENT,
    _name TEXT NOT NULL, 
    _day INTEGER NOT NULL,
    _month INTEGER NOT NULL,       
    _year INTEGER NOT NULL,
    price FLOAT(2) NOT NULL
);

CREATE TABLE menu_ingridients(
    menu_id INTEGER NOT NULL,
    ingridient_name TEXT NOT NULL,
    ingridient_price FLOAT(2) NOT NULL,
    ingridient_weight FLOAT(2) NOT NULL, 

    FOREIGN KEY(menu_id) REFERENCES menu(id) ON DELETE CASCADE
);

INSERT INTO shift VALUES(1,"Перша зміна");
INSERT INTO shift VALUES(2,"Друга зміна");
INSERT INTO shift VALUES(3,"Третя зміна");


INSERT INTO class VALUES(1,"5-А",1);
INSERT INTO class VALUES(2,"5-Б",2);
INSERT INTO class VALUES(3,"5-В",3);

INSERT INTO class VALUES(5,"6-А",2);
INSERT INTO class VALUES(6,"6-Б",1);
INSERT INTO class VALUES(7,"6-В",3);
INSERT INTO class VALUES(8,"6-Г",3);

INSERT INTO class VALUES(9,"7-А",3);
INSERT INTO class VALUES(10,"7-Б",2);
INSERT INTO class VALUES(11,"7-В",1);

INSERT INTO class VALUES(13,"8-А",2);
INSERT INTO class VALUES(14,"8-Б",1);
INSERT INTO class VALUES(15,"8-В",3);

INSERT INTO class VALUES(17,"9-А",3);
INSERT INTO class VALUES(18,"9-Б",2);
INSERT INTO class VALUES(19,"9-В",1);

INSERT INTO class VALUES(21,"10-А",1);
INSERT INTO class VALUES(22,"10-Б",2);
INSERT INTO class VALUES(23,"10-В",1);


INSERT INTO class VALUES(25,"11-А",1);
INSERT INTO class VALUES(26,"11-Б",3);
INSERT INTO class VALUES(27,"11-В",2);


INSERT INTO menu VAlUES(1,"Full house",1,11,2024,60);
INSERT INTO menu VAlUES(2,"Popej Govna",2,11,2024,10);
INSERT INTO menu VAlUES(3,"Vegan",3,11,2024,50);

INSERT INTO menu_ingridients VALUES(1,"Kotlet",15,100);
INSERT INTO menu_ingridients VALUES(1,"Chaiok",10,25);
INSERT INTO menu_ingridients VALUES(1,"Salatik",35,200);
INSERT INTO menu_ingridients VALUES(2,"Gowno",10,200);
INSERT INTO menu_ingridients VALUES(3,"123",50,10);

INSERT INTO user_type(id,_name,canOrderForSelf) VALUES(1,"pupil",true);
INSERT INTO user_type VALUES(2,"teacher",false,true,false,false,false,false,false,true,false,true);
INSERT INTO user_type VALUES(3,"superAdmin",false,true,true,true,true,true,true,true,true,false);

INSERT INTO privilege VALUES(1,"ст.10","#F3E447",5);
INSERT INTO privilege VALUES(2,"ВПО ","#F78688",0);
INSERT INTO privilege VALUES(3,"УБД","#4DC0E6",0);
INSERT INTO privilege VALUES(4,"Малозабезпечені діти","#EA9A42",0);
INSERT INTO privilege VALUES(5,"Без пільги","#ffffff",60);


INSERT INTO pupil VALUES("O#123","oleksandr","alex","$2b$10$7s7EoATh5CUESAyWWRy96.8jbpqG4Mxd3hETjRukqdhTcjnvT48W6",2,5,1);

INSERT INTO pupil VALUES("O#125","vasyl","vasyl","$2b$10$7s7EoATh5CUESAyWWRy96.8jbpqG4Mxd3hETjRukqdhTcjnvT48W6",1,1,1);
INSERT INTO pupil VALUES("O#124","jaroslav","jaryk","$2b$10$7s7EoATh5CUESAyWWRy96.8jbpqG4Mxd3hETjRukqdhTcjnvT48W6",3,2,1);
INSERT INTO pupil VALUES("O#126","noname","noname","$2b$10$7s7EoATh5CUESAyWWRy96.8jbpqG4Mxd3hETjRukqdhTcjnvT48W6",3,5,1);

INSERT INTO teacher VALUES(22,"olena",2,"olena","$2b$10$H/zJY0onrTu95OGHDrMzWOys8P.pi6WJBsx5ihoauZKkfZf/r0QxO",2); 

INSERT INTO admin VALUES(28,"admin","admin","$2b$10$BVFOHn4Yme0Nogwebtd6eeG9ncum4PNKbn1TiJeufQ8Cfn8jqrQGi",3);



INSERT INTO `order` (id, _day, _month, _year, user_id) VALUES (1,5,2,2025,'O#123');

INSERT INTO `order`(id, _day, _month, _year, user_id) VALUES (2,5,2,2025,'O#125');

INSERT INTO `order`(id, _day, _month, _year, user_id) VALUES (3,5,2,2025,'O#124');

INSERT INTO `order`(id, _day, _month, _year, user_id) VALUES (4,5,2,2025,'O#126');