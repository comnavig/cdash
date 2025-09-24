'use strict';

var _dotenv = require('dotenv');

var _dotenv2 = _interopRequireDefault(_dotenv);

var _passportLocalMongoose = require('passport-local-mongoose');

var _passportLocalMongoose2 = _interopRequireDefault(_passportLocalMongoose);

var _config = require('../config');

var _config2 = _interopRequireDefault(_config);

var _expressJwt = require('express-jwt');

var _expressJwt2 = _interopRequireDefault(_expressJwt);

var _jsonwebtoken = require('jsonwebtoken');

var _jsonwebtoken2 = _interopRequireDefault(_jsonwebtoken);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

_dotenv2.default.config();
var mongoose = require('mongoose');
var crypto = require('crypto');


var Schema = mongoose.Schema;

var TOKENTIME = '730d'; //2 years

var userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    lowercase: true,
    unique: true,
    required: true,
    trim: true
  },
  type: {
    type: 'String',
    default: 'user'
  },
  password: {
    type: String
  },
  role: {
    type: Schema.Types.ObjectId,
    default: null
  },
  date: {
    type: Date,
    default: Date.now
  }
});

userSchema.plugin(_passportLocalMongoose2.default);
userSchema.methods.generateJwt = function () {
  var authenticate = (0, _expressJwt2.default)({ secret: process.env.SECRET });

  var token = _jsonwebtoken2.default.sign({
    _id: this.id,
    email: this.username,
    name: this.name,
    role: this.role,
    type: this.type
  }, process.env.SECRET, {
    expiresIn: TOKENTIME
  });
  return token;
};

userSchema.methods.getUser = function (token) {
  try {
    var decoded = _jsonwebtoken2.default.verify(token, process.env.SECRET);
    return decoded;
  } catch (err) {
    console.log(err);
    return;
    // res.status(403).json({status: false, msg: err.message})
    // return;
  }
};

userSchema.methods.getID = function () {
  var auth = req.headers.authorization;
  var token = auth.split(' ');
  try {
    var decoded = _jsonwebtoken2.default.verify(token[1], process.env.SECRET);
    return decoded.id;
  } catch (err) {
    res.status(403).json({ status: false, msg: err.message });
    return;
  }
};

module.exports = mongoose.model('User', userSchema);
//# sourceMappingURL=user.js.map