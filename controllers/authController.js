const userDb = {
    users: require('../model/users.json'),
    setUsers: function (data) {this.users = data}
}

const bycrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const fsPromises = require('fs').promises;
const path = require('path')

const handleLogin = async(req,res)=>{
     const{user,pwd} = req.body;
    if(!user || !pwd) return res.status(400).json({'message': 'Username and password required!'});
    const foundUser = userDb.users.find(person => person.username === user);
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
        const otherUsers = userDb.users.filter(person => person.username !== foundUser.username);
        const currentUser = {...foundUser,refreshToken}
        userDb.setUsers([...otherUsers,currentUser]);
        await fsPromises.writeFile(
            path.join(__dirname, "..",'model','users.json'),
            JSON.stringify(userDb.users)
        );
        
        res.cookie('jwt',refreshToken, {httpOnly: true, maxAge: 24*60*60*1000});
        res.json({accessToken});
    }else{
        res.sendStatus(401);
    }
}

module.exports = {handleLogin}