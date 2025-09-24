"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _transaction = require("../model/transaction");

var _transaction2 = _interopRequireDefault(_transaction);

var _campaign = require("../model/campaign");

var _campaign2 = _interopRequireDefault(_campaign);

var _token = require("../model/token");

var _token2 = _interopRequireDefault(_token);

var _user = require("../model/user");

var _user2 = _interopRequireDefault(_user);

var _notification = require("../model/notification");

var _notification2 = _interopRequireDefault(_notification);

var _notification3 = require("../services/notification");

var _notification4 = _interopRequireDefault(_notification3);

var _assigns = require("../model/assigns");

var _assigns2 = _interopRequireDefault(_assigns);

var _request = require("request");

var _request2 = _interopRequireDefault(_request);

var _config = require("../config");

var _config2 = _interopRequireDefault(_config);

var _email = require("../services/email");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }

var schedule = require('node-schedule');


var cronJob = schedule.scheduleJob('*/1 * * * *', _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee11() {
  return regeneratorRuntime.wrap(function _callee11$(_context11) {
    while (1) {
      switch (_context11.prev = _context11.next) {
        case 0:
          // console.log('Cron job runs every second!', process.env.paystack_token);

          _transaction2.default.find({ status: "pending", posted: true }, function () {
            var _ref2 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee4(err, trans) {
              var user;
              return regeneratorRuntime.wrap(function _callee4$(_context4) {
                while (1) {
                  switch (_context4.prev = _context4.next) {
                    case 0:
                      return _context4.abrupt("return");

                    case 4:
                      user = null;


                      if (trans.length > 0) {
                        trans.forEach(function () {
                          var _ref3 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3(element) {
                            var bank;
                            return regeneratorRuntime.wrap(function _callee3$(_context3) {
                              while (1) {
                                switch (_context3.prev = _context3.next) {
                                  case 0:
                                    bank = null;

                                    if (!element.bank_info) {
                                      _context3.next = 5;
                                      break;
                                    }

                                    bank = element.bank_info.recipient_code;
                                    _context3.next = 9;
                                    break;

                                  case 5:
                                    _context3.next = 7;
                                    return _user2.default.findById(element.user);

                                  case 7:
                                    user = _context3.sent;

                                    bank = user.bank_info;

                                  case 9:
                                    if (bank && element.amount > 0) {
                                      _request2.default.post({
                                        url: 'https://api.paystack.co/transfer',
                                        headers: {
                                          "Authorization": "Bearer " + process.env.paystack_token
                                        },
                                        json: {
                                          source: "balance",
                                          reason: "Probot Payment",
                                          amount: element.amount,
                                          recipient: element.bank_info.recipient_code
                                        }
                                      }, function () {
                                        var _ref4 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee2(error, response, body) {
                                          var _this = this;

                                          return regeneratorRuntime.wrap(function _callee2$(_context2) {
                                            while (1) {
                                              switch (_context2.prev = _context2.next) {
                                                case 0:
                                                  if (error) {
                                                    console.log("cron err, server || network");
                                                  } else if (response.body.status) {
                                                    if (response.body.data.status) {
                                                      //good!!!!
                                                      element.status = "completed";
                                                      element.reference = response.body.data.reference;
                                                      element.transfer_code = response.body.data.transfer_code;

                                                      element.save(function () {
                                                        var _ref5 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(err) {
                                                          var noti;
                                                          return regeneratorRuntime.wrap(function _callee$(_context) {
                                                            while (1) {
                                                              switch (_context.prev = _context.next) {
                                                                case 0:
                                                                  if (!err) {
                                                                    _context.next = 3;
                                                                    break;
                                                                  }

                                                                  console.log(err);
                                                                  return _context.abrupt("return");

                                                                case 3:
                                                                  // console.log("good");
                                                                  //transfer cash notification//
                                                                  _token2.default.find({ user: element.user }, function (err, token) {
                                                                    if (err) {
                                                                      res.status(500).json({ status: false, msg: "A server error occured" });
                                                                    } else {
                                                                      if (token.length > 0) {
                                                                        token.forEach(function (element) {
                                                                          (0, _notification4.default)(element.token, "Probot Credit Alert", "Charge of \u20A6" + element.amount + " has been made to your back account.", element.device);
                                                                        });
                                                                      }
                                                                    }
                                                                  });

                                                                  noti = new _notification2.default();

                                                                  noti.user_to = element.user;
                                                                  noti.campaign_id = element.campaign_id;
                                                                  noti.type = "payment";

                                                                  noti.save();
                                                                  _context.next = 11;
                                                                  return (0, _email.sendEmail)({
                                                                    from: "noreply@probot.ng",
                                                                    to: user.username,
                                                                    subject: "Credit Alert",
                                                                    template: "credit",
                                                                    context: {
                                                                      fullname: "Adetiwa Olumide",
                                                                      cost: element.amount
                                                                    }
                                                                  });

                                                                case 11:
                                                                case "end":
                                                                  return _context.stop();
                                                              }
                                                            }
                                                          }, _callee, _this);
                                                        }));

                                                        return function (_x7) {
                                                          return _ref5.apply(this, arguments);
                                                        };
                                                      }());
                                                    }
                                                  } else {
                                                    console.log("error making payment", response.body.message);
                                                  }

                                                case 1:
                                                case "end":
                                                  return _context2.stop();
                                              }
                                            }
                                          }, _callee2, this);
                                        }));

                                        return function (_x4, _x5, _x6) {
                                          return _ref4.apply(this, arguments);
                                        };
                                      }());
                                    }

                                  case 10:
                                  case "end":
                                    return _context3.stop();
                                }
                              }
                            }, _callee3, undefined);
                          }));

                          return function (_x3) {
                            return _ref3.apply(this, arguments);
                          };
                        }());
                      }

                    case 6:
                    case "end":
                      return _context4.stop();
                  }
                }
              }, _callee4, undefined);
            }));

            return function (_x, _x2) {
              return _ref2.apply(this, arguments);
            };
          }());
          // Campaign.find({}, async (err, campaigns) => {
          //   await campaigns.forEach(async (c) => {

          //     c.assigned = false
          //     c.assigned_to = 0
          //     c.save((err) => {
          //       if (err) {
          //         console.log(err); return;
          //       }
          //       console.log("updated")
          //     });
          //   });
          // });


          // Assigns.find({}, async (err, campaigns) => {
          //   await campaigns.forEach(async (c) => {

          //     c.remove((err) => {
          //       if (err) {
          //         console.log(err); return;
          //       }
          //       console.log("updated")
          //     });
          //   });
          // });

          // Notification.find({}, async (err, campaigns) => {
          //   await campaigns.forEach(async (c) => {

          //     c.remove((err) => {
          //       if (err) {
          //         console.log(err); return;
          //       }
          //       console.log("updated")
          //     });
          //   });
          // });

          _campaign2.default.find({ assigned: false }, function () {
            var _ref6 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee10(err, campaigns) {
              var arr;
              return regeneratorRuntime.wrap(function _callee10$(_context10) {
                while (1) {
                  switch (_context10.prev = _context10.next) {
                    case 0:
                      if (!(campaigns.length == 0)) {
                        _context10.next = 2;
                        break;
                      }

                      return _context10.abrupt("return");

                    case 2:
                      // return;
                      arr = [];
                      _context10.next = 5;
                      return campaigns.forEach(function () {
                        var _ref7 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee9(c) {
                          var users, allUsers;
                          return regeneratorRuntime.wrap(function _callee9$(_context9) {
                            while (1) {
                              switch (_context9.prev = _context9.next) {
                                case 0:
                                  _context9.next = 2;
                                  return c.influencers_details.forEach(function () {
                                    var _ref8 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee5(eachInfle) {
                                      return regeneratorRuntime.wrap(function _callee5$(_context5) {
                                        while (1) {
                                          switch (_context5.prev = _context5.next) {
                                            case 0:
                                              if (arr.indexOf(eachInfle.name) == -1) {
                                                arr.push(eachInfle.name);
                                              }

                                            case 1:
                                            case "end":
                                              return _context5.stop();
                                          }
                                        }
                                      }, _callee5, undefined);
                                    }));

                                    return function (_x11) {
                                      return _ref8.apply(this, arguments);
                                    };
                                  }());

                                case 2:
                                  _context9.next = 4;
                                  return _user2.default.find({ hasSocials: { "$in": arr } }).select("_id");

                                case 4:
                                  users = _context9.sent;
                                  allUsers = [];
                                  _context9.next = 8;
                                  return users.forEach(function () {
                                    var _ref9 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee6(y) {
                                      return regeneratorRuntime.wrap(function _callee6$(_context6) {
                                        while (1) {
                                          switch (_context6.prev = _context6.next) {
                                            case 0:
                                              if (!allUsers.includes(y._id)) {
                                                allUsers.push(y._id);
                                              }

                                            case 1:
                                            case "end":
                                              return _context6.stop();
                                          }
                                        }
                                      }, _callee6, undefined);
                                    }));

                                    return function (_x12) {
                                      return _ref9.apply(this, arguments);
                                    };
                                  }());

                                case 8:
                                  if (!(allUsers.length == 0)) {
                                    _context9.next = 11;
                                    break;
                                  }

                                  _context9.next = 16;
                                  break;

                                case 11:
                                  _context9.next = 13;
                                  return allUsers.forEach(function () {
                                    var _ref10 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee8(us) {
                                      var noti;
                                      return regeneratorRuntime.wrap(function _callee8$(_context8) {
                                        while (1) {
                                          switch (_context8.prev = _context8.next) {
                                            case 0:
                                              _token2.default.find({ user: us._id }, function (err, token) {
                                                if (err) {
                                                  res.status(500).json({ status: false, msg: "A server error occured" });
                                                } else {
                                                  if (token.length > 0) {
                                                    token.forEach(function (element) {
                                                      (0, _notification4.default)(element.token, "New Campaign", "A new campaign has been assigned to you", element.device);
                                                    });
                                                  }
                                                }
                                              });

                                              noti = new _notification2.default();

                                              noti.user_to = us._id;
                                              noti.campaign_id = c._id;
                                              noti.type = "campaign";

                                              noti.save();

                                              _assigns2.default.findOne({ user: us._id, campaign_id: c._id }, function () {
                                                var _ref11 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee7(err, assign) {
                                                  var assignLength, ass;
                                                  return regeneratorRuntime.wrap(function _callee7$(_context7) {
                                                    while (1) {
                                                      switch (_context7.prev = _context7.next) {
                                                        case 0:
                                                          _context7.next = 2;
                                                          return _assigns2.default.find({ user: us._id });

                                                        case 2:
                                                          assignLength = _context7.sent;

                                                          if (!assign && assignLength.length <= 10) {
                                                            ass = new _assigns2.default();

                                                            ass.user = us._id;
                                                            ass.campaign_id = c._id;
                                                            ass.type = "campaign";

                                                            ass.save();
                                                          }

                                                        case 4:
                                                        case "end":
                                                          return _context7.stop();
                                                      }
                                                    }
                                                  }, _callee7, undefined);
                                                }));

                                                return function (_x14, _x15) {
                                                  return _ref11.apply(this, arguments);
                                                };
                                              }());

                                            case 7:
                                            case "end":
                                              return _context8.stop();
                                          }
                                        }
                                      }, _callee8, undefined);
                                    }));

                                    return function (_x13) {
                                      return _ref10.apply(this, arguments);
                                    };
                                  }());

                                case 13:

                                  c.assigned = true;
                                  c.assigned_to = allUsers.length;
                                  c.save();

                                case 16:
                                case "end":
                                  return _context9.stop();
                              }
                            }
                          }, _callee9, undefined);
                        }));

                        return function (_x10) {
                          return _ref7.apply(this, arguments);
                        };
                      }());

                    case 5:
                    case "end":
                      return _context10.stop();
                  }
                }
              }, _callee10, undefined);
            }));

            return function (_x8, _x9) {
              return _ref6.apply(this, arguments);
            };
          }()
          //   })
          // })

          // } else {
          //   console.log("no campaign")
          // }


          );

        case 2:
        case "end":
          return _context11.stop();
      }
    }
  }, _callee11, undefined);
})));

exports.default = cronJob;
//# sourceMappingURL=cron.js.map