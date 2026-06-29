const User = require('../model/User');
const bycrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const handleLogin = async(req,res)=>{
     const{user,pwd} = req.body;
    if(!user || !pwd) return res.status(400).json({'message': 'Username and password required!'});
    const foundUser = await User.findOne({username:user}).exec();
    if(!foundUser) return res.sendStatus(401);// unauthorized
    //evaluate pswd
    const match = await bycrypt.compare(pwd, foundUser.password);
    if(match){
        const roles= Object.values(foundUser.roles)
        //create JWTs
        const accessToken = jwt.sign(
            {"UserInfo":{
                "username": foundUser.username,
                "roles":roles
            }
            },
            process.env.ACCESS_TOKEN_SECRET,
            {expiresIn: '50s'}
        );

        const refreshToken = jwt.sign(
            {"username": foundUser.username},
            process.env.REFRESH_TOKEN_SECRET,
            {expiresIn: '1d'}
        );
            // Saving refresh Token with current user
        foundUser.refreshToken = refreshToken;
        const result = await foundUser.save;
        console.log(result)
        
        res.cookie('jwt',refreshToken, {httpOnly: true, maxAge: 24*60*60*1000});
        res.json({accessToken});
    }else{
        res.sendStatus(401);
    }
}

module.exports = {handleLogin}