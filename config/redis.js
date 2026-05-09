const { createClient } = require("redis");

const client = createClient({
  username: "default",
  password: process.env.REDIS_PASSWORD,
  socket: {
    host: "redis-17524.crce206.ap-south-1-1.ec2.cloud.redislabs.com",
    port: 17524,
  }
});

client.on("error", (err) => {
  console.error("Redis Client Error", err);
});

const connectRedis = async () => {
  await client.connect();
  console.log("Redis Connected");
};

module.exports = { client, connectRedis };
