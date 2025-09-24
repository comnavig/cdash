"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _dotenv = require("dotenv");

var _dotenv2 = _interopRequireDefault(_dotenv);

require("babel-polyfill");

var _http = require("http");

var _http2 = _interopRequireDefault(_http);

var _express = require("express");

var _express2 = _interopRequireDefault(_express);

var _bodyParser = require("body-parser");

var _bodyParser2 = _interopRequireDefault(_bodyParser);

var _passport = require("passport");

var _passport2 = _interopRequireDefault(_passport);

var _expressFileupload = require("express-fileupload");

var _expressFileupload2 = _interopRequireDefault(_expressFileupload);

var _path = require("path");

var _errorHandler = require("./middleware/errorHandler");

var _errorHandler2 = _interopRequireDefault(_errorHandler);

var _routes = require("./routes");

var _routes2 = _interopRequireDefault(_routes);

var _providers = require("./providers");

var _providers2 = _interopRequireDefault(_providers);

var _config = require("./config");

var _config2 = _interopRequireDefault(_config);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

_dotenv2.default.config();

var app = (0, _express2.default)();

var morgan = require('morgan');
var cors = require('cors');

var server;
server = _http2.default.createServer(app);
var LocalStrategy = require('passport-local').Strategy;

var User = require('./model/user');

process.on('uncaughtException', function (err) {
  console.error(err);
  console.log("Node NOT Exiting...");
});

app.use(_bodyParser2.default.json({ limit: "50mb", extended: true }));
app.use(_bodyParser2.default.urlencoded({ limit: "50mb", extended: true, parameterLimit: 50000 }));
app.use(_express2.default.json());
app.use(morgan('combined'));
app.use((0, _expressFileupload2.default)());

app.use(function (req, res, next) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Origin, Content-Type, Accept');
  res.setHeader('Access-Control-Allow-Credentials', true);
  next();
});

app.use(cors());
app.use(_passport2.default.initialize());
var publicImages = _express2.default.static((0, _path.join)(__dirname, '../uploads/'));

app.use('/uploads', publicImages);

app.get('/', function (req, res) {
  res.json({ status: true, msg: "Welcome to Cdash API" });
});

_passport2.default.use(new LocalStrategy({
  usernameField: 'email',
  passwordField: 'password'
}, User.authenticate()));
_passport2.default.serializeUser(User.serializeUser());
_passport2.default.deserializeUser(User.deserializeUser());

//api routes v1
app.use('/v1', _routes2.default);
// provider.cron;
app.use(_errorHandler2.default);

server.listen(process.env.PORT || 3000, function () {
  console.log("Started on port " + process.env.PORT + " || " + _config2.default.secret.url);
});

exports.default = app;
//# sourceMappingURL=index.js.map