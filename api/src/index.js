import env from "dotenv";
env.config();
import 'babel-polyfill'
import http from "http";
import express from "express";
var app = express();
import bodyParser from "body-parser";
import passport from "passport";
import upload from "express-fileupload";
const morgan = require('morgan');
var cors = require('cors')
import { join } from 'path';
var server;
server = http.createServer(app);
const LocalStrategy = require('passport-local').Strategy;
import errorHandler from "./middleware/errorHandler";
import routes from "./routes";
import provider from "./providers";
import config from "./config";
let User = require('./model/user');

process.on('uncaughtException', function (err) {
  console.error(err);
  console.log("Node NOT Exiting...");
});


app.use(bodyParser.json({ limit: "50mb", extended: true }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true, parameterLimit: 50000 }));
app.use(express.json());
app.use(morgan('combined'));
app.use(upload());


app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Origin, Content-Type, Accept');
  res.setHeader('Access-Control-Allow-Credentials', true);
  next();
});

app.use(cors());
app.use(passport.initialize());
const publicImages = express.static(join(__dirname, '../uploads/'));

app.use('/uploads', publicImages);

app.get('/', (req, res) => {
  res.json({ status: true, msg: "Welcome to Cdash API" });
});

passport.use(new LocalStrategy({
  usernameField: 'email',
  passwordField: 'password'
},
  User.authenticate()
));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());




//api routes v1
app.use('/v1', routes);
// provider.cron;
app.use(errorHandler);

server.listen(process.env.PORT || 3000, () => {
  console.log(`Started on port ${process.env.PORT} || ${config.secret.url}`);
})

export default app;
