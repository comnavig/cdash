"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _mongoose = require("mongoose");

var _mongoose2 = _interopRequireDefault(_mongoose);

var _express = require("express");

var _user = require("../model/user");

var _user2 = _interopRequireDefault(_user);

var _organization = require("../model/organization");

var _organization2 = _interopRequireDefault(_organization);

var _log = require("../model/log");

var _log2 = _interopRequireDefault(_log);

var _bodyParser = require("body-parser");

var _bodyParser2 = _interopRequireDefault(_bodyParser);

var _passport = require("passport");

var _passport2 = _interopRequireDefault(_passport);

var _nodeEmoji = require("node-emoji");

var _nodeEmoji2 = _interopRequireDefault(_nodeEmoji);

var _config = require("../config");

var _config2 = _interopRequireDefault(_config);

var _bcryptjs = require("bcryptjs");

var _bcryptjs2 = _interopRequireDefault(_bcryptjs);

var _request = require("request");

var _request2 = _interopRequireDefault(_request);

var _authmiddleware = require("../middleware/authmiddleware");

var _adminAuth = require("../middleware/adminAuth");

var _auth = require("../helpers/auth");

var _email = require("../services/email");

var _helpers = require("../helpers");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }
// import notification from "../services/notification";

exports.default = function (_ref) {
  var config = _ref.config,
      db = _ref.db;

  var api = (0, _express.Router)();
  // 'v1/user'


  // api.post('/register', async (req, res) => {

  //   // console.log(req.body);
  //   // return;
  //   let type = req.body.type ? req.body.type : 'user';
  //   let role = req.body.role ? req.body.role : null;
  //   let email = req.body.email;

  //   User.findOne({username: email}, (err, user) => {
  //     if(err) {
  //       res.status().send({status: false, msg: err});
  //       return;
  //     }

  //       if (user) {
  //         res.send({status: false, msg: 'User already created. Kindly login instead'});
  //         return;
  //       }

  //       User.register(new User({ username: req.body.email, email: email, name: req.body.name, role: role, type: type }), req.body.password, (err, created_user) => {
  //         if (err) {
  //           console.log(err)
  //           if(err.code == 11000) {
  //             res.send({status: false, msg: 'User already created. Kindly login instead'});
  //           } else {
  //             res.send({status: false, msg: err.message});
  //           }
  //           return;
  //         }

  //         if (type == "superadmin") {
  //           Organization.findOne({}, (err, org) => {
  //               if (org) {
  //                 org.superAdmin = true;
  //                 org.save((err) => {
  //                 if (err) {
  //                   res.status(403).json({status: false, msg: 'Invalid data!'});
  //                 } 
  //               });
  //             }
  //           });
  //         }

  //         let token = created_user.generateJwt();
  //         res.json({status: true, data: { user_token: token }})
  //       });
  //     });
  // });

  api.post('/register', function () {
    var _ref2 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(req, res) {
      var type, role, email, existingUser, newUser, createdUser, org, token;
      return regeneratorRuntime.wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              _context.prev = 0;
              type = req.body.type ? req.body.type : 'user';
              role = req.body.role ? req.body.role : null;
              email = req.body.email;

              // Check if the user already exists

              _context.next = 6;
              return _user2.default.findOne({ username: email });

            case 6:
              existingUser = _context.sent;

              if (!existingUser) {
                _context.next = 9;
                break;
              }

              return _context.abrupt("return", res.status(400).json({ status: false, msg: 'User already exists. Kindly login instead' }));

            case 9:

              // Create a new user
              newUser = new _user2.default({
                username: req.body.email,
                email: email,
                name: req.body.name,
                role: role,
                type: type
              });
              _context.next = 12;
              return _user2.default.register(newUser, req.body.password);

            case 12:
              createdUser = _context.sent;

              if (!(type === "superadmin")) {
                _context.next = 21;
                break;
              }

              _context.next = 16;
              return _organization2.default.findOne({});

            case 16:
              org = _context.sent;

              if (!org) {
                _context.next = 21;
                break;
              }

              org.superAdmin = true;
              _context.next = 21;
              return org.save();

            case 21:
              token = createdUser.generateJwt();

              res.json({ status: true, data: { user_token: token } });
              _context.next = 29;
              break;

            case 25:
              _context.prev = 25;
              _context.t0 = _context["catch"](0);

              console.error('Error registering user:', _context.t0);
              if (_context.t0.code === 11000) {
                res.status(400).json({ status: false, msg: 'User already exists. Kindly login instead' });
              } else {
                res.status(500).json({ status: false, msg: 'Internal server error' });
              }

            case 29:
            case "end":
              return _context.stop();
          }
        }
      }, _callee, undefined, [[0, 25]]);
    }));

    return function (_x, _x2) {
      return _ref2.apply(this, arguments);
    };
  }());

  api.post('/login', function () {
    var _ref3 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3(req, res) {
      return regeneratorRuntime.wrap(function _callee3$(_context3) {
        while (1) {
          switch (_context3.prev = _context3.next) {
            case 0:
              // console.log(req.body)
              // User.findOne({email: req.body.email}, (err, user) => {
              //   if (err) {
              //     res.status(500).json({status: false, msg: "A server error occured"});
              //     return;
              //   }

              //   if (!user) {
              //     res.json({status: false, msg: "User doesn't exist"});
              //     return;
              //   }

              // })
              _passport2.default.authenticate('local', function () {
                var _ref4 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee2(err, user, info) {
                  var token, org, _token, id, type, role;

                  return regeneratorRuntime.wrap(function _callee2$(_context2) {
                    while (1) {
                      switch (_context2.prev = _context2.next) {
                        case 0:
                          if (!err) {
                            _context2.next = 3;
                            break;
                          }

                          res.status(404).json({ status: false, msg: err });
                          return _context2.abrupt("return");

                        case 3:
                          _context2.next = 5;
                          return _organization2.default.findOne();

                        case 5:
                          org = _context2.sent;


                          // If a user is found
                          if (user) {
                            _token = user.generateJwt();
                            user = user.getUser(_token);
                            id = user._id;
                            type = user.type;
                            role = user.role;

                            res.status(200).json({
                              status: true,
                              data: {
                                user_token: _token,
                                user_id: id,
                                type: type,
                                role: role,
                                organization: org
                              }
                            });
                          } else {
                            // If user is not found
                            res.status(200).json({ status: false, msg: 'Email or password is incorrect. Try to reset your password if you aren\'t sure' });
                          }

                        case 7:
                        case "end":
                          return _context2.stop();
                      }
                    }
                  }, _callee2, this);
                }));

                return function (_x5, _x6, _x7) {
                  return _ref4.apply(this, arguments);
                };
              }())(req, res);

            case 1:
            case "end":
              return _context3.stop();
          }
        }
      }, _callee3, undefined);
    }));

    return function (_x3, _x4) {
      return _ref3.apply(this, arguments);
    };
  }());

  // api.post('/verify', (req, res) => {
  //   User.findOne({ username: req.body.email }, (err, user) => {
  //     if (err) { 
  //       res.status(500).json({status: false, msg: "A server error occured"});
  //     } else {
  //       if (!user) {
  //         res.json({status: false, msg: "This user doesn't exist"});
  //       } else {   
  //         user.verified = true;
  //         user.save((err) => {
  //           if (err) {
  //             res.json({status: false, msg: "A server error occured"});
  //           } 
  //           sendEmail({
  //             from: "noreply@probot.ng",
  //             to: req.body.email,
  //             subject: "Account Verified",
  //             template: "user_verified",
  //             context: {
  //               fullname: req.body.name
  //             }
  //           });

  //           res.status(200).send({status: true, data: user, msg: 'Success. Your account is now verified'});
  //         });
  //       }


  //    }
  //   });
  // });


  api.get('/', _adminAuth.userAuthentication, function (req, res) {
    var count = Number(req.query.count ? req.query.count : 10);
    var skip = Number(req.query.skip ? req.query.skip : 0);

    var query = _user2.default.find({ type: { $ne: 'superadmin' } }).sort('-date').limit(count).skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });
    });
  });

  api.get('/all', _adminAuth.userAuthentication, function (req, res) {
    _user2.default.find({}, function (err, users) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      // we have deleted the user
      res.status(200).send({ status: true, data: users });
    }).sort("-date");
  });

  api.get('/count', _adminAuth.userAuthentication, function (req, res) {
    _user2.default.find({}, function (err, users) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      // we have deleted the user
      res.status(200).send({ status: true, data: users.length });
    });
  });

  api.post('/forgot', function (req, res) {
    _user2.default.findOne({ username: req.body.email }, function () {
      var _ref5 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee4(err, user) {
        var id, name, link;
        return regeneratorRuntime.wrap(function _callee4$(_context4) {
          while (1) {
            switch (_context4.prev = _context4.next) {
              case 0:
                if (!err) {
                  _context4.next = 3;
                  break;
                }

                res.status(500).json({ status: false, msg: "A server error occured" });
                return _context4.abrupt("return");

              case 3:
                if (user) {
                  _context4.next = 6;
                  break;
                }

                res.json({ status: false, msg: "This email doesn't exist" });
                return _context4.abrupt("return");

              case 6:
                id = user._id;
                name = user.name;
                link = process.env.domain + "change-password.php?u=" + id + "&ui=" + (0, _helpers.makeid)() + "&email=" + req.body.email;
                _context4.next = 11;
                return (0, _email.sendEmail)({
                  from: "noreply@Probot.ng",
                  to: req.body.email,
                  subject: "Change your password",
                  template: "reset",
                  context: {
                    link: link
                  }
                });

              case 11:
                res.status(200).send({ status: true, msg: "Hi, " + name + ", Kindly check your mail" });

              case 12:
              case "end":
                return _context4.stop();
            }
          }
        }, _callee4, undefined);
      }));

      return function (_x8, _x9) {
        return _ref5.apply(this, arguments);
      };
    }());
  });

  api.put('/change_password', _adminAuth.userAuthentication, function (req, res) {
    _user2.default.findById(req.body.user, function (err, user) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      if (!user) {
        res.status(500).json({ status: false, msg: "User doesn't exist" });
        return;
      }
      user.setPassword(req.body.password, function (err, user) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        // user.
        user.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }

          res.status(200).json({ status: true, msg: "Password successfully changed" });
          return;
        });
      });
    });
  });

  // api.put('/', authenticate, (req, res) => {
  //   Users.findById(req.user_info._id, (err, user) => {
  //     if (err) {
  //         if (err.name == "CastError") {
  //           res.status(403).json({status: false, msg: 'Invalid data!'});
  //         } else {
  //           res.status(403).json({status: false, msg: err});
  //         }
  //       return;
  //     }

  //     form.name = req.body.name;
  //     form.data = req.body.data;

  //     form.save((err, s) => {
  //       if (err) {
  //           res.status(500).json({status: false, msg: "A server error occured"});
  //           return;
  //       }

  //       let log = new Logs();
  //       log.name = req.user_info.name;
  //       log.user = req.user_info._id;
  //       log.module = "asset";
  //       log.action = "edit";

  //       log.save((err) => {
  //         if (err) {
  //             res.status(500).json({status: false, msg: "A server error occured"});
  //             return;
  //         }
  //       })
  //       res.status(200).send({status: true, msg: `Asset successfully edited`});

  //     })

  //   });
  // });


  api.put('/change_password/admin', _adminAuth.adminAuthorization, function (req, res) {
    _user2.default.findById(req.body.user, function (err, user) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      if (!user) {
        res.status(500).json({ status: false, msg: "User doesn't exist" });
        return;
      }
      user.setPassword(req.body.password, function (err, user) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        // user.
        user.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }

          var log = new _log2.default();
          log.name = req.user_info.name;
          log.user = req.user_info._id;
          log.module = "user password";
          log.action = "edit";
          log.for_id = user._id;
          log.for_name = user.name;

          log.save(function (err) {
            if (err) {
              res.status(500).json({ status: false, msg: "A server error occured" });
              return;
            }
          });

          res.status(200).json({ status: true, msg: "Password successfully changed for " + user.name });
          return;
        });
      });
    });
  });

  api.put('/password', _adminAuth.adminAuthorization, function (req, res) {
    _user2.default.findOne({ username: req.body.email }, function (err, user) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      if (!user) {
        res.status(500).json({ status: false, msg: "User doesn't exist" });
        return;
      }
      user.setPassword(req.body.password, function (err, user) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        // user.
        user.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }

          var log = new _log2.default();
          log.name = req.user_info.name;
          log.user = req.user_info._id;
          log.module = "user password";
          log.action = "edit";
          log.for_id = user._id;
          log.for_name = user.name;

          log.save(function (err) {
            if (err) {
              res.status(500).json({ status: false, msg: "A server error occured" });
              return;
            }
          });

          res.status(200).json({ status: true, msg: "Password successfully changed for " + user.name });
          return;
        });
      });
    });
  });

  api.put('/edit_profile', _adminAuth.userAuthentication, function (req, res) {
    _user2.default.findById(req.body.user, function (err, user) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      if (!user) {
        res.status(500).json({ status: false, msg: "User doesn't exist" });
        return;
      }
      user.setPassword(req.body.password, function (err, userd) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        userd.name = req.body.name;
        userd.email = user.username;
        userd.username = user.username;

        userd.save(function (err) {
          if (err) {
            console.log(err);
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
          res.status(200).json({ status: true, msg: "Password successfully changed for " + user.name });
          return;
        });
      });
    });
  });

  api.get('/:id', _adminAuth.userAuthentication, function (req, res) {
    _user2.default.findById(req.params.id, function (err, user) {
      if (err) {
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }
      res.json({ status: true, data: user });
    });
  });

  api.get('/', _adminAuth.userAuthentication, function (req, res) {
    _user2.default.findById({}, function (err, user) {
      if (err) {
        res.status(403).json({ status: false, msg: err });
        return;
      }
      res.json({ status: true, data: user });
    });
  });

  return api;
};
//# sourceMappingURL=user.js.map