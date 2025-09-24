"use strict";

var _dotenv = require("dotenv");

var _dotenv2 = _interopRequireDefault(_dotenv);

var _user = require("../model/user");

var _user2 = _interopRequireDefault(_user);

var _jsonwebtoken = require("jsonwebtoken");

var _jsonwebtoken2 = _interopRequireDefault(_jsonwebtoken);

var _expressJwt = require("express-jwt");

var _expressJwt2 = _interopRequireDefault(_expressJwt);

var _config = require("../config");

var _config2 = _interopRequireDefault(_config);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

_dotenv2.default.config();

var adminAuthorization = function adminAuthorization(req, res, next) {
  var auth = req.headers.authorization;
  if (auth) {
    var token = auth.split(' ');
    try {
      var decoded = _jsonwebtoken2.default.verify(token[1], process.env.SECRET);
      // console.log(decoded)
      if (decoded.type == 'admin' || decoded.type == 'superadmin') {
        req.user_info = decoded;
        next();
      } else {
        res.status(403).json({ status: false, msg: "You have no access to this resource" });
        return;
      }
    } catch (err) {
      res.status(403).json({ status: false, msg: err.message });
      return;
    }
  } else {
    res.status(403).json({ status: false, msg: "Authorization-Token is required" });
    return;
  }
};

var superadminAuthorization = function superadminAuthorization(req, res, next) {
  var auth = req.headers.authorization;
  if (auth) {
    var token = auth.split(' ');
    try {
      var decoded = _jsonwebtoken2.default.verify(token[1], process.env.SECRET);
      if (decoded.type == 'superadmin') {
        req.user_info = decoded;
        next();
      } else {
        res.status(403).json({ status: false, msg: "[SUPER ADMIN] You have no access to this resource" });
        return;
      }
    } catch (err) {
      res.status(403).json({ status: false, msg: err.message });
      return;
    }
  } else {
    res.status(403).json({ status: false, msg: "Authorization-Token is required" });
    return;
  }
};

var userAuthentication = function userAuthentication(req, res, next) {
  var auth = req.headers.authorization;
  if (auth) {

    var token = auth.split(' ');
    try {
      var decoded = _jsonwebtoken2.default.verify(token[1], process.env.SECRET);
      req.user_info = decoded;
      next();
    } catch (err) {
      res.status(403).json({ status: false, msg: err.message });
      return;
    }
  } else {
    res.status(403).json({ status: false, msg: "Authorization-Token is required" });
    return;
  }
};

module.exports = {
  adminAuthorization: adminAuthorization,
  userAuthentication: userAuthentication,
  superadminAuthorization: superadminAuthorization
};
//# sourceMappingURL=adminAuth.js.map