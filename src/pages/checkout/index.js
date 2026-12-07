import React, { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/router";
import Cookies from "js-cookie";

import Layout from "@/components/Layout/Layout";
import AuthPopup from "@/common-component/auth-popup/AuthPopup";

import DeliveryAddress from "@/components/my-profile/delivery-address/DeliveryAddress";

import CartSummary from "@/components/my-cart/cart-summary/cartSummary";

import CartDetails from "@/components/my-cart/item-info/CartDetails";
import {
  useGetBuyNowQuery,
  useProceedToPaymentMutation,
  useRemoveCheckoutItemMutation,
  useUpdateCheckoutMutation,
  useVerifyPaymentMutation,
} from "@/redux/apis/checkoutApi";
import {
  useGetCartQuery,
  useRemoveCartMutation,
  useUpdateCartMutation,
} from "@/redux/apis/addToCartApi";
import { useGetAddressQuery } from "@/redux/apis/addressApi";
import { useToast } from "@/custom-hooks/toast/ToastProvider";
import Script from "next/script";
import CustomPopup from "@/common-component/custom-popup/CustomPopup";

const AUTH_STATE_CHANGE_EVENT = "kids-e-dental:auth-state-change";

const getUserData = () => {
  try {
    const raw = Cookies.get("userData");
    return raw ? JSON.parse(decodeURIComponent(raw)) : null;
  } catch (error) {
    console.error("Failed to read userData cookie:", error);
    return null;
  }
};

const subscribeToAuthChanges = (callback) => {
  if (typeof window === "undefined") return () => {};

  window.addEventListener(AUTH_STATE_CHANGE_EVENT, callback);
  return () => window.removeEventListener(AUTH_STATE_CHANGE_EVENT, callback);
};

const getAuthSnapshot = () => Boolean(getUserData()?.id);
const getServerAuthSnapshot = () => null;

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

const ensureRazorpayLoaded = () => {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay requires a browser"));
  }
  if (window.Razorpay) {
    return Promise.resolve(window.Razorpay);
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector(
      `script[src="${RAZORPAY_SCRIPT_SRC}"]`,
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(window.Razorpay));
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load Razorpay")),
      );
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error("Failed to load Razorpay"));
    document.body.appendChild(script);
  });
};

const CheckoutPage = () => {
  const router = useRouter();
  const { showToast } = useToast();
  const isAuthenticated = useSyncExternalStore(
    subscribeToAuthChanges,
    getAuthSnapshot,
    getServerAuthSnapshot,
  );
  const isCartCheckout = router.isReady && router.query.source === "cart";
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showPopup, setShowPopup] = useState("");

  const {
    data: buyNowData,
    refetch: refetchBuyNow,
    isLoading: isBuyNowLoading,
    isFetching: isBuyNowFetching,
  } = useGetBuyNowQuery(undefined, {
    refetchOnMountOrArgChange: true,
    skip: !router.isReady || isAuthenticated !== true || isCartCheckout,
  });
  const {
    data: cartResponse,
    refetch: refetchCart,
    isLoading: isCartLoading,
    isFetching: isCartFetching,
  } = useGetCartQuery(undefined, {
    refetchOnMountOrArgChange: true,
    skip: !router.isReady || isAuthenticated !== true || !isCartCheckout,
  });

  const [updateCheckout] = useUpdateCheckoutMutation();
  const [removeCheckout] = useRemoveCheckoutItemMutation();
  const [updateCart, { isLoading: isUpdating }] = useUpdateCartMutation();
  const [removeCart] = useRemoveCartMutation();
  const [placeOrder] = useProceedToPaymentMutation();
  const [verifyPaymentResponse] = useVerifyPaymentMutation();
  const { data: addressRes } = useGetAddressQuery(undefined, {
    skip: isAuthenticated !== true,
  });
  const addresses = addressRes?.data ?? [];
  const hasAddress = addresses.length > 0;

  const activeResponse = isCartCheckout ? cartResponse : buyNowData;
  const checkoutItems = Array.isArray(activeResponse?.data)
    ? activeResponse.data
    : [];
  const isWaitingForItems =
    !router.isReady ||
    (checkoutItems.length === 0 &&
      (isCartCheckout
        ? isCartLoading || isCartFetching
        : isBuyNowLoading || isBuyNowFetching));

  const handleChangeDeliveryAddress = () => {
    console.log("Change delivery address clicked");
  };

  const refetchCheckout = () => {
    if (isCartCheckout) refetchCart();
    else refetchBuyNow();
  };

  const handleUpdateCart = async (id, quantity) => {
    try {
      const res = isCartCheckout
        ? await updateCart({
            body: {
              cart_id: id,
              quantity: quantity,
            },
          }).unwrap()
        : await updateCheckout({
            body: {
              buy_now_id: id,
              quantity: quantity,
            },
          }).unwrap();

      if (res?.success || res?.status) {
        refetchCheckout();
      } else {
        console.error(res?.message || "Failed to update cart");
      }
    } catch (error) {
      console.error("Error updating cart:", error);
      showToast(error?.data?.message, "error");
    }
  };
  const handleRemoveCart = async (id) => {
    try {
      const res = isCartCheckout
        ? await removeCart({
            body: {
              cart_id: id,
            },
          }).unwrap()
        : await removeCheckout({
            body: {
              buy_now_id: id,
            },
          }).unwrap();

      if (res?.success || res?.status) {
        refetchCheckout();
      } else {
        console.error(res?.message || "Failed to remove cart");
      }
    } catch (error) {
      console.error("Error removing cart item:", error);
    }
  };

  const handleLoginPopupClose = () => {
    if (getUserData()?.id) {
      window.dispatchEvent(new Event(AUTH_STATE_CHANGE_EVENT));
    } else {
      router.replace("/my-cart");
    }
  };

  const handleProceedToPayment = async () => {
    try {
      const res = await placeOrder({
        body: {
          source: router?.query?.source,
          address_id: selectedAddressId,
          coupon_code: "",
        },
      });

      if (res?.data?.success || res?.data?.status) {
        console.log(res);

        showToast(res?.data?.message, "success");
        const razorpay = res?.data?.razorpay;
        const orderId = res?.data?.order_id;

        const options = {
          key: razorpay.key,
          amount: razorpay.amount,
          currency: razorpay.currency,
          name: razorpay.name,
          description: razorpay.description,
          order_id: razorpay.order_id,
          prefill: razorpay.prefill,
          handler: async function (response) {
            setShowPopup("payment");
            const verifyPaymentRes = await verifyPaymentResponse({
              body: {
                razorpay_payment_id: response.razorpay_payment_id,
                order_id: orderId,
                razorpay_order_id: razorpay.order_id,
                razorpay_signature: response.razorpay_signature,
              },
            });
            if (
              verifyPaymentRes?.data?.success ||
              verifyPaymentRes?.data?.status
            ) {
              showToast(
                "Payment Successful" || verifyPaymentRes?.data?.message,
                "success",
              );
              router.push("/my-order");
              setShowPopup("");
            } else {
              showToast(
                "Payment Failed" || verifyPaymentRes?.data?.message,
                "error",
              );
              setShowPopup("");
            }
          },

          theme: {
            color: "#FFCC00",
          },
        };

        const RazorpayCheckout = await ensureRazorpayLoaded();
        const rzp = new RazorpayCheckout(options);

        rzp.on("payment.failed", function (response) {
          showToast(response.error.description, "error");
        });

        rzp.open();
      } else if (res?.error?.data?.serviceable === false) {
        showToast("This address is not serviceable for this product", "error");
      } else {
        showToast(res?.data?.message, "error");
      }
    } catch (error) {
      console.log(error, "error");
      showToast(error?.data?.message, "error");
    }
  };

  if (isAuthenticated !== true) {
    return (
      <Layout>
        <AuthPopup
          isOpen={isAuthenticated === false}
          onClose={handleLoginPopupClose}
        />
      </Layout>
    );
  }

  return (
    <>
      <Layout>
        <div className="container-fluid sitePadding">
          <Script src={RAZORPAY_SCRIPT_SRC} strategy="lazyOnload" />
          <div className="row">
            <div className="col-12 col-lg-8 mt-3">
              <DeliveryAddress
                type="cart"
                handleChangeDeliveryAddress={handleChangeDeliveryAddress}
                showAddressForm={showAddressForm}
                setShowAddressForm={setShowAddressForm}
                handleUpdateCart={handleUpdateCart}
                refetchCartData={refetchCheckout}
                setSelectedAddressId={setSelectedAddressId}
                selectedAddressId={selectedAddressId}
              />

              <div className="mt-3">
                <CartDetails
                  cartData={checkoutItems}
                  handleUpdateCart={handleUpdateCart}
                  handleRemoveCart={handleRemoveCart}
                  isLoading={isWaitingForItems}
                  isUpdating={isUpdating}
                />
              </div>
            </div>
            <div className="col-12 col-lg-4 mt-3 mb-3">
              <CartSummary
                cartData={activeResponse}
                couponSource={isCartCheckout ? "cart" : "buy_now"}
                hasAddress={hasAddress}
                onProceed={handleProceedToPayment}
              />
            </div>
          </div>
        </div>
      </Layout>
      {showPopup === "payment" && (
        <CustomPopup onclose={() => setShowPopup("")} closeIcon={false}>
          <div>
            <div className="d-flex justify-content-center mb-3">
              <div className="spinner-border text-warning" role="status">
                <span className="visually-hidden">
                  Verifying Your Payment...
                </span>
              </div>
            </div>
            <p className="text-center m-0 fs-5">
              {" "}
              Verifying your payment. <br /> Please wait and do not refresh the
              page.{" "}
            </p>
          </div>
        </CustomPopup>
      )}
    </>
  );
};

export default CheckoutPage;
