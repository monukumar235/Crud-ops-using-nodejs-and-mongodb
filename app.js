

import express from 'express';
import { MongoClient,ObjectId} from 'mongodb';

const app = express();
const port = 80;

const url = "mongodb://localhost:27017";
const dbName = "userDb";

app.use(express.json());
app.use(express.urlencoded());
app.use(express.static('public'))

const client = new MongoClient(url);

let db;

app.set('view engine','pug');

async function connectToServer() {
    await client.connect();
    console.log("Connected to Server....");
    db = client.db(dbName);
}

app.post("/add-user",async (req,res)=>{
    const {name,age,phone,city} = req.body;

    if(!name || !age || !phone || !city){
        return res.status(400).json({error : "Data can not be Empty!"});
    }
    const result = await db.collection('users').insertOne({
        name,age,phone,city
    });
    res.status(200).json({message :"User Added SuccessFully...",userId : result.insertedId});
});

app.get("/get-user", async (req,res)=>{

    const result = await db.collection('users').find().toArray();
    console.log(result);
    res.json(result);
})

app.put("/update-user/:id",async (req,res)=>{

    const id = req.params.id;
    const newData = req.body;

    if(!ObjectId.isValid(id)){
        return res.status(400).send({error :  "Id is not valid!"});
    }
    if(Object.keys(newData) === 0){
        return res.status(400).send({error : "Data Field Cann't be empty..."});
    }

    const result = await db.collection('users').replaceOne(
        {_id : new ObjectId(id)},
        newData
    );

    if(result.matchedCount === 1){
        res.status(200).send({message : "Updated Successfully..."});
    }
    else{
        res.status(404).send({message : "User not Found......"});

    }
});

app.patch("/update-user/:id",async (req,res)=>{

    const id = req.params.id;
    const updateData = req.body;

    if(!ObjectId.isValid(id)){
        return res.status(400).send({error : "Id is not valid..."});
    }
    if(Object.keys(updateData).length === 0){
        return res.status(400).send({error : "Data field Cannot be empty..."});
    }

    const result = await db.collection('users').updateOne(
        {_id : new ObjectId(id)},
        {$set : updateData}
    );

    if(result.matchedCount === 1){
        res.status(200).send({message : "SuccessFully updated...."});
    }
    else{
        res.status(404).send({message : "User not found........"});

    }
});


app.post("/save-user",async (req,res)=>{
    const {name,age,phone,city} = req.body;
    // console.log(data);

    if(!name || !age || !phone || !city){
        return res.status(400).send({error : "Data Field Can not be empty...."});
    }

    const result = await db.collection('users').insertOne(
        {name,age,phone,city}
    );

    res.status(200).send(`<h1>SuccessFully Added</h1><a href="/form.html">Go Back</a>`)
})

app.get("/show",async (req,res)=>{
    const users =await db.collection('users').find().toArray();
    console.log(users);
    res.render('index',{users : users});
})


app.listen(port,async ()=>{
    await connectToServer();
    console.log(`Server running on http://localhost:${port}`);
})