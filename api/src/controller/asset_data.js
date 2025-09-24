import mongoose from "mongoose";
import { Router } from "express";
import Asset_Data from "../model/asset_data";
import Asset from "../model/assets";
import Organization from "../model/organization";

import Logs from "../model/log";

import { makeid } from "../helpers/auth";
const mkdirp = require('async-mkdirp');
const multer = require('multer');
import FormData from 'formdata-node';
var multer_upload = require("../config/multer.config");

const fs = require('fs');
const path = require('path');

import { generateAccessToken, respond, authenticate } from "../middleware/authmiddleware";
import { adminAuthorization, userAuthentication, superadminAuthorization } from "../middleware/adminAuth";

function isEmpty(obj) {
  for (var key in obj) {
    if (obj.hasOwnProperty(key))
      return false;
  }
  return true;
}


export default ({ config, db }) => {
  let api = Router();

  api.get('/', (req, res) => {

    let count = Number(req.query.count ? req.query.count : 10);
    let skip = Number(req.query.skip ? req.query.skip : 0);

    var query = Asset_Data.find({}).sort('-date').limit(count)
      .skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });

    });

  });


  api.post('/type', (req, res) => {

    let count = Number(req.query.count ? req.query.count : 10);
    let skip = Number(req.query.skip ? req.query.skip : 0);

    var query = Asset_Data.find({ type: req.body.type }).sort('-date').limit(count)
      .skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });

    });

  });


  api.get('/all', userAuthentication, (req, res) => {
    Asset_Data.find({}, (err, assets) => {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: assets });
    })
      .sort("-date");
  });




  api.post('/count', userAuthentication, async (req, res) => {
    var id = req.body.id ? req.body.id : "";
    let data = await Asset_Data.find();

    if (id) {
      Asset_Data.find({ asset_id: id }, (err, users) => {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        // we have deleted the user
        res.status(200).send({ status: true, data: users.length, all_data: data.length });
      })
    } else {
      res.status(200).send({ status: true, all_data: data.length });
    }


  });




  api.post('/count/capital', userAuthentication, async (req, res) => {
    var id = req.body.id ? req.body.id : "";
    var total_amount_naira = 0;
    var total_amount_dollar = 0;
    var amount_dollar = 0;
    var amount_naira = 0;
    var currency = req.body.currency ? req.body.currency : "naira";
    var start_year = req.body.start_year ? req.body.start_year : "1970";
    var d = new Date();
    var end_year = req.body.end_year ? new Date(new Date(req.body.end_year).getFullYear(), 11, 31) : new Date(new Date().getFullYear(), 11, 31);
    var end_year = end_year.setHours(23, 59, 59, 999);
    var start_real_year = new Date(start_year);

    var end_real_year = new Date(end_year);

    let data = await Asset_Data.find({
      date: {
        $gte: start_real_year,
        $lte: end_real_year
      }
    }, async (err, data) => {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }

      await data.forEach((element, i) => {
        if (typeof element.cost == "object") {
          total_amount_naira += Number(element.cost.naira)
          total_amount_dollar += Number(element.cost.dollar)
        } else {
          total_amount_naira += 0;
          total_amount_dollar += 0;
        }
      })
    });


    if (id) {
      Asset_Data.find({
        asset_id: id, date: {
          $gte: start_real_year,
          $lte: end_real_year
        }
      }, async (err, users) => {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        await users.forEach((element, i) => {
          if (typeof element.cost == "object") {
            amount_naira += Number(element.cost.naira)
            amount_dollar += Number(element.cost.dollar)
          } else {
            amount_naira = 0;
            amount_dollar = 0;
          }
        })
        res.status(200).send({ status: true, amount_naira, amount_dollar, total_amount_naira, total_amount_dollar });
      })
    } else {
      res.status(200).send({ status: true, total_amount_dollar, total_amount_naira });
    }


  });





  api.post('/count/recurring', userAuthentication, async (req, res) => {
    var id = req.body.id ? req.body.id : "";
    var total_amount_naira = 0;
    var total_amount_dollar = 0;
    var amount_dollar = 0;
    var amount_naira = 0;


    var d = new Date();
    var year = req.body.year ? req.body.year : null;


    let data = await Asset_Data.find({}, async (err, data) => {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      await data.forEach((element, i) => {
        if (!year) {
          if (typeof element.gross == "object") {
            total_amount_naira += Number(element.gross.naira)
            total_amount_dollar += Number(element.gross.dollar)
          } else {
            total_amount_naira += 0;
            total_amount_dollar += 0;
          }
        } else {
          element.recurrent_year.reduce(function (acc, val) {
            if (val.year == year && !isNaN(val.amount)) {

              total_amount_naira += Number(val.amount.naira)
              total_amount_dollar += Number(val.amount.dollar)

            }
          }, 0)

        }
      })

    });
    if (id) {
      Asset_Data.find({ asset_id: id }, async (err, users) => {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }

        await users.forEach((element, i) => {
          if (!year) {

            if (typeof element.gross == "object") {
              amount_naira += Number(element.gross.naira)
              amount_dollar += Number(element.gross.dollar)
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
                amount_naira += Number(val.amount.naira)
                amount_dollar += Number(val.amount.dollar)

              }
            }, 0)
          }
        })
        res.status(200).send({ status: true, amount_naira, amount_dollar, total_amount_naira, total_amount_dollar });
      })
    } else {
      res.status(200).send({ status: true, total_amount_dollar, total_amount_naira });
    }
  });




  api.post('/count/turnover', userAuthentication, async (req, res) => {
    var id = req.body.id;

    var total_amount = 0;
    var amount = 0;
    var d = new Date();
    var year = req.body.year ? req.body.year : null;


    var d = new Date();
    var current_year = new Date().getFullYear();



    var turnovers = [];
    var expenses = [];
    var ratio = [];
    var asset = [];

    var org = await Organization.findOne();
    var curr = org.currency;
    if (!curr) {
      curr = "naira";
    }

    if (id) {
      asset = await Asset_Data.find({ asset_id: id });
    } else {
      asset = await Asset_Data.find();
    }

    if (asset.length < 1) {
      res.status(404).send({ status: false, msg: "Asset data not found" });
      return;
    }


    for (var i = current_year; i > (current_year - 10); i--) {

      var obj = {};
      var obj2 = {};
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

      }, 0)



      await asset.forEach((element, index) => {

        element.recurrent_year.reduce(function (acc, val, c) {
          obj2 = {};
          if (val.year == i) {
            if (typeof val.amount == "object") {
              var indexFor = expenses.findIndex((el => el.year == val.year));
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
        }, 0)

      });
    }



    for (var i = 0; i < turnovers.length; i++) {
      var rat = {};
      if (expenses.length > 0) {
        if (turnovers[i].amount && expenses[i].amount) {
          var com = Math.round(expenses[i].amount / turnovers[i].amount);
          rat['ratio'] = 1 + " : " + com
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

    res.send({ status: true, turnovers, expenses, ratio });

  });










  api.post('/', adminAuthorization, async (req, res) => {

    var icon_image = "";
    var icon_link = 'uploads/icon';
    var icon_rand_name = makeid() + '.png';
    var icon_links = icon_link + '/' + icon_rand_name;
    var full_icon_link = process.env.URL + icon_links;
    var iconExists = false;





    var dia_image = "";
    var dia_link = 'uploads/dia';
    var dia_rand_name = makeid() + '.png';
    var dia_links = dia_link + '/' + dia_rand_name;
    var full_dia_link = process.env.URL + dia_links;
    var diaExists = false;


    if (req.files) {

      var ind_image = "";
      var ind_link = 'uploads/ind';
      var ind_rand_name = makeid();
      if (req.files.industrial_link) {
        ind_rand_name += req.files.industrial_link.name
        // console.log("hahaha", ind_rand_name)
      } else {
        // console.log("hahaha", ind_rand_name)
      }
      var ind_links = ind_link + '/' + ind_rand_name;
      var full_ind_link = process.env.URL + ind_links;
      var indExists = false;


      if (req.files.icon) {
        iconExists = true;
        await mkdirp('./' + icon_link);
        await req.files.icon.mv('./' + icon_link + '/' + icon_rand_name, function (err) {
          if (err) {
            full_icon_link = "";
          }
        });
      }
      if (req.files.industrial_link) {
        indExists = true;
        await mkdirp('./' + ind_link);
        await req.files.industrial_link.mv('./' + ind_link + '/' + ind_rand_name, function (err) {
          if (err) {
            full_ind_link = "";
          }
        });
      }
      if (req.files.diagram) {
        diaExists = true;
        await mkdirp('./' + dia_link);
        await req.files.diagram.mv('./' + dia_link + '/' + dia_rand_name, function (err) {
          if (err) {
            full_dia_link = "";
          }
        });
      }

    }



    let newAssets = new Asset_Data();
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
    newAssets.save((err, s) => {
      if (err) {
        console.log(err)
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }

      let log = new Logs();
      log.name = req.user_info.name;
      log.user = req.user_info._id;
      log.module = "asset";
      log.action = "add";

      log.save((err, data) => {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }

        res.status(200).send({ status: true, msg: `Asset data has successfully been added`, data: s });


      })



    })

  });



  api.put('/finance', userAuthentication, (req, res) => {
    Asset_Data.findOne({ _id: req.body.asset_data_id }, (err, f) => {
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


      f.save((err, s) => {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset [Finance]";
        log.action = "edit";

        log.save((err) => {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        })


        res.status(200).send({ status: true, msg: `Asset data has successfully been added` });

      })


    })



  });



  api.put('/:id', userAuthentication, (req, res) => {
    Asset_Data.findById(req.params.id, (err, newAssets) => {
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

      newAssets.save((err, s) => {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset";
        log.action = "edit";

        log.save((err) => {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        })
        res.status(200).send({ status: true, msg: `Asset successfully edited` });

      })

    });
  });





  api.get('/:id', userAuthentication, (req, res) => {
    Asset_Data.findById(req.params.id, (err, org) => {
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




  api.delete('/:id', adminAuthorization, (req, res) => {
    Asset_Data.findById(req.params.id, (err, f) => {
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
            fs.unlinkSync(existing_logo)
          }
        } catch (err) {
          console.log(err)
        }
      }

      if (f.industrial_link) {
        var existing_logo = f.industrial_link;
        existing_logo = existing_logo.replace(process.env.URL, '');
        try {
          if (fs.existsSync(existing_logo)) {
            fs.unlinkSync(existing_logo)
          }
        } catch (err) {
          console.log(err)
        }
      }


      if (f.diagram) {
        var existing_logo = f.diagram;
        existing_logo = existing_logo.replace(process.env.URL, '');
        try {
          if (fs.existsSync(existing_logo)) {
            fs.unlinkSync(existing_logo)
          }
        } catch (err) {
          console.log(err)
        }
      }


      Asset_Data.remove({
        "_id": f.id
      }, (err, s) => {
        if (err) {
          res.status(500).json({ status: false, msg: err });
          return;
        }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset";
        log.action = "delete";

        log.save((err) => {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        })


        res.json({ status: true, message: "Asset data successfully deleted" });
      });
    });
  });



  return api;
}
