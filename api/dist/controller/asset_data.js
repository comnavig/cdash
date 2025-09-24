"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _typeof = typeof Symbol === "function" && typeof Symbol.iterator === "symbol" ? function (obj) { return typeof obj; } : function (obj) { return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; };

var _mongoose = require("mongoose");

var _mongoose2 = _interopRequireDefault(_mongoose);

var _express = require("express");

var _asset_data = require("../model/asset_data");

var _asset_data2 = _interopRequireDefault(_asset_data);

var _assets = require("../model/assets");

var _assets2 = _interopRequireDefault(_assets);

var _organization = require("../model/organization");

var _organization2 = _interopRequireDefault(_organization);

var _log = require("../model/log");

var _log2 = _interopRequireDefault(_log);

var _auth = require("../helpers/auth");

var _formdataNode = require("formdata-node");

var _formdataNode2 = _interopRequireDefault(_formdataNode);

var _authmiddleware = require("../middleware/authmiddleware");

var _adminAuth = require("../middleware/adminAuth");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }

var mkdirp = require('async-mkdirp');
var multer = require('multer');

var multer_upload = require("../config/multer.config");

var fs = require('fs');
var path = require('path');

function isEmpty(obj) {
  for (var key in obj) {
    if (obj.hasOwnProperty(key)) return false;
  }
  return true;
}

exports.default = function (_ref) {
  var config = _ref.config,
      db = _ref.db;

  var api = (0, _express.Router)();

  api.get('/', function (req, res) {

    var count = Number(req.query.count ? req.query.count : 10);
    var skip = Number(req.query.skip ? req.query.skip : 0);

    var query = _asset_data2.default.find({}).sort('-date').limit(count).skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });
    });
  });

  api.post('/type', function (req, res) {

    var count = Number(req.query.count ? req.query.count : 10);
    var skip = Number(req.query.skip ? req.query.skip : 0);

    var query = _asset_data2.default.find({ type: req.body.type }).sort('-date').limit(count).skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });
    });
  });

  api.get('/all', _adminAuth.userAuthentication, function (req, res) {
    _asset_data2.default.find({}, function (err, assets) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: assets });
    }).sort("-date");
  });

  api.post('/count', _adminAuth.userAuthentication, function () {
    var _ref2 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(req, res) {
      var id, data;
      return regeneratorRuntime.wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              id = req.body.id ? req.body.id : "";
              _context.next = 3;
              return _asset_data2.default.find();

            case 3:
              data = _context.sent;


              if (id) {
                _asset_data2.default.find({ asset_id: id }, function (err, users) {
                  if (err) {
                    res.status(500).json({ status: false, msg: "A server error occured" });
                    return;
                  }
                  // we have deleted the user
                  res.status(200).send({ status: true, data: users.length, all_data: data.length });
                });
              } else {
                res.status(200).send({ status: true, all_data: data.length });
              }

            case 5:
            case "end":
              return _context.stop();
          }
        }
      }, _callee, undefined);
    }));

    return function (_x, _x2) {
      return _ref2.apply(this, arguments);
    };
  }());

  api.post('/count/capital', _adminAuth.userAuthentication, function () {
    var _ref3 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee4(req, res) {
      var id, total_amount_naira, total_amount_dollar, amount_dollar, amount_naira, currency, start_year, d, end_year, start_real_year, end_real_year, data;
      return regeneratorRuntime.wrap(function _callee4$(_context4) {
        while (1) {
          switch (_context4.prev = _context4.next) {
            case 0:
              id = req.body.id ? req.body.id : "";
              total_amount_naira = 0;
              total_amount_dollar = 0;
              amount_dollar = 0;
              amount_naira = 0;
              currency = req.body.currency ? req.body.currency : "naira";
              start_year = req.body.start_year ? req.body.start_year : "1970";
              d = new Date();
              end_year = req.body.end_year ? new Date(new Date(req.body.end_year).getFullYear(), 11, 31) : new Date(new Date().getFullYear(), 11, 31);
              end_year = end_year.setHours(23, 59, 59, 999);
              start_real_year = new Date(start_year);
              end_real_year = new Date(end_year);
              _context4.next = 14;
              return _asset_data2.default.find({
                date: {
                  $gte: start_real_year,
                  $lte: end_real_year
                }
              }, function () {
                var _ref4 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee2(err, data) {
                  return regeneratorRuntime.wrap(function _callee2$(_context2) {
                    while (1) {
                      switch (_context2.prev = _context2.next) {
                        case 0:
                          if (!err) {
                            _context2.next = 3;
                            break;
                          }

                          res.status(500).json({ status: false, msg: "A server error occured" });
                          return _context2.abrupt("return");

                        case 3:
                          _context2.next = 5;
                          return data.forEach(function (element, i) {
                            if (_typeof(element.cost) == "object") {
                              total_amount_naira += Number(element.cost.naira);
                              total_amount_dollar += Number(element.cost.dollar);
                            } else {
                              total_amount_naira += 0;
                              total_amount_dollar += 0;
                            }
                          });

                        case 5:
                        case "end":
                          return _context2.stop();
                      }
                    }
                  }, _callee2, undefined);
                }));

                return function (_x5, _x6) {
                  return _ref4.apply(this, arguments);
                };
              }());

            case 14:
              data = _context4.sent;


              if (id) {
                _asset_data2.default.find({
                  asset_id: id, date: {
                    $gte: start_real_year,
                    $lte: end_real_year
                  }
                }, function () {
                  var _ref5 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3(err, users) {
                    return regeneratorRuntime.wrap(function _callee3$(_context3) {
                      while (1) {
                        switch (_context3.prev = _context3.next) {
                          case 0:
                            if (!err) {
                              _context3.next = 3;
                              break;
                            }

                            res.status(500).json({ status: false, msg: "A server error occured" });
                            return _context3.abrupt("return");

                          case 3:
                            _context3.next = 5;
                            return users.forEach(function (element, i) {
                              if (_typeof(element.cost) == "object") {
                                amount_naira += Number(element.cost.naira);
                                amount_dollar += Number(element.cost.dollar);
                              } else {
                                amount_naira = 0;
                                amount_dollar = 0;
                              }
                            });

                          case 5:
                            res.status(200).send({ status: true, amount_naira: amount_naira, amount_dollar: amount_dollar, total_amount_naira: total_amount_naira, total_amount_dollar: total_amount_dollar });

                          case 6:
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
              } else {
                res.status(200).send({ status: true, total_amount_dollar: total_amount_dollar, total_amount_naira: total_amount_naira });
              }

            case 16:
            case "end":
              return _context4.stop();
          }
        }
      }, _callee4, undefined);
    }));

    return function (_x3, _x4) {
      return _ref3.apply(this, arguments);
    };
  }());

  api.post('/count/recurring', _adminAuth.userAuthentication, function () {
    var _ref6 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee7(req, res) {
      var id, total_amount_naira, total_amount_dollar, amount_dollar, amount_naira, d, year, data;
      return regeneratorRuntime.wrap(function _callee7$(_context7) {
        while (1) {
          switch (_context7.prev = _context7.next) {
            case 0:
              id = req.body.id ? req.body.id : "";
              total_amount_naira = 0;
              total_amount_dollar = 0;
              amount_dollar = 0;
              amount_naira = 0;
              d = new Date();
              year = req.body.year ? req.body.year : null;
              _context7.next = 9;
              return _asset_data2.default.find({}, function () {
                var _ref7 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee5(err, data) {
                  return regeneratorRuntime.wrap(function _callee5$(_context5) {
                    while (1) {
                      switch (_context5.prev = _context5.next) {
                        case 0:
                          if (!err) {
                            _context5.next = 3;
                            break;
                          }

                          res.status(500).json({ status: false, msg: "A server error occured" });
                          return _context5.abrupt("return");

                        case 3:
                          _context5.next = 5;
                          return data.forEach(function (element, i) {
                            if (!year) {
                              if (_typeof(element.gross) == "object") {
                                total_amount_naira += Number(element.gross.naira);
                                total_amount_dollar += Number(element.gross.dollar);
                              } else {
                                total_amount_naira += 0;
                                total_amount_dollar += 0;
                              }
                            } else {
                              element.recurrent_year.reduce(function (acc, val) {
                                if (val.year == year && !isNaN(val.amount)) {

                                  total_amount_naira += Number(val.amount.naira);
                                  total_amount_dollar += Number(val.amount.dollar);
                                }
                              }, 0);
                            }
                          });

                        case 5:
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

            case 9:
              data = _context7.sent;

              if (id) {
                _asset_data2.default.find({ asset_id: id }, function () {
                  var _ref8 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee6(err, users) {
                    return regeneratorRuntime.wrap(function _callee6$(_context6) {
                      while (1) {
                        switch (_context6.prev = _context6.next) {
                          case 0:
                            if (!err) {
                              _context6.next = 3;
                              break;
                            }

                            res.status(500).json({ status: false, msg: "A server error occured" });
                            return _context6.abrupt("return");

                          case 3:
                            _context6.next = 5;
                            return users.forEach(function (element, i) {
                              if (!year) {

                                if (_typeof(element.gross) == "object") {
                                  amount_naira += Number(element.gross.naira);
                                  amount_dollar += Number(element.gross.dollar);
                                } else {
                                  amount_naira += 0;
                                  amount_dollar += 0;
                                }

                                // element.recurrent_year.reduce(function(acc, val) { 
                                //   if (!isNaN(val.amount)) {
                                //     amount += Number(val.amount)
                                //   }
                                // }, 0)
                              } else {
                                element.recurrent_year.reduce(function (acc, val) {
                                  if (val.year == year && !isNaN(val.amount)) {
                                    amount_naira += Number(val.amount.naira);
                                    amount_dollar += Number(val.amount.dollar);
                                  }
                                }, 0);
                              }
                            });

                          case 5:
                            res.status(200).send({ status: true, amount_naira: amount_naira, amount_dollar: amount_dollar, total_amount_naira: total_amount_naira, total_amount_dollar: total_amount_dollar });

                          case 6:
                          case "end":
                            return _context6.stop();
                        }
                      }
                    }, _callee6, undefined);
                  }));

                  return function (_x13, _x14) {
                    return _ref8.apply(this, arguments);
                  };
                }());
              } else {
                res.status(200).send({ status: true, total_amount_dollar: total_amount_dollar, total_amount_naira: total_amount_naira });
              }

            case 11:
            case "end":
              return _context7.stop();
          }
        }
      }, _callee7, undefined);
    }));

    return function (_x9, _x10) {
      return _ref6.apply(this, arguments);
    };
  }());

  api.post('/count/turnover', _adminAuth.userAuthentication, function () {
    var _ref9 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee8(req, res) {
      var id, total_amount, amount, d, year, current_year, turnovers, expenses, ratio, asset, org, curr, i, obj, obj2, rat, com;
      return regeneratorRuntime.wrap(function _callee8$(_context8) {
        while (1) {
          switch (_context8.prev = _context8.next) {
            case 0:
              id = req.body.id;
              total_amount = 0;
              amount = 0;
              d = new Date();
              year = req.body.year ? req.body.year : null;
              d = new Date();
              current_year = new Date().getFullYear();
              turnovers = [];
              expenses = [];
              ratio = [];
              asset = [];
              _context8.next = 13;
              return _organization2.default.findOne();

            case 13:
              org = _context8.sent;
              curr = org.currency;

              if (!curr) {
                curr = "naira";
              }

              if (!id) {
                _context8.next = 22;
                break;
              }

              _context8.next = 19;
              return _asset_data2.default.find({ asset_id: id });

            case 19:
              asset = _context8.sent;
              _context8.next = 25;
              break;

            case 22:
              _context8.next = 24;
              return _asset_data2.default.find();

            case 24:
              asset = _context8.sent;

            case 25:
              if (!(asset.length < 1)) {
                _context8.next = 28;
                break;
              }

              res.status(404).send({ status: false, msg: "Asset data not found" });
              return _context8.abrupt("return");

            case 28:
              i = current_year;

            case 29:
              if (!(i > current_year - 10)) {
                _context8.next = 40;
                break;
              }

              obj = {};
              obj2 = {};

              if (org.turnOvers.length < 1) {
                obj['year'] = i;
                obj['amount'] = 0;
                obj['currency'] = null;
              }

              if (asset < 1) {
                obj2['year'] = i;
                obj2['amount'] = 0;
                obj2['currency'] = curr;
              }

              org.turnOvers.reduce(function (acc, val) {
                if (val.year == i) {
                  obj['year'] = i;
                  obj['amount'] = val.turnover;
                  obj['currency'] = curr;

                  turnovers.push(obj);
                }
              }, 0);

              _context8.next = 37;
              return asset.forEach(function (element, index) {

                element.recurrent_year.reduce(function (acc, val, c) {
                  obj2 = {};
                  if (val.year == i) {
                    if (_typeof(val.amount) == "object") {
                      var indexFor = expenses.findIndex(function (el) {
                        return el.year == val.year;
                      });
                      if (indexFor == -1) {
                        obj2["year"] = i;
                        if (curr == "naira") {
                          obj2["amount"] = val.amount.naira;
                        } else {
                          obj2["amount"] = val.amount.dollar;
                        }
                        obj2['currency'] = curr;
                      } else {
                        if (curr == 'naira') {
                          if (expenses[indexFor].amount) {
                            expenses[indexFor].amount += val.amount.naira;
                          } else {
                            expenses[indexFor].amount = val.amount.naira;
                          }
                        } else {
                          if (expenses[indexFor].amount) {
                            expenses[indexFor].amount += val.amount.dollar;
                          } else {
                            expenses[indexFor].amount = val.amount.dollar;
                          }
                        }
                      }
                    }

                    if (!isEmpty(obj2)) {
                      expenses.push(obj2);
                    }
                  }
                }, 0);
              });

            case 37:
              i--;
              _context8.next = 29;
              break;

            case 40:

              for (i = 0; i < turnovers.length; i++) {
                rat = {};

                if (expenses.length > 0) {
                  if (turnovers[i].amount && expenses[i].amount) {
                    com = Math.round(expenses[i].amount / turnovers[i].amount);

                    rat['ratio'] = 1 + " : " + com;
                    rat['year'] = turnovers[i].year;
                  } else {
                    rat['ratio'] = null;
                    rat['year'] = turnovers[i].year;
                  }
                } else {
                  rat['ratio'] = null;
                  rat['year'] = turnovers[i].year;
                }

                ratio.push(rat);
              }

              res.send({ status: true, turnovers: turnovers, expenses: expenses, ratio: ratio });

            case 42:
            case "end":
              return _context8.stop();
          }
        }
      }, _callee8, undefined);
    }));

    return function (_x15, _x16) {
      return _ref9.apply(this, arguments);
    };
  }());

  api.post('/', _adminAuth.adminAuthorization, function () {
    var _ref10 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee9(req, res) {
      var icon_image, icon_link, icon_rand_name, icon_links, full_icon_link, iconExists, dia_image, dia_link, dia_rand_name, dia_links, full_dia_link, diaExists, ind_image, ind_link, ind_rand_name, ind_links, full_ind_link, indExists, newAssets;
      return regeneratorRuntime.wrap(function _callee9$(_context9) {
        while (1) {
          switch (_context9.prev = _context9.next) {
            case 0:
              icon_image = "";
              icon_link = 'uploads/icon';
              icon_rand_name = (0, _auth.makeid)() + '.png';
              icon_links = icon_link + '/' + icon_rand_name;
              full_icon_link = process.env.URL + icon_links;
              iconExists = false;
              dia_image = "";
              dia_link = 'uploads/dia';
              dia_rand_name = (0, _auth.makeid)() + '.png';
              dia_links = dia_link + '/' + dia_rand_name;
              full_dia_link = process.env.URL + dia_links;
              diaExists = false;

              if (!req.files) {
                _context9.next = 38;
                break;
              }

              ind_image = "";
              ind_link = 'uploads/ind';
              ind_rand_name = (0, _auth.makeid)();

              if (req.files.industrial_link) {
                ind_rand_name += req.files.industrial_link.name;
                // console.log("hahaha", ind_rand_name)
              } else {
                  // console.log("hahaha", ind_rand_name)
                }
              ind_links = ind_link + '/' + ind_rand_name;
              full_ind_link = process.env.URL + ind_links;
              indExists = false;

              if (!req.files.icon) {
                _context9.next = 26;
                break;
              }

              iconExists = true;
              _context9.next = 24;
              return mkdirp('./' + icon_link);

            case 24:
              _context9.next = 26;
              return req.files.icon.mv('./' + icon_link + '/' + icon_rand_name, function (err) {
                if (err) {
                  full_icon_link = "";
                }
              });

            case 26:
              if (!req.files.industrial_link) {
                _context9.next = 32;
                break;
              }

              indExists = true;
              _context9.next = 30;
              return mkdirp('./' + ind_link);

            case 30:
              _context9.next = 32;
              return req.files.industrial_link.mv('./' + ind_link + '/' + ind_rand_name, function (err) {
                if (err) {
                  full_ind_link = "";
                }
              });

            case 32:
              if (!req.files.diagram) {
                _context9.next = 38;
                break;
              }

              diaExists = true;
              _context9.next = 36;
              return mkdirp('./' + dia_link);

            case 36:
              _context9.next = 38;
              return req.files.diagram.mv('./' + dia_link + '/' + dia_rand_name, function (err) {
                if (err) {
                  full_dia_link = "";
                }
              });

            case 38:
              newAssets = new _asset_data2.default();

              newAssets.asset_id = req.body.asset_id;
              newAssets.custom_data = req.body.custom_data;
              newAssets.name = req.body.name;
              newAssets.icon = iconExists ? full_icon_link : null;
              newAssets.summary = req.body.summary;
              newAssets.date_acquired = req.body.date_acquired;
              newAssets.cost = req.body.cost ? JSON.parse(req.body.cost) : null;
              newAssets.depreciation = req.body.depreciation ? Number(req.body.depreciation) : 0;
              newAssets.business_purpose = req.body.business_purpose;
              newAssets.business_owners = req.body.business_owners;
              newAssets.type = req.body.type;
              newAssets.currency = req.body.currency ? req.body.currency : 'naira';
              newAssets.technical_details = req.body.technical_details;
              newAssets.projected_cost = req.body.projected_cost ? JSON.parse(req.body.projected_cost) : 0;
              newAssets.industrial_link = indExists ? full_ind_link : null;
              newAssets.diagram = diaExists ? full_dia_link : null;
              newAssets.location_of_deployment = req.body.location_of_deployment;

              //icon, name, summary, date_acquired, cost, depreciation, business_purpose,
              //business_owners, type, technical_details, projected_cost, industrial_link, diagram, location_of_deployment, custom_data
              newAssets.save(function (err, s) {
                if (err) {
                  console.log(err);
                  res.status(500).json({ status: false, msg: "A server error occured" });
                  return;
                }

                var log = new _log2.default();
                log.name = req.user_info.name;
                log.user = req.user_info._id;
                log.module = "asset";
                log.action = "add";

                log.save(function (err, data) {
                  if (err) {
                    res.status(500).json({ status: false, msg: "A server error occured" });
                    return;
                  }

                  res.status(200).send({ status: true, msg: "Asset data has successfully been added", data: s });
                });
              });

            case 57:
            case "end":
              return _context9.stop();
          }
        }
      }, _callee9, undefined);
    }));

    return function (_x17, _x18) {
      return _ref10.apply(this, arguments);
    };
  }());

  api.put('/finance', _adminAuth.userAuthentication, function (req, res) {
    _asset_data2.default.findOne({ _id: req.body.asset_data_id }, function (err, f) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }

      if (!f) {
        res.json({ status: false, msg: "Error, data not found" });
        return;
      }
      var type = req.body.type;
      var gross = req.body.gross;

      // f.currency = req.body.currency; 
      if (type == "recurrent_expenditure_month") {
        f.recurrent_month = req.body.data;
      } else if (type == "recurrent_expenditure_year") {
        f.recurrent_year = req.body.data;
      } else if (type == "historical_cost") {
        f.historical_data = req.body.data;
      }
      if (gross) {
        f.gross = gross;
      }

      f.save(function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset [Finance]";
        log.action = "edit";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });

        res.status(200).send({ status: true, msg: "Asset data has successfully been added" });
      });
    });
  });

  api.put('/:id', _adminAuth.userAuthentication, function (req, res) {
    _asset_data2.default.findById(req.params.id, function (err, newAssets) {
      if (err) {
        console.log(err);
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }

      if (!newAssets) {
        res.status(404).json({ status: false, msg: 'Asset not found!' });
      }

      if (req.body.custom_data) {
        newAssets.custom_data = req.body.custom_data;
      }

      newAssets.name = req.body.name;
      newAssets.summary = req.body.summary;
      newAssets.date_acquired = req.body.date_acquired;
      newAssets.cost = JSON.parse(req.body.cost);
      newAssets.depreciation = req.body.depreciation;
      newAssets.business_purpose = req.body.business_purpose;
      newAssets.type = req.body.type;

      if (req.body.business_owners) {
        newAssets.business_owners = req.body.business_owners;
      }

      if (req.body.technical_details) {
        newAssets.technical_details = req.body.technical_details;
      }

      if (req.body.projected_cost) {
        newAssets.projected_cost = JSON.parse(req.body.projected_cost);
      }

      if (req.body.location_of_deployment) {
        newAssets.location_of_deployment = req.body.location_of_deployment;
      }

      newAssets.currency = req.body.currency ? req.body.currency : 'naira';

      newAssets.save(function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset";
        log.action = "edit";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });
        res.status(200).send({ status: true, msg: "Asset successfully edited" });
      });
    });
  });

  api.get('/:id', _adminAuth.userAuthentication, function (req, res) {
    _asset_data2.default.findById(req.params.id, function (err, org) {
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

  api.delete('/:id', _adminAuth.adminAuthorization, function (req, res) {
    _asset_data2.default.findById(req.params.id, function (err, f) {
      if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({ status: false, msg: "Asset data not found" });
        return;
      }

      if (f.icon) {
        var existing_logo = f.icon;
        existing_logo = existing_logo.replace(process.env.URL, '');
        try {
          if (fs.existsSync(existing_logo)) {
            fs.unlinkSync(existing_logo);
          }
        } catch (err) {
          console.log(err);
        }
      }

      if (f.industrial_link) {
        var existing_logo = f.industrial_link;
        existing_logo = existing_logo.replace(process.env.URL, '');
        try {
          if (fs.existsSync(existing_logo)) {
            fs.unlinkSync(existing_logo);
          }
        } catch (err) {
          console.log(err);
        }
      }

      if (f.diagram) {
        var existing_logo = f.diagram;
        existing_logo = existing_logo.replace(process.env.URL, '');
        try {
          if (fs.existsSync(existing_logo)) {
            fs.unlinkSync(existing_logo);
          }
        } catch (err) {
          console.log(err);
        }
      }

      _asset_data2.default.remove({
        "_id": f.id
      }, function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: err });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset";
        log.action = "delete";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });

        res.json({ status: true, message: "Asset data successfully deleted" });
      });
    });
  });

  return api;
};
//# sourceMappingURL=asset_data.js.map