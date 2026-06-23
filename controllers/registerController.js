const userDb = {
    users: require('../model/users.json'),
    setUsers: function (data) {this.users = data}
}

const fsPromises = require('fs').promises;
const path = require('path');
const bycrypt = require('bcrypt');

const handleNewUser = async (req,res)=>{
    const{user,pwd} = req.body;
    if(!user || !pwd) return res.status(400).json({'message': 'Username and password required!'});
    const duplicate = userDb.users.find(person => person.username === user);
    if (duplicate) return res.sendStatus(409);
    try{
        //encrypt passowrd
        const hashedPwd = await bycrypt.hash(pwd,10)
        //store new user
        const newUser = {
            "username":user, 
            "roles": {"User":2001},
            "password":hashedPwd
        };
        userDb.setUsers([...userDb.users, newUser])
        await fsPromises.writeFile(
            path.join(__dirname, '..', 'model','users.json'),
            JSON.stringify(userDb.users)
        );
        console.log(userDb.users);
        res.status(201).json({'success': `new user ${user} created`})
    } catch(err){
        res.status(500).json({'message':err.message});
    }
}

module.exports = {handleNewUser}