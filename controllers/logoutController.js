const User = require('../model/User');

const handleLogout = async (req,res)=>{
    //On client also delete the accessToken

     const cookies = req.cookies
     // If we don't even have a jwt cookie, we are done. 
    // (Note: Send 204 No Content, but also clearCookie just to be safe if a broken cookie exists
    if(!cookies?.jwt) return res.sendStatus(204);
    const refreshToken = cookies.jwt;

    //is refresh token in db
    const foundUser = await User.findOne({refreshToken}).exec();
    if(!foundUser) {
        // Token not found in DB, but cookie exists - Clear it anyway
        res.clearCookie('jwt',{httpOnly:true});
        return res.sendStatus(204);
    }

   // Delete refresh token in db
   // Since we already found the user, we can just mutate the document and save it
    foundUser.refreshToken = '';
    await foundUser.save();
    res.clearCookie('jwt',{httpOnly:true})// secure:true- only servers on https
    res.sendStatus(204);
}

module.exports = {handleLogout}