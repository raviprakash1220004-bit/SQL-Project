const express = require("express");
const app = express();
const mysql = require("mysql2");
const faker = require("@faker-js/faker");
const path = require("path");
const uuidv4 = require("uuid").v4;
const methodOverride = require("method-override");
const port = 8080;

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.static(path.join(__dirname,"public")));

app.use(express.urlencoded({extende: true}));
app.use(express.json());
app.use(methodOverride("_method"));

   
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'delta_app',
  password: '#Om78prasad57'
});

// home route
app.get("/", (req,res)=>{
  let q = `select count(*) from user`;
  try{
    connection.query(q, (err, result) => {
      if (err) {
        console.log(err);
        return;
      }
      console.log(result[0]["count(*)"]);
      let count = result[0]["count(*)"];
      res.render("home", { count });
    });
  } catch (err){
    console.log(err)
    res.send("some error in DB")
  }
})

// show all user route
app.get("/user", (req,res)=>{
  let q = 'select * from user order by username';
  //output of query q = result is array of objects, where every element of arrray contains info of rows in object like,  {id: 'feb44d83-4409-4d21-8038-6c8f3230ecd5',username: 'Eldora43',email: 'Leif_Kirlin36@yahoo.com',password: 'Oy5DIuzPSMHTnYh'}
  connection.query(q, (err, result) => {
    if (err) {
      console.log(err);
      return;
    }
    let users = result;
    res.render("user", { users })
  })
})


// edit username
app.get("/user/:id/edit", (req, res)=>{
  //req.params = input is id like- [Object: null prototype] { id: '1232' }
  let { id } = req.params;
  let q = `select * from user where id='${id}'`;
  //output of query q is, array of of objects where id of any row is == req.params.id, like [{id: '1232',username: 'randomuser2',email: 'random@gmail.com2',password: 'random1232'}]

  connection.query(q, (err, result)=>{
    if(err) {
      console.log("Om is here to save you"+err);
      return;
    }
    let user = result[0];
    res.render("edit", { user }); // have, user.id, user.username, user.email, user.password
    // console.log(result);
  })

})

// update username if password correct
app.patch("/user/:id", (req, res)=>{
  //req.params = is like- [Object: null prototype] { id: '1232' }
  //req.body = is data sent through /patch from edit.ejs like- { username: 'randomuser2skdfsd', password: 'sdkfsd' }
  let { id } = req.params;
  let {username: newUsername, password: formPass} = req.body;
  let q = `select * from user where id='${id}'`;
  //output of query q is, array of of objects where id of any row is == req.params.id, like [{"id":"1232","username":"randomuser2","email":"random@gmail.com2","password":"random1232"}]
  connection.query(q, (err, result)=>{
    if(err) {
      console.log(err);
      return;
    }
    let user = result[0];

    if(user.password != formPass){
      res.render("editFail",{ id });
    } else {
      let q2 = `update user set username='${newUsername}' where id='${id}'`;
      connection.query(q2, (err, result)=>{
        if(err) {
          console.log(err);
          return;
        }
        res.render("editConfirm", {user, newUsername});
      });
    }
  })
})

// add user (get user info in form)
app.get("/add",(req,res)=>{
  res.render("add");
})

app.post("/add",(req,res)=>{
  // output is an object { username: 'askdjvn', email: 'sksdnf@gmail.com', password: 'sdkfjq' }
  let q = "insert into user (id, username, email, password) values (?, ?, ?, ?)";
  let {username, email, password} = req.body;
  let user = [uuidv4(), username, email, password];

  connection.query(q, user, (err, result)=>{
    if(err){
      console.log(err);
      return;
    }
    res.render("addConfirm", { user });
  })
})

// delete user
app.get("/user/:id/delete", (req,res)=>{
  let { id } = req.params;
  let q = "select username from user";
  connection.query(q, (err, result)=>{
    if(err){
      console.log(err);
      return;
    }
    let { username } = result[0];
    res.render("delete", {id, username});
  })
})

app.delete("/user/:id", (req, res)=>{
  let { id } = req.params;
  let {email: formEmail, password: formPass} = req.body;

  let q = `select * from user where id='${id}'`;
  connection.query(q, (err, result)=>{
    if(err){
      console.log(err);
      return;
    }
    let user = result[0];
    if(user.email == formEmail && user.password==formPass){
      q2 = `delete from user where id='${id}'`;
      connection.query(q2, (err, result)=>{
        if(err){
          console.log(err);
          return;
        }
        res.render("deleteConfirm", {user});
      })
   } 
   else {
    res.render("deleteFail", {user});
   }
  })
})

app.listen(port, ()=>{
  console.log(`server is running at http://localhost:${port}/`);
})