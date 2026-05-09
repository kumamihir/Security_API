require("dotenv").config();
const express = require("express")
const mongoose = require("mongoose");
const checkBlockedIP = require("./middleware/CheckBlockedIp")
const { connectRedis } = require("./config/redis");
const authRoutes = require("./routes/authRoutes")


const app = express();
app.set("trust proxy",true);
app.use(express.json());
app.use(checkBlockedIP)
mongoose.connect(process.env.MONGO_URI)
.then(()=> console.log("mongo connected"))
.catch(err=>console.log(err));

connectRedis().catch(console.error);


app.get('/',(req,res)=>{
    res.send("Security Api Running")
});
app.use("/api/auth",authRoutes);

app.listen(process.env.PORT,()=>{
    console.log(`server daud rha h iss port prr ${process.env.PORT}`)
});