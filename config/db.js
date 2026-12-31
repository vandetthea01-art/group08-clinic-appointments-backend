
const { Pool, types } = require("pg");


types.setTypeParser(1082, (v) => v);              
types.setTypeParser(1083, (v) => v.slice(0, 5));  
types.setTypeParser(1700, (v) => Number(v));      
types.setTypeParser(20, (v) => Number(v));        

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

pool.on("error", (err) => console.error("Unexpected PostgreSQL error:", err.message));

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};