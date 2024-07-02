const fs = require('fs');
const juice = require('juice');
const path = require('path');
const express = require('express');

// Adjust paths according to your structure
const emailTemplatePath = path.join(__dirname, '..', '../emailTemplate/email-template.html');

const { generateOrderItemsHtml } = require("./generateOrderItems");

// Debug logging to check the paths
async function buildEmailTemplate(data) {
  try {
    let template = fs.readFileSync(emailTemplatePath, 'utf8');

    // Generate HTML for order items
    const orderItemsHtml = generateOrderItemsHtml(data.cartItems);

    // Replace placeholders with actual data using regular expressions
    template = template.replace('{{orderItems}}', orderItemsHtml);
    template = template.replace(/{{orderNumber}}/g, data.referenceNumber);
    template = template.replace('{{orderDate}}', data.paidAtDate);
    template = template.replace('{{shippingAddress}}', data.fullAddress);
    template = template.replace('{{billingAddress}}', data.fullAddress);
    template = template.replace(/{{name}}/g, data.name);
    template = template.replace('{{subtotal}}', data.subtotal);
    template = template.replace('{{deliveryFee}}', data.deliveryFee);
    template = template.replace('{{voucher}}', data.voucherDiscount);
    template = template.replace('{{total}}', data.orderAmount);
    template = template.replace('{{paymentMethod}}', data.paymentMethod);
    template = template.replace('{{orderType}}', data.orderType);


    // Add more replacements as needed

    // Inline CSS styles within the HTML template
    const inlinedHtml = juice(template);


    return inlinedHtml;
  } catch (error) {
    console.error('Error reading files:', error);
    throw error;
  }
}



module.exports = { buildEmailTemplate };
