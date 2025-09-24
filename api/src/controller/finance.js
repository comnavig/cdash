import mongoose from "mongoose";
import { Router } from "express";
import Finance from "../model/finance";
import Logs from "../model/log";

import { generateAccessToken, respond, authenticate } from "../middleware/authmiddleware";
import { adminAuthorization, userAuthentication, superadminAuthorization } from "../middleware/adminAuth";

export default ({ config, db }) => {
  let api = Router();

  api.get('/', userAuthentication, (req, res) => {

    let count = Number(req.query.count ? req.query.count : 10);
    let skip = Number(req.query.skip ? req.query.skip : 0);
   
    var query = Finance.find({}).sort('-date').limit(count)
    .skip(count * skip);

    query.exec(function (err, logs) {
        if (err) {
          console.log(err);
          throw err;
        }

        res.status(200).send({status: true, data: logs});

    });

  });


  api.get('/all',  userAuthentication, (req, res) => {
    Finance.find({}, (err, assets) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: assets});
    })
    .sort("-date");
  });


  api.post('/', adminAuthorization, (req, res) => {
    //   console.log(req);
    //   res.json({status: true, msg: "..."});
    //   return;
      Finance.findOne({asset_data_id: req.body.asset_data_id}, (err, f) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }

        if (f) {
            res.json({status: false, msg: "Finance data has already been added for this asset"});
            return;
        }
        var type = req.body.type;


        f.asset_data_id = req.body.asset_data_id;
        f.asset_id = req.body.asset_id;
        f.currency = req.body.currency;
        if (type == recurrent_month) {
            f.recurrent_month = req.body.data;
        } else if (type == recurrent_year) {
            f.recurrent_year = req.body.data;
        } else if (type == historical_data) {
            f.historical_data = req.body.data;
        } 
        // else {
        //     newAssets.historical_data = req.body.data;
        // }
        
      
        f.save((err, s) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset [Finance]";
        log.action = "add";
        
        log.save((err) => {
            if (err) {
                res.status(500).json({status: false, msg: "A server error occured"});
                return;
            }
        })


        res.status(200).send({status: true, msg: `Asset data has successfully been added`});

        })


      })

      

  });





  api.put('/:id', userAuthentication, (req, res) => {
    Asset_Data.findById(req.params.id, (err, form) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }
    
      form.data = req.body.data;

      form.save((err, s) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset";
        log.action = "edit";
        
        log.save((err) => {
          if (err) {
              res.status(500).json({status: false, msg: "A server error occured"});
              return;
          }
        })
        res.status(200).send({status: true, msg: `Asset successfully edited`});
  
      })

    });
  });





  api.get('/:id', userAuthentication, (req, res) => {
    Asset_Data.findById(req.params.id, (err, org) => {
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




  api.delete('/:id', adminAuthorization, (req, res) => {
    Asset_Data.findById(req.params.id, (err, f) => {
    if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({status: false, msg: "Asset data not found"});
        return;
      }
      Asset_Data.remove({
        "_id": f.id
      },(err, s) => {
          if (err) {
            res.status(500).json({status: false, msg: err});
            return;
          }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset";
        log.action = "delete";
        
        log.save((err) => {
          if (err) {
              res.status(500).json({status: false, msg: "A server error occured"});
              return;
          }
        })


          res.json({ status: true, message: "Asset data successfully deleted" });
         });
    });
  });


  
  return api;
}
