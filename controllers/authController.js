const userDb = {
    users: require('../model/users.json'),
    setUsers: function (data) {this.users = data}
}

const bycrypt = require('bycrypt');

const handleLogin = async(req,res)=>{
     const{user,pwd} = req.body;
    if(!user || !pwd) return res.status(400).json({'message': 'Username and password required!'});
    const foundUser = userDb.users.find(person => person.username === user);
    if(!foundUser) return res.sendStatus(401);// unauthorized
    //evaluate pswd
    const match = await bycrypt.compare(pwd, foundUser.password);
    if(match){
        //create later JWTs
        res.json({"success": `user ${user} is logged in`})
    }else{
        res.sendStatus(401);
    }
}

module.exports = {handleLogin}