import env from "dotenv";
env.config();
const mongoose = require('mongoose');
const crypto = require('crypto');
import passportLocalMongoose from "passport-local-mongoose";
import config from '../config';
import expressJwt from "express-jwt";
import jwt from "jsonwebtoken";

const Schema = mongoose.Schema;

const TOKENTIME = '730d'; //2 years

var userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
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

userSchema.plugin(passportLocalMongoose);
userSchema.methods.generateJwt = function () {
  let authenticate = expressJwt({ secret: process.env.SECRET });

  let token = jwt.sign({
    _id: this.id,
    email: this.username,
    name: this.name,
    role: this.role,
    type: this.type
  },
    process.env.SECRET, {
    expiresIn: TOKENTIME
  });
  return token
};


userSchema.methods.getUser = function (token) {
  try {
    var decoded = jwt.verify(token, process.env.SECRET);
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
    var decoded = jwt.verify(token[1], process.env.SECRET);
    return decoded.id;
  } catch (err) {
    res.status(403).json({ status: false, msg: err.message })
    return;
  }

};


module.exports = mongoose.model('User', userSchema);
