require('dotenv').config();
const express = require('express');
const ejs = require('ejs');
const DBCon = require('./app/config/db');
const cors = require('cors')
const session = require('express-session');
const cookieParser = require('cookie-parser');
// const path = require('path');

const app = express();

DBCon();

app.use(cors())

app.set('view engine', 'ejs');
app.set('views', 'views');

app.use(express.static("public"));
// app.use(express.static(path.join(__dirname, 'public')));

app.use(cookieParser())
app.use(session({
    secret: process.env.SESSION_SECRECT,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24
    }
}))

const methodOverride = require('method-override');
app.use(methodOverride('_method'));

app.use(express.json());
app.use(express.urlencoded({ extended : true }))

const apiRouter = require('./app/routes');
app.use(apiRouter)

const PORT = 3006;

app.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`);
})

