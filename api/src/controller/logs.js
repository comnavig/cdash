import mongoose from "mongoose";
import { Router } from "express";
import Logs from "../model/log";
const moment = require('moment')

import { adminAuthorization, userAuthentication, superadminAuthorization } from "../middleware/adminAuth";


export default ({ config, db }) => {
  let api = Router();

  api.get('/', userAuthentication, (req, res) => {
    let count = Number(req.query.count ? req.query.count : 10);
    let skip = Number(req.query.skip ? req.query.skip : 0);
    
    var query = Logs.find({}).sort('-date').limit(count)
    .skip(count * skip);

    query.exec(function (err, logs) {
        if (err) {
          console.log(err);
          throw err;
        }

        res.status(200).send({status: true, data: logs});

    });

    // Logs.find({}, (err, logs) => {
    //   if (err) {
    //     res.status(500).json({status: false, msg: "A server error occured"});
    //     return;
    //   }
    //     res.status(200).send({status: true, data: logs});
    // })
    // .sort("-date");
  });




  api.get('/day', userAuthentication, (req, res) => {
    // var d_day = "2020-01-27";
    var d_day = "2020-01-27T14:56:59.301Z";
    var date = d_day ? new Date(new Date(d_day).getFullYear(), 11, 31) : new Date(new Date().getFullYear(), 11, 31);
    var date = date.setHours(23,59,59,999);
    // var end_real_year = new Date(date);
    const today = moment().startOf('day')
    Logs.find({ date:  {
      $gte: today.toDate(),
      $lte: moment(today).endOf('day').toDate()} }, (err, assets) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: assets});
    })
    .sort("-date");
  });



  api.get('/:id', userAuthentication, (req, res) => {
    Logs.findById(req.params.id, (err, org) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }
      res.json({status: true, data: org});
    });
  });


  api.get('/count', userAuthentication, (req, res) => {
    Logs.find({}, (err, forms) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: forms.length});
    })
  });



  api.delete('/:id', adminAuthorization, (req, res) => {
    Logs.findById(req.params.id, (err, f) => {
    if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({status: false, msg: "Log not found"});
        return;
      }
      Logs.remove({
        "_id": f.id
      },(err, s) => {
          if (err) {
            res.status(500).json({status: false, msg: err});
            return;
          }
          res.json({ status: true, message: "Log successfully deleted" });
         });
    });
  });


  
  return api;
}
