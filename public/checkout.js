(function () {
  var priceId = "pri_01ma72pcs3x63gg8fjbtw3k6tt";
  var successUrl = "https://autoposter.altoe.co.uk/thanks?txn={transaction_id}";

  function goToThanks(transactionId) {
    if (!transactionId || typeof transactionId !== "string") return;
    window.location.assign("/thanks?txn=" + encodeURIComponent(transactionId));
  }

  function eventCallback(event) {
    if (!event || event.name !== "checkout.completed" || !event.data) return;
    goToThanks(event.data.transaction_id);
  }

  function openCheckout(event) {
    if (event) event.preventDefault();
    if (!window.Paddle || !window.Paddle.Checkout) return;
    window.Paddle.Checkout.open({
      items: [{ priceId: priceId, quantity: 1 }],
      settings: {
        displayMode: "overlay",
        theme: "light",
        locale: "en",
        successUrl: successUrl
      }
    });
  }

  if (window.Paddle) {
    window.Paddle.Initialize({
      token: "live_f5b5f6de027de2c5d98a31afbb5",
      eventCallback: eventCallback
    });
  }

  document.querySelectorAll("[data-paddle-checkout]").forEach(function (button) {
    button.addEventListener("click", openCheckout);
  });
})();
