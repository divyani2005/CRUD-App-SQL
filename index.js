const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require("express");
const app = express();
const path = require("path");
const methodOverride = require("method-override");
const { v4 : uuidv4} = require("uuid");

app.use(methodOverride("_method"));
app.use(express.urlencoded({extended : true}));
app.set("view engine", "ejs");
app.set("views",path.join(__dirname, "/views"));


const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'delta_app',
  password: 'Divya@2005'
});

let createRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ]
};

//Home Page
app.get("/", (req, res) => {
  let q = `SELECT Count(*) From user`;
 try{
connection.query(q, (err, result) => {
    if(err) throw err;
    let count = result[0]["Count(*)"];
    res.render("home.ejs", {count});
});
} catch(err){
    console.log(err);
    res.send("There is some error in DB");
}
});

//SHOW USER
app.get("/user", (req, res) => {
  let q = `SELECT * FROM user`;
  try{
connection.query(q, (err, users) => {
    if(err) throw err;
    res.render("ShowUsers.ejs", { users });
});
} catch(err){
    console.log(err);
    res.send("There is some error in DB");
}
});

//EDIT Route
app.get("/user/:id/edit", (req , res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id = '${id}'`
   try{
    connection.query(q, (err, result) => {
    if(err) throw err;
    let user = result[0];
    res.render("Edit.ejs",{ user });
});
} catch(err){
    console.log(err);
    res.send("There is some error in DB");
}
});

//UPDATE Route
app.patch("/user/:id", (req, res) => {
   let { id } = req.params;
   let {username : NewUsername, password : formPass} = req.body;
  let q = `SELECT * FROM user WHERE id = '${id}'`
   try{
    connection.query(q, (err, result) => {
    if(err) throw err;
    let user = result[0];
     if(user.password != formPass){
    res.send("WRONG Password");
  } else{
    let q2 = `UPDATE user SET username = '${NewUsername}' WHERE id ='${id}'`;
    connection.query(q2, (err, result) => {
      if(err) throw err;
      res.redirect("/user");
    });
  }
});
} catch(err){
    console.log(err);
    res.send("There is some error in DB");
}
});


//new post generate
app.get("/user/new", (req, res) => {
  res.render("new.ejs");
});


//Add new post to DB
app.post("/user/new", (req, res) => {
  let {username , email, password } = req.body;
  let id = uuidv4();
  let q = `INSERT INTO user (id, username, email, password) VALUES ('${id}', '${username}', '${email}', '${password}')`;
  try{
    connection.query(q, (err, result) => {
    if(err) throw err;
    res.redirect("/user");
});
} catch(err){
    console.log(err);
    res.send("There is some error in DB");
}
});


//DELETE form
app.get("/user/:id/delete", (req , res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id = '${id}'`
   try{
    connection.query(q, (err, result) => {
    if(err) throw err;
    let user = result[0];
    res.render("Delete.ejs",{ user });
});
} catch(err){
    console.log(err);
    res.send("There is some error in DB");
}
});

//DELETE from DB
app.delete("/user/:id", (req, res) => {
   let { id } = req.params;
   let {email, password } = req.body;
  let q = `SELECT * FROM user WHERE id = '${id}'`
   try{
    connection.query(q, (err, result) => {
    if(err) throw err;
    let user = result[0];
     if(user.password != password && user.email != email){
    res.send("WRONG Password or email");
  } else{
    let q2 = `DELETE FROM user WHERE id ='${id}'`;
    connection.query(q2, (err, result) => {
      if(err) throw err;
      res.redirect("/user");
    });
  }
});
} catch(err){
    console.log(err);
    res.send("There is some error in DB");
}
});

app.listen("8080", () => {
  console.log("server is listening");
});


