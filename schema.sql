DROP DATABASE IF EXISTS project;
CREATE DATABASE project;
USE project;

CREATE TABLE class(
    id integer PRIMARY KEY AUTO_INCREMENT,
    _name VARCHAR(10) NOT NULL UNIQUE
);

CREATE TABLE user_type(
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    _name VARCHAR(15) NOT NULL,
    canOrderForSelf BOOLEAN NOT NULL DEFAULT FALSE,
    canOrderForClass BOOLEAN NOT NULL DEFAULT FALSE,
    canOrderForAll BOOLEAN NOT NULL DEFAULT FALSE,
    canViewDashboard BOOLEAN NOT NULL DEFAULT FALSE,
    canControlIngrs BOOLEAN NOT NULL DEFAULT FALSE,
    canControlUsers BOOLEAN NOT NULL DEFAULT FALSE,
    canControlDB BOOLEAN NOT NULL DEFAULT FALSE,
    canControlMenu BOOLEAN NOT NULL DEFAULT FALSE,
    canExportMonth BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE privilege(
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    name TEXT NOT NULL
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
    _name varchar(255) NOT NULL UNIQUE,
    _login varchar(255) NOT NULL UNIQUE,
    _password text NOT NULL,
    class integer NOT NULL,
    privileged INTEGER DEFAULT NULL,
    user_type INTEGER DEFAULT 1,

    CHECK (user_type = 1),
    FOREIGN KEY (privileged) REFERENCES privilege(id),
    FOREIGN KEY (class) REFERENCES class(id)
);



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
    user_id integer NOT NULL,
    user_type integer NOT NULL,

    FOREIGN KEY (user_type) REFERENCES user_type(id),
    UNIQUE (user_id, user_type, _day,_month,_year)
);

CREATE TABLE ingridient(
    id integer PRIMARY KEY AUTO_INCREMENT,
    _name TEXT NOT NULL,
    photo VARCHAR(100) DEFAULT "imgs/ingridients/static.png"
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
    ingridient_id INTEGER NOT NULL,
    ingridient_price FLOAT(2) NOT NULL,
    ingridient_weight FLOAT(2) NOT NULL, 

    FOREIGN KEY(menu_id) REFERENCES menu(id) ON DELETE CASCADE,
    FOREIGN KEY(ingridient_id) REFERENCES ingridient(id) ON DELETE CASCADE
);


INSERT INTO class VALUES(1,"5-А");
INSERT INTO class VALUES(2,"5-Б");
INSERT INTO class VALUES(3,"5-В");
INSERT INTO class VALUES(4,"5-Г");

INSERT INTO class VALUES(5,"6-А");
INSERT INTO class VALUES(6,"6-Б");
INSERT INTO class VALUES(7,"6-В");
INSERT INTO class VALUES(8,"6-Г");

INSERT INTO class VALUES(9,"7-А");
INSERT INTO class VALUES(10,"7-Б");
INSERT INTO class VALUES(11,"7-В");
INSERT INTO class VALUES(12,"7-Г");

INSERT INTO class VALUES(13,"8-А");
INSERT INTO class VALUES(14,"8-Б");
INSERT INTO class VALUES(15,"8-В");
INSERT INTO class VALUES(16,"8-Г");

INSERT INTO class VALUES(17,"9-А");
INSERT INTO class VALUES(18,"9-Б");
INSERT INTO class VALUES(19,"9-В");
INSERT INTO class VALUES(20,"9-Г");

INSERT INTO class VALUES(21,"10-А");
INSERT INTO class VALUES(22,"10-Б");
INSERT INTO class VALUES(23,"10-В");
INSERT INTO class VALUES(24,"10-Г");


INSERT INTO class VALUES(25,"11-А");
INSERT INTO class VALUES(26,"11-Б");
INSERT INTO class VALUES(27,"11-В");
INSERT INTO class VALUES(28,"11-Г");


INSERT INTO ingridient(id,_name) VALUES (1,"Kotlet");
INSERT INTO ingridient(id,_name) VALUES (2,"Chaiok");
INSERT INTO ingridient(id,_name) VALUES (3,"Salatik");

INSERT INTO menu VAlUES(1,"Full house",1,11,2024,60);
INSERT INTO menu VAlUES(2,"Popej Govna",2,11,2024,10);
INSERT INTO menu VAlUES(3,"Vegan",3,11,2024,50);

INSERT INTO menu_ingridients VALUES(1,1,15,100);
INSERT INTO menu_ingridients VALUES(1,2,10,25);
INSERT INTO menu_ingridients VALUES(1,3,35,200);
INSERT INTO menu_ingridients VALUES(2,2,10,200);
INSERT INTO menu_ingridients VALUES(3,3,50,10);

INSERT INTO user_type(id,_name,canOrderForSelf) VALUES(1,"pupil",true);
INSERT INTO user_type(id,_name,canOrderForSelf,canOrderForClass) VALUES(2,"teacher",false,true);
INSERT INTO user_type VALUES(3,"superAdmin",false,false,true,true,true,true,true,true,true);

INSERT INTO privilege VALUES(1,"ЧАЕС");
INSERT INTO privilege VALUES(2,"ЗСУ");


INSERT INTO pupil VALUES("O#123","oleksandr","alex","$2b$10$7s7EoATh5CUESAyWWRy96.8jbpqG4Mxd3hETjRukqdhTcjnvT48W6",2,NULL,1);



INSERT INTO teacher VALUES(22,"olena",2,"olena","$2b$10$H/zJY0onrTu95OGHDrMzWOys8P.pi6WJBsx5ihoauZKkfZf/r0QxO",2); 

INSERT INTO admin VALUES(28,"admin","admin","$2b$10$BVFOHn4Yme0Nogwebtd6eeG9ncum4PNKbn1TiJeufQ8Cfn8jqrQGi",3);

INSERT INTO `order` VAlUES(1,1,11,2024,1,1);
INSERT INTO `order` VAlUES(3,1,11,2024,2,1);
INSERT INTO `order` VAlUES(4,1,11,2024,3,1);

