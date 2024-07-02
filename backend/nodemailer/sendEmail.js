const express = require('express');
const fs = require('fs');
const nodemailer = require('nodemailer');
const juice = require('juice');
const path = require('path');

const { buildEmailTemplate } = require("./createEmailTemplate");

async function sendEmail(data, email) {
    try {
      const html = await buildEmailTemplate(data);

      // Create a transporter object using Gmail SMTP
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: 'shinrjpogi@gmail.com',
          pass: 'uaco bngh odkm gmkg',
        }
      });
  
      // Configure the mailOptions object
      const mailOptions = {
        from: 'asdasdasd@gmail.com',
        to: email,
        subject: 'Your receipt from Gryn Wasabi Sushi Bar',
        text: 'This is a fallback text version of the email. Something went wrong!',
        html: html // use the inlined HTML content
      };
  
      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.log('Error:', error);
        } else {
          console.log('Email sent: ' + info.response);
        }
      });
    } catch (error) {
      console.error('Error sending email:', error);
    }
  }

module.exports = { sendEmail };
