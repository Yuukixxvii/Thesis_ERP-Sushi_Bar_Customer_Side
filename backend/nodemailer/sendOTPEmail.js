const express = require("express");
const fs = require("fs");
const nodemailer = require("nodemailer");
const juice = require("juice");
const path = require("path");

// const { buildEmailTemplate } = require("./createEmailTemplate");

process.env.NODE_ENV === "production"
  ? require("dotenv").config({ path: "/etc/secrets/api_keys.env" })
  : require("dotenv").config({
      path: path.resolve(__dirname, "../../api_keys.env"),
    });

async function sendOTPEmail(data, email) {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER_CREDENTIAL,
        pass: process.env.GMAIL_USER_CREDENTIAL2,
      },
    });

    const mailOptions = {
      from: "example@example.com",
      to: email,
      subject: data.subject || "Verification Code",
      text: data.body || "Your verification code is missing",
      html: `<p>${data.body}</p>`, // Email content
    };

    await transporter.sendMail(mailOptions);
    console.log("Email sent successfully");
  } catch (error) {
    console.error("Error sending email:", error);
  }
}

module.exports = { sendOTPEmail };
