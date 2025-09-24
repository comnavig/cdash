import env from "dotenv";
env.config();

import User from "../model/user";
import jwt from "jsonwebtoken";
import expressJwt from "express-jwt";
import config from '../config';

let adminAuthorization = (req, res, next) => {
  var auth = req.headers.authorization;
  if (auth) {
    var token = auth.split(' ');
    try {
        var decoded = jwt.verify(token[1], process.env.SECRET);
        // console.log(decoded)
        if (decoded.type == 'admin' || decoded.type == 'superadmin') {
           req.user_info = decoded;
           next();
        } else {
          res.status(403).json({status: false, msg: "You have no access to this resource"})
          return;
        }
      } catch(err) {
        res.status(403).json({status: false, msg: err.message})
        return;
      }
    } else {
      res.status(403).json({status: false, msg: "Authorization-Token is required"})
      return;
    }

}


let superadminAuthorization = (req, res, next) => {
  var auth = req.headers.authorization;
  if (auth) {
    var token = auth.split(' ');
    try {
        var decoded = jwt.verify(token[1], process.env.SECRET);
        if (decoded.type == 'superadmin') {
          req.user_info = decoded;
          next();
        } else {
          res.status(403).json({status: false, msg: "[SUPER ADMIN] You have no access to this resource"})
          return;
        }
      } catch(err) {
        res.status(403).json({status: false, msg: err.message})
        return;
      }
    } else {
      res.status(403).json({status: false, msg: "Authorization-Token is required"})
      return;
    }

}


let userAuthentication = (req, res, next) => {
  var auth = req.headers.authorization;
  if (auth) {
    
    var token = auth.split(' ');
    try {
        var decoded = jwt.verify(token[1], process.env.SECRET);
        req.user_info = decoded;
        next();
      } catch(err) {
        res.status(403).json({status: false, msg: err.message})
        return;
      }
    } else {
      res.status(403).json({status: false, msg: "Authorization-Token is required"})
      return;
    } 
}


module.exports = {
  adminAuthorization,
  userAuthentication,
  superadminAuthorization
};
