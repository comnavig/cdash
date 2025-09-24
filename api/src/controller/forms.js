import mongoose from "mongoose";
import { Router } from "express";
import Forms from "../model/forms";
import bodyParser from "body-parser";
import passport from "passport";
import emoji from 'node-emoji';
import config from "../config";

import { generateAccessToken, respond, authenticate } from "../middleware/authmiddleware";
import { adminAuthorization, userAuthentication, superadminAuthorization } from "../middleware/adminAuth";
import { getID } from "../helpers/auth";


export default ({ config, db }) => {
  let api = Router();

  api.get('/', userAuthentication, (req, res) => {
    Forms.find({}, (err, forms) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: forms});
    })
    .sort("-date");
  });


  api.post('/', adminAuthorization, (req, res) => {
    //name {{string}}, value_type {{string}}, required {{Boolean}}, chart {{Boolean}}
    // var data = {
    //     name: req.body.name,
    //     value_type: req.body.value_type,
    //     required: req.body.required,
    //     chart: req.body.chart
    // }

    

    let newForm = new Forms();
    newForm.name = req.body.name;
    newForm.value_type = req.body.value_type; //dropdown, userlist, file, textinput, number
    newForm.required = req.body.required;
    newForm.percentage = req.body.percentage;
    newForm.chart = req.body.chart;
    newForm.values = req.body.values; 
    
    
    newOrg.save((err, s) => {
    if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
    }
    res.status(200).send({status: true, msg: `Form has been added`});

    })
  });





  api.get('/:id', userAuthentication, (req, res) => {
    Forms.findById(req.params.id, (err, f) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }
      res.json({status: true, data: f});
    });
  });




  api.put('/:id', userAuthentication, (req, res) => {
    Forms.findById(req.params.id, (err, form) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }
      
     
      form.name = req.body.name;
      form.value_type = req.body.value_type;
      form.required = req.body.required;
      form.percentage = req.body.percentage;
      form.chart = req.body.chart;
      form.values = req.body.values; 
    
      
      form.save((err, s) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }
        res.status(200).send({status: true, msg: `Form successfully edited`});
  
      })

    });
  });



  api.delete('/:id', adminAuthorization, (req, res) => {
    Forms.findById(req.params.id, (err, f) => {
    if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({status: false, msg: "Form not found"});
        return;
      }
      Forms.remove({
        "_id": f.id
      },(err, s) => {
          if (err) {
            res.status(500).json({status: false, msg: err});
            return;
          }
          res.json({ status: true, message: "Form successfully deleted" });
         });
    });
  });


  
  return api;
}
