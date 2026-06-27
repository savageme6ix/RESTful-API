require('dotenv').config();
const express = require('express');
const {logger} = require('./middleware/logEvents');
const app = express();
const path = require('path');
const cors = require('cors');
const verifyJWT = require('./middleware/verifyJWT');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const connectDb = require('./config/dbConn');
const PORT = process.env.PORT || 3500;

//Connect to monogDb

connectDb();

// custom middleware logger
app.use(logger)
app.use(cors())
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '/public')));
app.use('/' ,require('./routes/root'))
app.use('/register' ,require('./routes/register'));
app.use('/auth' ,require('./routes/auth'));
app.use('/refresh' ,require('./routes/refresh'));
app.use('/logout' ,require('./routes/logout'));
app.use(verifyJWT);
app.use('/employees', require('./routes/api/employees'));

app.get('/*',(req,res)=>{
    res.status(404).sendFile(path.join(__dirname,'views','404.html'))
})

mongoose.connection.once('open', ()=>{
    console.log('Connected to MongoDB')
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
})
