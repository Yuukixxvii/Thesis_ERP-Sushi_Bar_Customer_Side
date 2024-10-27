const orderStatusHTMLColors = (
  box1BgColor,
  box2BgColor,
  box3BgColor,
  box4BgColor,
  box5BgColor,
  isPickUp
) => {
  console.log("hello");
  console.log(box1BgColor);
  const statusHTML = `
       <h2 class="text-3xl font-bold text-yellow-400 mb-4 text-center">Order Status</h2>
            <div class="flex flex-col md:flex-row items-center md:items-start md:justify-center md:space-x-6">
                <div class="flex flex-col items-center mb-4">
                    <div class="w-12 h-12 rounded-full ${box1BgColor} flex items-center justify-center text-white font-bold mb-2 shadow-lg">1</div>
                        <p class="font-semibold text-gray-300 text-center">Order Placed</p>
                        <p class="text-gray-400 text-sm text-center">Placed successfully.</p>
                    </div>
                    <div class="flex flex-col items-center mb-4">
                        <div class="w-12 h-12 rounded-full ${box2BgColor} flex items-center justify-center text-white font-bold mb-2 shadow-lg">2</div>
                            <p class="font-semibold text-gray-300 text-center">Order Processed</p>
                            <p class="text-gray-400 text-sm text-center">Processing order.</p>
                    </div>
                  <div class="flex flex-col items-center mb-4">
                                 <div class="w-12 h-12 rounded-full ${box3BgColor} flex items-center justify-center text-white font-bold mb-2 shadow-lg">3</div>
                                 <p class="font-semibold text-gray-300 text-center"> ${
                                   isPickUp ? "Ready" : "Shipped"
                                 }</p>
                                 <p class="text-gray-400 text-sm text-center"> ${
                                   isPickUp
                                     ? "Ready for Pickup"
                                     : "Order shipped"
                                 } </p>
                  </div>
                   <div class="flex flex-col items-center mb-4">
                         <div class="w-12 h-12 rounded-full ${box4BgColor} flex items-center justify-center text-white font-bold mb-2 shadow-lg">4</div>
                         <p class="font-semibold text-gray-300 text-center">  ${
                           isPickUp ? "Finished" : "Out for Delivery"
                         } </p>
                         <p class="text-gray-400 text-sm text-center"> ${
                           isPickUp ? "Order picked up" : "Out for delivery"
                         }</p>
                  </div>
                  ${
                    !isPickUp
                      ? `
                        <div class="flex flex-col items-center mb-4">
                            <div class="w-12 h-12 rounded-full ${box5BgColor} flex items-center justify-center text-white font-bold mb-2 shadow-lg">5</div>
                            <p class="font-semibold text-gray-300 text-center">Delivered</p>
                            <p class="text-gray-400 text-sm text-center">Order delivered.</p>
                        </div>
                    `
                      : ""
                  }

                </div>
                         `;
  return statusHTML;
};

export { orderStatusHTMLColors };
