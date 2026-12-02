const {MongoClient}=require('mongodb');
let connection;
module.exports=async function(){if(!process.env.MONGODB_URI)throw new Error('Missing database configuration');if(!connection){const client=new MongoClient(process.env.MONGODB_URI);connection=client.connect().catch(e=>{connection=null;throw e})}return (await connection).db('jchristmas').collection('sessions')};
