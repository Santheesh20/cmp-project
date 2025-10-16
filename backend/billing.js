const http = require("http");
const mongodb = require("mongodb");
const MongoClient = mongodb.MongoClient;
const ObjectId = mongodb.ObjectId;

let url = "mongodb://localhost:27017";
let dbName = "Gateway";
let Customers, Plans, Payments;

// Connect to MongoDB
MongoClient.connect(url)
  .then(function(client){
    console.log("MongoDB Connected Successfully");
    let db = client.db(dbName);
    Customers = db.collection("Customers");
    Plans = db.collection("Plans");
    Payments = db.collection("Payments");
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

  // ---------- GET ----------
  if(request.url === "/Customers" && request.method === "GET"){
    Customers.find().toArray()
      .then(function(data){
        response.statusCode = 200;
        response.setHeader("content-type","application/json");
        response.end(JSON.stringify(data));
        console.log("Fetched Customers", data);
      })
      .catch(function(error){
        response.statusCode = 400;
        response.end(JSON.stringify({error:error.message}));
      });
  }

  else if(request.url === "/Plans" && request.method === "GET"){
    Plans.find().toArray()
      .then(function(data){
        response.statusCode = 200;
        response.setHeader("content-type","application/json");
        response.end(JSON.stringify(data));
      })
      .catch(function(error){
        response.statusCode = 400;
        response.end(JSON.stringify({error:error.message}));
      });
  }

  else if(request.url === "/Payments" && request.method === "GET"){
    Payments.find().toArray()
      .then(function(data){
        response.statusCode = 200;
        response.setHeader("content-type","application/json");
        response.end(JSON.stringify(data));
      })
      .catch(function(error){
        response.statusCode = 400;
        response.end(JSON.stringify({error:error.message}));
      });
  }

  // ---------- POST ----------
  else if(request.url === "/Add_Customer" && request.method === "POST"){
    let body = "";
    request.on("data", function(chunk){ body += chunk; });
    request.on("end", function(){
      let customer = JSON.parse(body);
      Customers.insertOne(customer)
        .then(function(result){
          response.statusCode = 200;
          response.end(JSON.stringify(result));
          console.log("Inserted Customer", result);
        })
        .catch(function(error){
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  else if(request.url === "/Add_Plan" && request.method === "POST"){
    let body = "";
    request.on("data", function(chunk){ body = body + chunk; });
    request.on("end", function(){
      let plan = JSON.parse(body);
      Plans.insertOne(plan)
        .then(function(result){
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(function(error){
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  else if(request.url === "/Add_Payment" && request.method === "POST"){
    let body = "";
    request.on("data", function(chunk){ body += chunk; });
    request.on("end", function(){
      let payment = JSON.parse(body);
      Payments.insertOne(payment)
        .then(function(result){
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(function(error){
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  // ---------- PUT ----------
  else if (request.url.startsWith("/Edit_Customer/") && request.method === "PUT") {
  let id = request.url.split("/")[2]; // extract the id from the URL
  let body = "";
  request.on("data", chunk => body += chunk);
  request.on("end", async function () {
    try {
      let customer = JSON.parse(body);
      delete customer._id;

      await Customers.updateOne({ _id: new ObjectId(id) }, { $set: customer });

      // fetch updated record and return it
      const updatedCustomer = await Customers.findOne({ _id: new ObjectId(id) });

      response.statusCode = 200;
      response.setHeader("content-type", "application/json");
      response.end(JSON.stringify(updatedCustomer));
      console.log("Updated Customer:", updatedCustomer);
    } catch (error) {
      response.statusCode = 400;
      response.end(JSON.stringify({ error: error.message }));
    }
  });
}


  else if(request.url === "/Edit_Plan" && request.method === "PUT"){
    let body = "";
    request.on("data", function(chunk){ body = body + chunk; });
    request.on("end", function(){
      let plan = JSON.parse(body);
      let id = plan._id;
      delete plan._id;
      Plans.updateOne({_id:new ObjectId(id)}, {$set:plan})
        .then(function(result){
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(function(error){
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  else if(request.url === "/Edit_Payment" && request.method === "PUT"){
    let body = "";
    request.on("data", function(chunk){ body += chunk; });
    request.on("end", function(){
      let payment = JSON.parse(body);
      let id = payment._id;
      delete payment._id;
      Payments.updateOne({_id:new ObjectId(id)}, {$set:payment})
        .then(function(result){
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(function(error){
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  // ---------- DELETE ----------
  else if (request.url.startsWith("/Delete_Customer/") && request.method === "DELETE") {
  const id = request.url.split("/")[2];
  console.log("DELETE request received for ID:", id);

  try {
    const objectId = new ObjectId(id);
    Customers.deleteOne({ _id: objectId })
      .then(result => {
        console.log("MongoDB delete result:", result);
        if (result.deletedCount === 1) {
          response.statusCode = 200;
          response.setHeader("content-type", "application/json");
          response.end(JSON.stringify({ success: true, message: "Customer deleted" }));
          console.log(" Successfully deleted:", id);
        } else {
          response.statusCode = 404;
          response.end(JSON.stringify({ success: false, message: "Customer not found" }));
          console.log("No document found with this ID");
        }
      })
      .catch(error => {
        response.statusCode = 400;
        response.end(JSON.stringify({ error: error.message }));
        console.error("Error deleting:", error);
      });
  } catch (err) {
    console.error("Invalid ObjectId format:", id);
    response.statusCode = 400;
    response.end(JSON.stringify({ error: "Invalid ID format" }));
  }
}
else if(request.url === "/Delete_Plan" && request.method === "DELETE"){
    let body = "";
    request.on("data", function(chunk){ body = body + chunk; });
    request.on("end", function(){
      let data = JSON.parse(body);
      Plans.deleteOne({_id:new ObjectId(data._id)})
        .then(function(result){
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(function(error){
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  else if(request.url === "/Delete_Payment" && request.method === "DELETE"){
    let body = "";
    request.on("data", function(chunk){ body = body +  chunk; });
    request.on("end", function(){
      let data = JSON.parse(body);
      Payments.deleteOne({_id:new ObjectId(data._id)})
        .then(function(result){
          response.statusCode = 200;
          response.end(JSON.stringify(result));
        })
        .catch(function(error){
          response.statusCode = 400;
          response.end(JSON.stringify({error:error.message}));
        });
    });
  }

  // ---------- NOT FOUND ----------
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

