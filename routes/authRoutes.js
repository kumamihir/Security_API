router.post("/login",async (req,res)=>{
  try{
    const {email,password} = req.body;
    const user = await User.findOne({email});

    if(!user){
      return res.status(400).json({message:"User not found"});
    }

    const key = `failed:${user._id}`;
    const ip = req.headers["x-forwarded-for"] || req.ip;

    const failedattempts = await client.get(`failed:${user._id}`);
    if(failedattempts && parseInt(failedattempts)>5){

      await SecurityLog.create({
        userId: user._id,
        ip,
        eventType: "BRUTE_FORCE",
        message: "Too many failed login attempts"
      });

      await sendSecurityEmail(
        user.email,
        "Security Alert: Multiple Failed Login Attempts",
        `We detected multiple failed login attempts on your account from IP: ${ip}.
If this wasn't you, please reset your password immediately.`
      );

      return res.status(403).json({message:"Too Many Failed attempts.Try later."});
    }

    const check = await bcrypt.compare(password,user.password);
    if(!check){
      await client.incr(key);
      await client.expire(key,120);
      return res.status(400).json({message:"Wrong Password"});
    }

    await client.del(key);

    const geo = geoip.lookup(ip);
    const country = geo?.country;

    if(country && user.lastLoginCountry && user.lastLoginCountry!==country){
        
      await BlockedIp.create({
        ip,
        reason:"Suspicious login from new country"
      });

      await SecurityLog.create({
        userId: user._id,
        ip,
        eventType: "SUSPICIOUS_LOCATION",
        message: "Login attempt from new country"
      });

      await sendSecurityEmail(
        user.email,
        "Security Alert: Suspicious Login Detected",
        `A login attempt was detected from a new location.
IP Address: ${ip}
Country: ${country}

If this wasn't you, please secure your account immediately.`
      );

      return res.status(403).json({message:"Suspicious login detected.IP Blocked"});
    }

    user.lastLoginCountry = country;
    await user.save();

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({message:"Login Successful",token})

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});
