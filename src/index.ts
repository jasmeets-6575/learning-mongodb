import { Filter, MongoClient, ObjectId } from "mongodb"
import dotenv from 'dotenv'

dotenv.config()

const uri = process.env.MONGO_URI;

if(!uri) {
    throw new Error("MONGO_URI is not found in .env file ")
}

const client = new MongoClient(uri);

interface User {
    _id?: ObjectId;
    name: string;
    email: string;
    signed_up_at: Date;
}

async function insertOne(run: boolean) {
    if (!run) {
        return;
    }

    try {
        await client.connect();
        console.log('Conected successfully to MongoDB!');
        
        const database = client.db("project1");
        const users = database.collection<User>('users')

        const newUser: User = {
            name: "Joe smilga",
            email: 'Joe@gmail.com',
            signed_up_at: new Date()
        }

        const result = await users.insertOne(newUser);
        console.log(`A new user was inserted with the auto-generated _id: ${result.insertedId}`);
    } catch (error) {
        console.error("Failed to connect or insert document", error);
    } finally {
        await client.close();
    }
}

interface Product {
    _id?: ObjectId;
    name: string;
    category?: string;
    price: number;
    tags?: string[];
}

async function insertMany (run: boolean) {
    if(!run) {
        return;
    }

    try {
        await client.connect()
        console.log("Connected successfully to MongoDB!");

        const database = client.db('project1');
        const products = database.collection<Product>("products");

        const newProducts: Product[] = [
            { name: "Wireless Keyboard", category: "Electronics", price: 4500 },
            { name: "Coffee Mug", category: "Kitchenware", price: 800 },
            { name: "Notebook", category: "Stationery", price: 250 }
        ];

        const result = await products.insertMany(newProducts)
        console.log(`➡️ Successfully inserted ${result.insertedCount} documents.`);

    } catch (error) {
        console.error(" Failed to connect or insert documents", error);
    } finally {
        await client.close()
    }
}

async function findOne (run: boolean) {
    if(!run) {
        return;
    }

    try {
        await client.connect();
        console.log("✅ Connected successfully to MongoDB!");

        const database = client.db("project1");
        const products = database.collection<Product>("products");

        const query = { name: "coffe mug"};
        const product = await products.findOne(query);

        if (product) {
            console.log("➡️ Found one product:");
            console.log(product);
        } else {
            console.log(" No product found with that name.");
        }

    } catch (error) {
        console.error("🔥 Failed to find document", error);
    } finally {
        await client.close()
    }
}

async function findMany(run: boolean) {
    if(!run) {
        return;
    }

    try {
        await client.connect()
        console.log("✅ Connected successfully to MongoDB!");

        const database = client.db("project1")
        const products = database.collection<Product>('products');

        const query = { category: 'electronics'}

        const cursor = products.find(query);

        const results = await cursor.toArray()
        cursor.rewind()

        if (results.length > 0) {
            console.log(`➡️ Found ${results.length} product(s):`);
            console.log(results);
        } else {
            console.log("❌ No products found in that category.");
        }

    } catch (error) {
        console.error("Failed to find documents", error);
    } finally {
        await client.close();
    }
}

async function updateOne(run: boolean) {
    if (!run) {
        return;
    }

    try {
        await client.connect();
        console.log("Connected successfully to MongoDB!");

        const database = client.db('project1');
        const products = database.collection<Product>('products')

        const filter = {name: "wireless keyboard"};
        const updateDoc = {
            $set: {
                price: 4300,
                stock: 50
            }
        }

        const result = await products.updateOne(filter, updateDoc);
        console.log(`➡️ Matched ${result.matchedCount} document(s) and modified ${result.modifiedCount} document(s).`)

        console.log("\n🔍 Finding the updated document...");
        const updatedProduct = await products.findOne(filter);
        console.log(updatedProduct);

    } catch (error) {
        console.error("Failed to update document", error);
    } finally {
        client.close()
    }
}

async function updateMany(run: boolean) {
    if (!run) {
        return;
    }

    try {
        await client.connect();
        console.log("✅ Connected successfully to MongoDB!");

        const database = client.db("myFirstDatabase");
        const products = database.collection<Product>("products");

        const filter = {};

        const updateDoc = {
            $set: {
                last_updated: new Date(),
            }
        }

        const result = await products.updateMany(filter, updateDoc);
        console.log(`Successfully updated ${result.modifiedCount} document(s).`);

    } catch (error) {
        console.error(" Failed to update documents", error);
    } finally {
        await client.close();
    }
}

async function deleteOne(run: boolean) {
    if (!run) {
        return;
    }

    try {
        await client.connect();
        console.log("✅ Connected successfully to MongoDB!");

        const database = client.db("myFirstDatabase");
        const products = database.collection<Product>("products");

        const filter = { name: "Notebook" };

        const result = await products.deleteOne(filter);

        if (result.deletedCount === 1) {
            console.log("➡️ Successfully deleted one document.");
        } else {
            console.log("❌ No documents matched the filter. Deleted 0 documents.");
        }

    } catch (error) {
        console.error("🔥 Failed to delete document", error);
    } finally {
        await client.close();
    }
}

async function deleteMany(run: boolean) {
    if (!run) {
        return;
    }

    try {
        await client.connect();
        console.log("Connected successfully to MongoDB!");

        const database = client.db("myFirstDatabase");
        const products = database.collection<Product>("products");

        const filter = { last_updated: { $exists: true } };

        const result = await products.deleteMany(filter);

        console.log(`Successfully deleted ${result.deletedCount} document(s).`);

    } catch (error) {
        console.error("Failed to run delete", error);
    } finally {
        await client.close();
    }
}

async function cursor(run: boolean) {
    if (!run) {
        return;
    }

    try {
        await client.connect();
        const database = client.db("myFirstDatabase");
        const products = database.collection<Product>("products");

        const deleteResult = await products.deleteMany({});
        console.log(`Delete Result:-`, deleteResult);

        const sampleProducts: Product[] = Array.from({ length: 10 }, (_, i) => ({
            name: `Product ${i + 1}`,
            category: `Category ${i % 2}`,
            price: (i + 1) * 10,
        }));

        const insertResult = await products.insertMany(sampleProducts);
        console.log('Insert Result:-', insertResult);

        console.log("✅ Inserted 10 sample products.");

        console.log("\n iterating through products with a cursor:");
        const cursor = products.find({});

        for await (let doc of cursor) {
            console.log(doc);
        }
    } catch (error) {
        console.error("🔥 Operation failed", error);
    } finally {
        await client.close();
    }
}

async function comparisonOperator(run: boolean){
    if (!run) {
        return
    }

    try {
        await client.connect()
        const database = client.db('project1')
        const products = database.collection<Product>('products')

        // const query = { price: { $gte: 70} };
        // const query = { price: { $gt: 70} };
        // const query = { price: { $lt: 70} };
        // const query = { price: { $gte: 70} };
        const query = { price: { $ne: 70} };

        const result = await products.find(query).toArray()
        console.log(result);
    } catch (error) {
        console.error("🔥 Operation failed", error);
    } finally {
        await client.close()
    }
}

async function logicalOperator(run: boolean) {
    if (!run) {
        return
    }

    try {
        await client.connect();
        const database = client.db('project1')
        const products = database.collection<Product>('products');

        const or1 = {
            $or : [
                {price : { $lt: 50} }, 
                {price : { $gt: 50} },
            ]
        }
        const or2 = {
            $or : [
                { category: { $eg: "tech"} },
                { category: "furniture" }
            ]
        }

        const or3 = { 
            $or: [
                { name: /^P/},
                { price: 20 }
            ]
        }

        const or4 = {
            category: 'Tech',
            $or: [
                {price : { $lt: 50} }, 
                {price : { $gt: 50} },
            ]
        }

        const and1 = {
            $and: [
                { price : {$gt: 50}},
                { category: 'tech'},
                {price : { $lte: 50}}
            ]
        }

        const and2 = {
            $and : [
                { category: 'tech'},
                { tags: 'gift'},
                { price: {$gte: 100, $lte: 1000}}
            ]
        }

        const nor1 = {
            $nor: [
                { category: 'tech'},
                { price : { $lt: 50}}
            ]
        }

        const nor2 = {
            $nor : [
                { category: 'education'},
                { tags: { $exist: true}}
            ]
        }

        const nor3 = {
            $nor: [
                { price: {$lt: 50}},
                { tags: {$in: ['tech', 'furniture']}}
            ]
        }

        const not1 = {
            price: {$not : {$lte : 50}}
        }

        const not2 = {
            price: { $not: /^B/ }
        }

        const not3 = {
            category: { $not : /^tech$/ }
        }

        const not4 = {
            tags: { $not: { $exists: true} }
        }

        const not5 = {
            $and : [
                { price: { $not: { $gte: 100, $lte: 1000 } } },
                { category: { $not: /^tech$/ } }
            ]
        }

        const queryOr = {
            $or : [
                { price: { $lt: 30} },
                { price: { $gte: 90} } 
            ]
        }

        const queryAnd = {
            $or: [
                { price: { $lte: 30 } },
                { price: { $gte: 50 } }
            ],
            $and: [
                { price: { $lte: 50 } },
                { name: 'Product 3'}
            ]
        }

        const result = await products.find(queryAnd).toArray()
        console.log(result);
        
    } catch (error) {
        console.error("🔥 Operation failed", error);
    } finally {
        await client.close()
    }
}

async function arrayOperator(run: boolean) {
    if (!run) {
        return;
    }

    try {
        await client.connect();
        const database = client.db("project1");
        const products = database.collection<Product>("products");
    
        console.log("✅ Inserted new sample data.");

        const in1 = {
            tags: { $in: ['tech']}
        }

        const in2 = {
            tags: { $in: ['tech', 'gift']},
            price: { $lte: 500}
        }

        const queryIn = {
            name: { $in: ["Book", "Laptop"] }
        }

        const elemMatch1 = {
            tags: { $elemMatch: { $in: ["tech", "gift"] } },
            price: { $gt: 100 }
        };

        const elemMatch2 = {
            tags: { $elemMatch: { $in: ["tech", "gift"] } },
            price: { $gt: 100 }
        };
        
        
        const queryAll = {
            tags: { $all: ["tech", "gift"] }
        }
        const querySize = {
            tags: { $size: 2 }
        }
        const result = await products.find(querySize).toArray();
        console.log(result);
    } catch(error) {
        console.log(error);
    } finally {
        await client.close();
    }
}

async function elementOperator(run: boolean) {
    if (!run) {
        return;
    }

    try {
        await client.connect();
        const database = client.db("project1");
        const products = database.collection<Product>("products");

        const query1 = { available: { $exists: true } };
        const query2 = {
            available: { $exists: true },
            category: "Tech"
        };
        // type
        const query3 = { tags: { $type: "array" } };
        const query4 = { available: { $type: "bool" } };
        // mod
        const query5 = { price: { $mod: [10, 0] } };
        const query6 = { price: { $mod: [5, 1] } };

        const queryExists = {
            name: { $exists: true }
        }
        const queryType: Filter<Product> = {
            name: { $type: 'string' }
        }
        const result = await products.find(queryType).toArray();
        console.log(result);
    } catch(error) {
        console.log(error);
    } finally {
        await client.close();
    }
}

async function projectionOperator(run: boolean) {
    if (!run) {
        return;
    }

    try {
        await client.connect();
        const database = client.db("project1");
        const products = database.collection<Product>("products");

        const projection = {
            _id: 0,
            name: 1,
            "specs.weight": 1,
            "specs.dimensions.width": 1
        };

        const query = {
            $and: [
                { price: { $lte: 50 } },
                { category: "Category 1" },
            ]
        }
        const result = await products.find(query).project({ _id: 0, price: 1, category: 1 }).toArray();
        console.log(result);
    } catch(error) {
        console.log(error);
    } finally {
        await client.close();
    }
}

async function index(run: boolean) {
    if(!run) {
        return;
    }

    try {
        await client.connect();
        const database = client.db('project1')
        const products = database.collection<Product>('products');

        const result = await products.createIndex({price: 1})
        console.log(result);
        
    } catch (error) {
        console.log(error);
    } finally {
        await client.close();
    }
}

async function compoundIndex(run: boolean) {
    if(!run) {
        return;
    }

    try {
        await client.connect();
        const database = client.db('project1')
        const products = database.collection<Product>('products');

        const result = await products.createIndex({price: 1})
        console.log(result);
        
    } catch (error) {
        console.log(error);
    } finally {
        await client.close();
    }
}

async function explain(run: boolean) {
    if(!run){
        return;
    }

    try {
        await client.connect();

        const database = client.db('project1')
        const products = database.collection<Product>('products');

        const result = await products.find({ name: 'Laptop', price: 200}).explain()
        console.log(result);
        
    } catch (error) {
        console.log(error);
    } finally {
        await client.close()
    }
}

async function aggregation(run: boolean){
    if (!run) {
        return;
    }

    try {
        await client.connect()

        const database = client.db('project1')
        const products = database.collection<Product>('products');

        // await products.deleteMany({})
        // await products.insertMany([
        //     { name: "Laptop", price: 1200, category: "Electronics", tags: ["tech", "gift"] },
        //     { name: "Headphones", price: 150, category: "Electronics", tags: ["tech", "audio"] },
        //     { name: "Coffee Maker", price: 80, category: "Kitchen", tags: ["home", "gift"] },
        //     { name: "Book", price: 20, category: "Stationery", tags: ["reading"] }
        // ]);

        console.log('INserted successfully');
        

        const tempPipeline = [
            { $group: { _id: null, total: { $sum: 1 } } }
        ]

        const pipeline1 = [
            { $group: { _id: "$productId", totalOrders: { $sum: 1 } } },
            { $sort: { totalOrders: -1 } }
        ]

        const pipeline2 = [
            { $match: { active: true } },
            
            { $group: { 
                _id: "$department",
                maxSalary: { $max: "$salary" },
                minSalary: { $min: "$salary" }
            } 
            },
            { $sort: { maxSalary: -1 } }
        ]

        const pipeline3 = [
            { $match: { status: "completed" } },
            { 
                $group: { 
                    _id: { city: "$city", customerId: "$customerId" },
                    totalSpent: { $sum: "$amount" }
            } 
            },
            { $sort: { "_id.city": 1, totalSpent: -1 } },
            { 
                $group: { 
                    _id: "$_id.city",
                    topCustomer: { $first: "$_id.customerId" },
                    maxSpent: { $first: "$totalSpent" }
            }
            },
            { $sort: { maxSpent: -1 } }
        ]

        const pipeline = [
            {
                $group: {
                    _id: '$category',
                    numProducts: {$sum: 1}
                }
            }, 
            {
                $sort : { $id: 1 }
            }]

        const results = await products.aggregate(tempPipeline).toArray()

        console.log("Aggregation Results:");
        console.log(results);

    } catch (error) {
        console.log(error);
    } finally {
        await client.close()
    }
}

insertOne(false);

insertMany(false);

findOne(false); 

findMany(false);

updateOne(false);

updateMany(false)

deleteOne(false)

deleteMany(false)

cursor(false)

comparisonOperator(false)

logicalOperator(false)

arrayOperator(false);

elementOperator(false);

projectionOperator(false);

index(false);

compoundIndex(false)

explain(false)

aggregation(false)