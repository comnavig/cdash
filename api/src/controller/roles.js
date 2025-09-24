import mongoose from "mongoose";
import { Router } from "express";
import Roles from "../model/roles";
import Logs from "../model/log";

import { adminAuthorization, userAuthentication, superadminAuthorization } from "../middleware/adminAuth";


export default ({ config, db }) => {
  let api = Router();

  api.get('/', userAuthentication, (req, res) => {
    Roles.find({}, (err, assets) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: assets});
    })
    .sort("-date");
  });

  // /userAuthentication



  api.get('/count', userAuthentication, (req, res) => {
    Roles.find({}, (err, assets) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: assets.length});
    })
  });

  

  api.post('/', adminAuthorization, (req, res) => {
    Roles.findOne({name: req.body.name}, async (err, asset) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
      if(asset) {
        res.json({status: false, msg: "A roles with this name has already been added"});
        return;
      }


      let newM = new Roles();
      newM.name = req.body.name;
      newM.permissions = req.body.permissions;

      newM.save((err, s) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "roles";
        log.action = "add";
        
        log.save((err) => {
          if (err) {
              res.status(500).json({status: false, msg: "A server error occured"});
              return;
          }
        })


        res.status(200).send({status: true, msg: `Roles successfully added`});
  
      })

      
      
    });
  });





  api.put('/:id', userAuthentication, (req, res) => {
    Roles.findById(req.params.id, (err, form) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }
      
      form.name = req.body.name;
      form.permissions = req.body.permissions;

      form.save((err, s) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }



        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "roles";
        log.action = "edit";
        
        log.save((err) => {
          if (err) {
              res.status(500).json({status: false, msg: "A server error occured"});
              return;
          }
        })


        res.status(200).send({status: true, msg: `Role successfully edited`});
  
      })

    });
  });





  api.get('/:id', userAuthentication, (req, res) => {
    Roles.findById(req.params.id, (err, org) => {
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
    Roles.findById(req.params.id, (err, f) => {
    if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({status: false, msg: "Role not found"});
        return;
      }
      Roles.remove({
        "_id": f.id
      },(err, s) => {
          if (err) {
            res.status(500).json({status: false, msg: err});
            return;
          }

          let log = new Logs();
          log.name = req.user_info.name;
          log.user = req.user_info._id;
          log.module = "roles";
          log.action = "delete";
          
          log.save((err) => {
            if (err) {
                res.status(500).json({status: false, msg: "A server error occured"});
                return;
            }
          })



          res.json({ status: true, message: "Role successfully deleted" });
         });
    });
  });


  
  return api;
}
