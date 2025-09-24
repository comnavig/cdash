'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

var _model = require('./../../model');

var _model2 = _interopRequireDefault(_model);

var _request = require('request');

var _request2 = _interopRequireDefault(_request);

var _notification = require('./../notification');

var _notification2 = _interopRequireDefault(_notification);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

var Trip = function () {
    function Trip() {
        _classCallCheck(this, Trip);

        this.tripMinute = 0;
        this.trip = null;
        this.createdTime = null;
        this.cost = 0;
        this.historyId = null;
    }

    _createClass(Trip, [{
        key: 'sameDay',
        value: function sameDay(d1, d2) {
            return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
        }

        /**
         * 
         */

    }, {
        key: 'getFareCost',
        value: function () {
            var _ref = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(history) {
                var date_now, n, night, hours, minutes, one_way, overnight, cost;
                return regeneratorRuntime.wrap(function _callee$(_context) {
                    while (1) {
                        switch (_context.prev = _context.next) {
                            case 0:
                                this.historyId = history._id;
                                date_now = new Date();
                                n = new Date().getHours();
                                night = 0;
                                hours = 0;
                                minutes = this.getMinute(history.date);
                                one_way = 0;
                                overnight = 0;


                                if (n > 18 || n < 6) {
                                    night = 1;
                                }
                                if (!this.sameDay(history.date, date_now)) {
                                    overnight = 1;
                                }

                                if (minutes >= 180) {
                                    hours = 1;
                                }

                                if (history.type == 'one_way') {
                                    one_way = 1;
                                } else {
                                    one_way = 0;
                                }
                                _context.next = 14;
                                return this.processCost(one_way, night, hours, minutes, overnight);

                            case 14:
                                cost = _context.sent;

                                if (history.voucher) {
                                    cost = cost - history.voucher;
                                    if (cost < 0) {
                                        cost = 0;
                                    }
                                }
                                return _context.abrupt('return', cost);

                            case 17:
                            case 'end':
                                return _context.stop();
                        }
                    }
                }, _callee, this);
            }));

            function getFareCost(_x) {
                return _ref.apply(this, arguments);
            }

            return getFareCost;
        }()
    }, {
        key: 'processCost',
        value: function () {
            var _ref2 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee2(one_way, night, hours, minutes, overnight) {
                var history, fare, cost;
                return regeneratorRuntime.wrap(function _callee2$(_context2) {
                    while (1) {
                        switch (_context2.prev = _context2.next) {
                            case 0:
                                history = this.trip;
                                _context2.prev = 1;
                                _context2.next = 4;
                                return _model2.default.fare.findOne({ type: history.type });

                            case 4:
                                fare = _context2.sent;
                                cost = 0;

                                if (!(fare != null)) {
                                    _context2.next = 10;
                                    break;
                                }

                                if (hours != 1) {
                                    cost = Math.ceil(parseFloat(hours * fare.first_3_hours));
                                } else {
                                    cost = Math.ceil(parseFloat(hours * fare.first_3_hours) + parseFloat(fare.per_min * (minutes - 180)) + parseFloat(one_way * fare.one_way_charge) + parseFloat(night * fare.night_charge) + parseFloat(overnight * fare.over_night_charge));
                                }
                                this.cost = cost;
                                return _context2.abrupt('return', cost);

                            case 10:
                                return _context2.abrupt('return', cost);

                            case 13:
                                _context2.prev = 13;
                                _context2.t0 = _context2['catch'](1);

                                if (!_context2.t0) {
                                    _context2.next = 17;
                                    break;
                                }

                                throw _context2.t0;

                            case 17:
                            case 'end':
                                return _context2.stop();
                        }
                    }
                }, _callee2, this, [[1, 13]]);
            }));

            function processCost(_x2, _x3, _x4, _x5, _x6) {
                return _ref2.apply(this, arguments);
            }

            return processCost;
        }()

        /**
         * get the history minute
         * @param {*} createdTime 
         */

    }, {
        key: 'getMinute',
        value: function getMinute(createdTime) {
            var currentTime = new Date();
            var newdate = new Date(createdTime);
            var minutes = (currentTime - newdate) / 60000;

            this.minutes = minutes;

            return minutes;
        }
    }, {
        key: 'getDriverHistories',
        value: function () {
            var _ref3 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3(driverId) {
                var driverHistries;
                return regeneratorRuntime.wrap(function _callee3$(_context3) {
                    while (1) {
                        switch (_context3.prev = _context3.next) {
                            case 0:
                                _context3.next = 2;
                                return _model2.default.history.find({ driver: driverId });

                            case 2:
                                driverHistries = _context3.sent;
                                return _context3.abrupt('return', driverHistries);

                            case 4:
                            case 'end':
                                return _context3.stop();
                        }
                    }
                }, _callee3, this);
            }));

            function getDriverHistories(_x7) {
                return _ref3.apply(this, arguments);
            }

            return getDriverHistories;
        }()
    }, {
        key: 'processFareRequest',
        value: function () {
            var _ref4 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee4(id, status, driver_status, token) {
                var _this = this;

                var history, cost, shares;
                return regeneratorRuntime.wrap(function _callee4$(_context4) {
                    while (1) {
                        switch (_context4.prev = _context4.next) {
                            case 0:
                                _context4.next = 2;
                                return this.getTripById(id);

                            case 2:
                                history = _context4.sent;
                                _context4.next = 5;
                                return this.getFareCost(history);

                            case 5:
                                cost = _context4.sent;
                                _context4.next = 8;
                                return _model2.default.shares.findOne({});

                            case 8:
                                shares = _context4.sent;

                                if (!(driver_status == 'completed' && history.payment_method == 'CARD')) {
                                    _context4.next = 13;
                                    break;
                                }

                                return _context4.abrupt('return', new Promise(function (resolve, reject) {
                                    _request2.default.post({
                                        url: 'https://api.paystack.co/transaction/charge_authorization',
                                        headers: {
                                            "Authorization": "Bearer " + token
                                        },
                                        json: {
                                            authorization_code: history.card,
                                            email: history.email,
                                            amount: _this.cost * 100

                                        }
                                    }, function (error, response, body) {
                                        console.log('Stage 1 {body.status}');

                                        if (body.status) {
                                            if (response.body.data.status === "success") {
                                                history.payment_status = "completed";
                                                history.driver_status = "completed";
                                                history.status = "completed";
                                                history.driverCost = Math.round(cost * (shares.driver_percent / 100)), history.adminCost = Math.round(cost * (shares.admin_percent / 100)), history.cost = cost;
                                                history.date_finished = Date.now();
                                            } else {
                                                history.payment_status = null;
                                                history.driver_status = "completed";
                                                history.cost = cost;
                                            }
                                        } else {
                                            // return body.message
                                            history.payment_status = null;
                                            history.driver_status = "completed";
                                            history.status = "completed";
                                            history.driverCost = Math.round(cost * (shares.driver_percent / 100)), history.adminCost = Math.round(cost * (shares.admin_percent / 100)), history.cost = cost;
                                        }
                                        resolve(history);
                                    });
                                }));

                            case 13:
                                if (driver_status == 'completed' && history.payment_method == 'CASH') {
                                    history.payment_status = 'completed';
                                    history.driver_status = 'completed';
                                    history.status = 'completed';
                                    history.driverCost = Math.round(cost * (shares.driver_percent / 100)), history.adminCost = Math.round(cost * (shares.admin_percent / 100)), history.date_finished = Date.now();
                                    history.cost = cost;
                                } else {
                                    history.driver_status = driver_status;
                                    history.status = status;
                                }

                            case 14:
                                _model2.default.token.find({ $or: [{ user: history.user }, { driver: history.driver }] }, function (err, token) {
                                    if (err) {
                                        console.log(err);
                                    } else {
                                        // console.log(token.length);
                                        if (token.length > 0) {
                                            token.forEach(function (element) {
                                                (0, _notification2.default)(element.token, 'Trip ' + driver_status, 'Driver has ' + driver_status + ' trip ' + (driver_status == 'completed' ? '- ₦' + cost : ''), element.device);
                                            });
                                        } else {}
                                    }
                                });

                                return _context4.abrupt('return', history);

                            case 16:
                            case 'end':
                                return _context4.stop();
                        }
                    }
                }, _callee4, this);
            }));

            function processFareRequest(_x8, _x9, _x10, _x11) {
                return _ref4.apply(this, arguments);
            }

            return processFareRequest;
        }()
    }, {
        key: 'getTripById',
        value: function () {
            var _ref5 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee5(id) {
                var trip;
                return regeneratorRuntime.wrap(function _callee5$(_context5) {
                    while (1) {
                        switch (_context5.prev = _context5.next) {
                            case 0:
                                _context5.next = 2;
                                return _model2.default.history.findById(id);

                            case 2:
                                trip = _context5.sent;


                                this.trip = trip;
                                return _context5.abrupt('return', trip);

                            case 5:
                            case 'end':
                                return _context5.stop();
                        }
                    }
                }, _callee5, this);
            }));

            function getTripById(_x12) {
                return _ref5.apply(this, arguments);
            }

            return getTripById;
        }()
    }]);

    return Trip;
}();

module.exports = Trip;
//# sourceMappingURL=Trip.js.map