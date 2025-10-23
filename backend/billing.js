const http = require("http");
const mongodb = require("mongodb");
const MongoClient = mongodb.MongoClient;
const ObjectId = mongodb.ObjectId;

let url = "mongodb://localhost:27017";
let dbName = "Gateway";
let db; // make db global
let Customers, Plans, Payments;

// Connect to MongoDB
MongoClient.connect(url)
  .then(async function(client){
    console.log("MongoDB Connected Successfully");
    db = client.db(dbName);
    Customers = db.collection("Customers");
    Plans = db.collection("Plans");
    Payments = db.collection("Payments");

    // Ensure default admin exists
    const admin = await db.collection("Admin").findOne({ username: "kartantech" });
    if(!admin){
      await db.collection("Admin").insertOne({ username: "kartantech", password: "kartan@123" });
      console.log("Default admin created");
    }
  })
  .catch(function(error){
    console.log("Error while connecting to MongoDB", error);
  });

// ------------------- SERVER HANDLER -------------------
function handleRequest(request, response){

  // --- CORS headers ---
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle OPTIONS preflight request
  if(request.method === "OPTIONS") {
    response.writeHead(200);
    response.end();
    return;
  }

  // ------------------- GET -------------------
  if(request.url === "/Customers" && request.method === "GET"){
    Customers.find().toArray()
      .then(data => {
        response.statusCode = 200;
        response.setHeader("content-type","application/json");
        response.end(JSON.stringify(data));
      })
      .catch(error => {
        response.statusCode = 400;
        response.end(JSON.stringify({error:error.message}));
      });
  }

  else if(request.url === "/Plans" && request.method === "GET"){
    Plans.find().toArray()
      .then(data => {
        response.statusCode = 200;
        response.setHeader("content-type","application/json");
        response.end(JSON.stringify(data));
      })
      .catch(error => {
        response.statusCode = 400;
        response.end(JSON.stringify({error:error.message}));
      });
  }

  else if(request.url === "/Payments" && request.method === "GET"){
    Payments.find().toArray()
      .then(data => {
        response.statusCode = 200;
        response.setHeader("content-type","application/json");
        response.end(JSON.stringify(data));
      })
      .catch(error => {
        response.statusCode = 400;
        response.end(JSON.stringify({error:error.message}));
      });
  }

  // ------------------- POST -------------------
  else if(request.url === "/Add_Customer" && request.method === "POST"){
    let body = "";
    request.on("data", chunk => body += chunk);
    request.on("end", () => {
      let customer = JSON.parse(body);
      Customers.insertOne(customer)
        .then(result => {
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(error => {
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  else if(request.url === "/Add_Plan" && request.method === "POST"){
    let body = "";
    request.on("data", chunk => body += chunk);
    request.on("end", () => {
      let plan = JSON.parse(body);
      Plans.insertOne(plan)
        .then(result => {
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(error => {
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  else if(request.url === "/Add_Payment" && request.method === "POST"){
    let body = "";
    request.on("data", chunk => body += chunk);
    request.on("end", () => {
      let payment = JSON.parse(body);
      Payments.insertOne(payment)
        .then(result => {
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(error => {
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  // ------------------- PUT -------------------
  else if(request.url.startsWith("/Edit_Customer/") && request.method === "PUT"){
    let id = request.url.split("/")[2];
    let body = "";
    request.on("data", chunk => body += chunk);
    request.on("end", async function() {
      try {
        let customer = JSON.parse(body);
        delete customer._id;
        await Customers.updateOne({ _id: new ObjectId(id) }, { $set: customer });
        const updatedCustomer = await Customers.findOne({ _id: new ObjectId(id) });
        response.statusCode = 200;
        response.setHeader("content-type", "application/json");
        response.end(JSON.stringify(updatedCustomer));
      } catch(error) {
        response.statusCode = 400;
        response.end(JSON.stringify({ error: error.message }));
      }
    });
  }

  else if(request.url === "/Edit_Plan" && request.method === "PUT"){
    let body = "";
    request.on("data", chunk => body += chunk);
    request.on("end", () => {
      let plan = JSON.parse(body);
      let id = plan._id;
      delete plan._id;
      Plans.updateOne({_id:new ObjectId(id)}, {$set:plan})
        .then(result => {
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(error => {
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  else if(request.url === "/Edit_Payment" && request.method === "PUT"){
    let body = "";
    request.on("data", chunk => body += chunk);
    request.on("end", () => {
      let payment = JSON.parse(body);
      let id = payment._id;
      delete payment._id;
      Payments.updateOne({_id:new ObjectId(id)}, {$set:payment})
        .then(result => {
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(error => {
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  // ------------------- DELETE -------------------
  else if(request.url.startsWith("/Delete_Customer/") && request.method === "DELETE"){
    const id = request.url.split("/")[2];
    try {
      Customers.deleteOne({ _id: new ObjectId(id) })
        .then(result => {
          if(result.deletedCount === 1){
            response.statusCode = 200;
            response.setHeader("content-type","application/json");
            response.end(JSON.stringify({ success: true, message: "Customer deleted" }));
          } else {
            response.statusCode = 404;
            response.end(JSON.stringify({ success: false, message: "Customer not found" }));
          }
        })
        .catch(error => {
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    } catch(err){
      response.statusCode = 400;
      response.end(JSON.stringify({ error: "Invalid ID format" }));
    }
  }

  else if(request.url === "/Delete_Plan" && request.method === "DELETE"){
    let body = "";
    request.on("data", chunk => body += chunk);
    request.on("end", () => {
      let data = JSON.parse(body);
      Plans.deleteOne({_id:new ObjectId(data._id)})
        .then(result => {
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(error => {
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  else if(request.url === "/Delete_Payment" && request.method === "DELETE"){
    let body = "";
    request.on("data", chunk => body += chunk);
    request.on("end", () => {
      let data = JSON.parse(body);
      Payments.deleteOne({_id:new ObjectId(data._id)})
        .then(result => {
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(error => {
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  // ------------------- LOGIN -------------------
  else if(request.url === "/Login" && request.method === "POST"){
    let body = "";
    request.on("data", chunk => body += chunk);
    request.on("end", async function(){
      const { username, password } = JSON.parse(body);
      try {
        const admin = await db.collection("Admin").findOne({ username });
        if(admin && admin.password === password){
          response.statusCode = 200;
          response.setHeader("Content-type","application/json");
          response.end(JSON.stringify({ success: true, message: "Login successful" }));
        } else {
          response.statusCode = 401;
          response.setHeader("Content-type","application/json");
          response.end(JSON.stringify({ success: false, message: "Invalid username or password" }));
        }
      } catch(err){
        response.statusCode = 500;
        response.end(JSON.stringify({ success: false, message: err.message }));
      }
    });
  }

  // ------------------- UPDATE PASSWORD -------------------
  else if(request.url === "/Update_Password" && request.method === "POST"){
    let body = "";
    request.on("data", chunk => body += chunk);
    request.on("end", async function(){
      try {
        const { newPassword } = JSON.parse(body);
        if(!newPassword){
          response.statusCode = 400;
          response.setHeader("content-type","application/json");
          response.end(JSON.stringify({ success: false, message: "Password cannot be empty" }));
          return;
        }
        await db.collection("Admin").updateOne(
          { username: "kartantech" },
          { $set: { password: newPassword } }
        );
        response.statusCode = 200;
        response.setHeader("content-type","application/json");
        response.end(JSON.stringify({ success: true, message: "Password updated successfully!" }));
      } catch(err){
        response.statusCode = 500;
        response.setHeader("content-type","application/json");
        response.end(JSON.stringify({ success: false, message: err.message }));
      }
    });
  }

  // ------------------- NOT FOUND -------------------
  else {
    response.statusCode = 404;
    response.setHeader("content-type","application/json");
    response.end(JSON.stringify({error:"Route Not Found"}));
  }
}

// ------------------- SERVER START -------------------
const server = http.createServer(handleRequest);
server.listen(9191, '0.0.0.0', function() {
  console.log("Server running on http://192.168.0.192:9191");
});
console.log("BILLING MICROSERVICE STARTED");
