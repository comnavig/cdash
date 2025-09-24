import mongoose from "mongoose";
import { Router } from "express";
import Maturity from "../model/maturity_score";
// import notification from "../services/notification";
import Logs from "../model/log";

import { adminAuthorization, userAuthentication, superadminAuthorization } from "../middleware/adminAuth";


export default ({ config, db }) => {
  let api = Router();

  api.get('/', userAuthentication, (req, res) => {


    let count = Number(req.query.count ? req.query.count : 10);
    let skip = Number(req.query.skip ? req.query.skip : 0);
    
    var query = Maturity.find({}).sort('-date').limit(count)
    .skip(count * skip);

    query.exec(function (err, logs) {
        if (err) {
          console.log(err);
          throw err;
        }

        res.status(200).send({status: true, data: logs});

    });
  });


  api.get('/all', userAuthentication, (req, res) => {

    Maturity.find({}, (err, assets) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: assets});
    })
    .sort("-date");
  });

  api.get('/count', userAuthentication, (req, res) => {

    Maturity.find({}, (err, assets) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: assets.length});
    })
  });


  api.post('/', adminAuthorization, (req, res) => {
    Maturity.findOne({parameter: req.body.parameter}, async (err, asset) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
      if(asset) {
        res.json({status: false, msg: "A maturity score with this parameter has already been added, try editting?"});
        return;
      }


      let newM = new Maturity();
      newM.parameter = req.body.parameter;
      newM.score = req.body.score;

      newM.save((err, s) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "ict maturity score";
        log.action = "add";
        
        log.save((err) => {
          if (err) {
              res.status(500).json({status: false, msg: "A server error occured"});
              return;
          }
        })


        res.status(200).send({status: true, msg: `Maturity score successfully added`});
  
      })

      
      
    });
  });





  api.put('/:id', userAuthentication, (req, res) => {
    Maturity.findById(req.params.id, (err, form) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }
      
      form.parameter = req.body.parameter;
      form.score = req.body.score;

      form.save((err, s) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "ict maturity score";
        log.action = "edit";
        
        log.save((err) => {
          if (err) {
              res.status(500).json({status: false, msg: "A server error occured"});
              return;
          }
        })


        res.status(200).send({status: true, msg: `Maturity score successfully edited`});
  
      })

    });
  });





  api.get('/:id', userAuthentication, (req, res) => {
    Maturity.findById(req.params.id, (err, org) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }

      let log = new Logs();
      log.name = req.user_info.name;
      log.user = req.user_info._id;
      log.module = "ict maturity score";
      log.action = "view";
      
      log.save((err) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }
      })


      res.json({status: true, data: org});
    });
  });


  api.post('/average', userAuthentication, async (req, res) => {
    Maturity.find({}, async (err, scores) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }

      var sum = 0;
      var length = scores.length;
      await scores.forEach((element, i) => {
        sum += Number(element.score);
      })

      res.json({status: true, average: Math.round(sum/length), sum: sum, length: length });
    });
  });




  api.delete('/:id', adminAuthorization, (req, res) => {
    Maturity.findById(req.params.id, (err, f) => {
    if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({status: false, msg: "Maturity score not found"});
        return;
      }
      Maturity.remove({
        "_id": f.id
      },(err, s) => {
          if (err) {
            res.status(500).json({status: false, msg: err});
            return;
          }



          let log = new Logs();
          log.name = req.user_info.name;
          log.user = req.user_info._id;
          log.module = "ict maturity score";
          log.action = "delete";
          
          log.save((err) => {
            if (err) {
                res.status(500).json({status: false, msg: "A server error occured"});
                return;
            }
          })


          res.json({ status: true, message: "Maturity score successfully deleted" });
         });
    });
  });


  
  return api;
}
