"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _mongoose = require("mongoose");

var _mongoose2 = _interopRequireDefault(_mongoose);

var _express = require("express");

var _assets = require("../model/assets");

var _assets2 = _interopRequireDefault(_assets);

var _asset_data = require("../model/asset_data");

var _asset_data2 = _interopRequireDefault(_asset_data);

var _log = require("../model/log");

var _log2 = _interopRequireDefault(_log);

var _auth = require("../helpers/auth");

var _authmiddleware = require("../middleware/authmiddleware");

var _adminAuth = require("../middleware/adminAuth");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }

var mkdirp = require('async-mkdirp');
// import notification from "../services/notification";

exports.default = function (_ref) {
  var config = _ref.config,
      db = _ref.db;

  var api = (0, _express.Router)();

  api.get('/', _adminAuth.userAuthentication, function (req, res) {

    var count = Number(req.query.count ? req.query.count : 10);
    var skip = Number(req.query.skip ? req.query.skip : 0);

    var query = _assets2.default.find({}).sort('-date').limit(count).skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });
    });
  });

  api.get('/all', _adminAuth.userAuthentication, function (req, res) {
    _assets2.default.find({}, function (err, assets) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: assets });
    }).sort("-date");
  });

  api.post('/', _adminAuth.adminAuthorization, function () {
    var _ref2 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee2(req, res) {
      var icon_image, icon_link, icon_rand_name, icon_links, full_icon_link, iconExists;
      return regeneratorRuntime.wrap(function _callee2$(_context2) {
        while (1) {
          switch (_context2.prev = _context2.next) {
            case 0:
              // console.log(req.body);

              icon_image = "";
              icon_link = 'uploads/icon';
              icon_rand_name = (0, _auth.makeid)() + '.png';
              icon_links = icon_link + '/' + icon_rand_name;
              full_icon_link = process.env.URL + icon_links;
              iconExists = false;

              // if (!req.files && !req.body.icon_name) {
              //   res.json({status: false, msg: "Please select an icon for this asset"});
              //   return;
              // }

              if (!req.files) {
                _context2.next = 13;
                break;
              }

              if (!req.files.icon) {
                _context2.next = 13;
                break;
              }

              iconExists = true;
              _context2.next = 11;
              return mkdirp('./' + icon_link);

            case 11:
              _context2.next = 13;
              return req.files.icon.mv('./' + icon_link + '/' + icon_rand_name, function (err) {
                if (err) {
                  full_icon_link = "";
                }
              });

            case 13:

              _assets2.default.findOne({ name: req.body.name }, function () {
                var _ref3 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(err, asset) {
                  var newAssets;
                  return regeneratorRuntime.wrap(function _callee$(_context) {
                    while (1) {
                      switch (_context.prev = _context.next) {
                        case 0:
                          if (!err) {
                            _context.next = 3;
                            break;
                          }

                          res.status(500).json({ status: false, msg: "A server error occured" });
                          return _context.abrupt("return");

                        case 3:
                          if (!asset) {
                            _context.next = 6;
                            break;
                          }

                          res.json({ status: false, msg: "An asset with this name has already been added" });
                          return _context.abrupt("return");

                        case 6:
                          newAssets = new _assets2.default();

                          newAssets.name = req.body.name;
                          newAssets.icon = iconExists ? full_icon_link : req.body.icon_name;
                          newAssets.form = req.body.forms;
                          newAssets.currency = req.body.currency;

                          newAssets.save(function (err, s) {
                            if (err) {
                              res.status(500).json({ status: false, msg: "A server error occured" });
                              return;
                            }
                            var log = new _log2.default();
                            log.name = req.user_info.name;
                            log.user = req.user_info._id;
                            log.module = "asset container";
                            log.action = "add";

                            log.save(function (err) {
                              if (err) {
                                res.status(500).json({ status: false, msg: "A server error occured" });
                                return;
                              }
                            });

                            res.status(200).send({ status: true, msg: "Asset has been added" });
                          });

                        case 12:
                        case "end":
                          return _context.stop();
                      }
                    }
                  }, _callee, undefined);
                }));

                return function (_x3, _x4) {
                  return _ref3.apply(this, arguments);
                };
              }());

            case 14:
            case "end":
              return _context2.stop();
          }
        }
      }, _callee2, undefined);
    }));

    return function (_x, _x2) {
      return _ref2.apply(this, arguments);
    };
  }());

  api.get('/count', _adminAuth.userAuthentication, function (req, res) {
    _assets2.default.find({}, function (err, users) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      // we have deleted the user
      res.status(200).send({ status: true, data: users.length });
    });
  });

  api.put('/:id', _adminAuth.userAuthentication, function () {
    var _ref4 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee4(req, res) {
      var icon_image, icon_link, icon_rand_name, icon_links, full_icon_link, iconExists, icon_name;
      return regeneratorRuntime.wrap(function _callee4$(_context4) {
        while (1) {
          switch (_context4.prev = _context4.next) {
            case 0:
              icon_image = "";
              icon_link = 'uploads/icon';
              icon_rand_name = (0, _auth.makeid)() + '.png';
              icon_links = icon_link + '/' + icon_rand_name;
              full_icon_link = process.env.URL + icon_links;
              iconExists = false;
              icon_name = req.body.icon_name ? req.body.icon_name : "";


              _assets2.default.findById(req.params.id, function () {
                var _ref5 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3(err, form) {
                  var existing_logo;
                  return regeneratorRuntime.wrap(function _callee3$(_context3) {
                    while (1) {
                      switch (_context3.prev = _context3.next) {
                        case 0:
                          if (!err) {
                            _context3.next = 3;
                            break;
                          }

                          if (err.name == "CastError") {
                            res.status(403).json({ status: false, msg: 'Invalid data!' });
                          } else {
                            res.status(403).json({ status: false, msg: err });
                          }
                          return _context3.abrupt("return");

                        case 3:
                          if (!req.files) {
                            _context3.next = 13;
                            break;
                          }

                          if (!req.files.icon) {
                            _context3.next = 13;
                            break;
                          }

                          iconExists = true;
                          existing_logo = form.icon;

                          existing_logo = existing_logo.replace(process.env.URL, '');
                          try {
                            if (fs.existsSync(existing_logo)) {
                              fs.unlinkSync(existing_logo);
                            }
                          } catch (err) {
                            console.log(err);
                          }

                          _context3.next = 11;
                          return mkdirp('./' + icon_link);

                        case 11:
                          _context3.next = 13;
                          return req.files.icon.mv('./' + icon_link + '/' + icon_rand_name, function (err) {
                            if (err) {
                              full_icon_link = "";
                            }
                          });

                        case 13:

                          form.name = req.body.name;
                          form.form = req.body.forms;
                          form.currency = req.body.currency;
                          form.icon = iconExists ? full_icon_link : icon_name;

                          form.save(function (err, s) {
                            if (err) {
                              res.status(500).json({ status: false, msg: "A server error occured" });
                              return;
                            }

                            var log = new _log2.default();
                            log.name = req.user_info.name;
                            log.user = req.user_info._id;
                            log.module = "asset container";
                            log.action = "edit";

                            log.save(function (err) {
                              if (err) {
                                res.status(500).json({ status: false, msg: "A server error occured" });
                                return;
                              }
                            });

                            res.status(200).send({ status: true, msg: "Asset successfully edited" });
                          });

                        case 18:
                        case "end":
                          return _context3.stop();
                      }
                    }
                  }, _callee3, undefined);
                }));

                return function (_x7, _x8) {
                  return _ref5.apply(this, arguments);
                };
              }());

            case 8:
            case "end":
              return _context4.stop();
          }
        }
      }, _callee4, undefined);
    }));

    return function (_x5, _x6) {
      return _ref4.apply(this, arguments);
    };
  }());

  api.get('/:id', _adminAuth.userAuthentication, function (req, res) {
    _assets2.default.findById(req.params.id, function (err, org) {
      if (err) {
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }
      res.json({ status: true, data: org });
    });
  });

  api.get('/asset_data/:id', _adminAuth.userAuthentication, function (req, res) {

    var count = Number(req.query.count ? req.query.count : 10);
    var skip = Number(req.query.skip ? req.query.skip : 0);

    var query = _asset_data2.default.find({ asset_id: req.params.id }).sort('-date').limit(count).skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });
    });
  });

  api.delete('/:id', _adminAuth.adminAuthorization, function () {
    var _ref6 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee6(req, res) {
      return regeneratorRuntime.wrap(function _callee6$(_context6) {
        while (1) {
          switch (_context6.prev = _context6.next) {
            case 0:
              _assets2.default.findById(req.params.id, function (err, f) {
                if (err) {
                  res.status(500).send(err);
                  return;
                }
                if (f === null) {
                  res.status(404).json({ status: false, msg: "Asset not found" });
                  return;
                }
                _assets2.default.remove({
                  "_id": f.id
                }, function () {
                  var _ref7 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee5(err, s) {
                    var isDelete, log;
                    return regeneratorRuntime.wrap(function _callee5$(_context5) {
                      while (1) {
                        switch (_context5.prev = _context5.next) {
                          case 0:
                            if (!err) {
                              _context5.next = 3;
                              break;
                            }

                            res.status(500).json({ status: false, msg: err });
                            return _context5.abrupt("return");

                          case 3:
                            _context5.next = 5;
                            return _asset_data2.default.deleteMany({ asset_id: req.params.id });

                          case 5:
                            isDelete = _context5.sent;
                            log = new _log2.default();

                            log.name = req.user_info.name;
                            log.user = req.user_info._id;
                            log.module = "asset container";
                            log.action = "delete";

                            log.save(function (err) {
                              if (err) {
                                res.status(500).json({ status: false, msg: "A server error occured" });
                                return;
                              }
                            });

                            res.json({ status: true, message: "Asset successfully deleted" });

                          case 13:
                          case "end":
                            return _context5.stop();
                        }
                      }
                    }, _callee5, undefined);
                  }));

                  return function (_x11, _x12) {
                    return _ref7.apply(this, arguments);
                  };
                }());
              });

            case 1:
            case "end":
              return _context6.stop();
          }
        }
      }, _callee6, undefined);
    }));

    return function (_x9, _x10) {
      return _ref6.apply(this, arguments);
    };
  }());

  return api;
};
//# sourceMappingURL=assets.js.map