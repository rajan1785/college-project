package com.ecommerce.servlet.cart;

import com.ecommerce.dao.CartDAO;
import com.ecommerce.dao.OrderDAO;
import com.ecommerce.dao.ProductDAO;
import com.ecommerce.dao.SettingsDAO;
import com.ecommerce.model.CartItem;
import com.ecommerce.model.Order;
import com.ecommerce.model.OrderItem;
import com.ecommerce.model.User;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/checkout")
public class CheckoutServlet extends HttpServlet {

    private final CartDAO cartDAO = new CartDAO();
    private final OrderDAO orderDAO = new OrderDAO();
    private final ProductDAO productDAO = new ProductDAO();
    private final SettingsDAO settingsDAO = new SettingsDAO();

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            HttpSession session = request.getSession();
            User user = (User) session.getAttribute("user");
            int userId = user.getId();

            Map<String, Object> body = JsonUtil.parseRequestBody(request);
            String shippingAddress = (String) body.get("shippingAddress");
            String shippingCity = (String) body.get("shippingCity");
            String shippingState = (String) body.get("shippingState");
            String shippingZip = (String) body.get("shippingZip");
            String paymentMethod = (String) body.get("paymentMethod");
            String notes = (String) body.get("notes");

            if (shippingAddress == null || shippingAddress.isEmpty()
                    || shippingCity == null || shippingCity.isEmpty()
                    || shippingState == null || shippingState.isEmpty()
                    || shippingZip == null || shippingZip.isEmpty()) {
                JsonUtil.sendError(response, 400, "Shipping address is required.");
                return;
            }

            if (paymentMethod == null || paymentMethod.isEmpty()) {
                JsonUtil.sendError(response, 400, "Payment method is required.");
                return;
            }

            List<CartItem> cartItems = cartDAO.findByUserId(userId);
            if (cartItems == null || cartItems.isEmpty()) {
                JsonUtil.sendError(response, 400, "Your cart is empty.");
                return;
            }

            double subtotal = 0;
            for (CartItem item : cartItems) {
                double price = (item.getProductSalePrice() > 0 && item.getProductSalePrice() < item.getProductPrice())
                        ? item.getProductSalePrice() : item.getProductPrice();
                subtotal += price * item.getQuantity();
            }

            String taxRateStr = settingsDAO.get("tax_rate");
            double taxRate = taxRateStr != null ? Double.parseDouble(taxRateStr) : 0;
            double tax = subtotal * taxRate / 100.0;

            String shippingFlatStr = settingsDAO.get("shipping");
            double shippingFlat = shippingFlatStr != null ? Double.parseDouble(shippingFlatStr) : 0;

            String minFreeShippingStr = settingsDAO.get("min_free_shipping");
            double minFreeShipping = minFreeShippingStr != null ? Double.parseDouble(minFreeShippingStr) : Double.MAX_VALUE;

            double shippingCost = subtotal >= minFreeShipping ? 0 : shippingFlat;

            double total = subtotal + tax + shippingCost;

            List<OrderItem> orderItems = new ArrayList<>();
            for (CartItem cartItem : cartItems) {
                OrderItem orderItem = new OrderItem();
                orderItem.setProductId(cartItem.getProductId());
                orderItem.setProductName(cartItem.getProductName());
                orderItem.setProductImage(cartItem.getProductImage());
                orderItem.setQuantity(cartItem.getQuantity());
                double price = (cartItem.getProductSalePrice() > 0 && cartItem.getProductSalePrice() < cartItem.getProductPrice())
                        ? cartItem.getProductSalePrice() : cartItem.getProductPrice();
                orderItem.setPrice(price);
                orderItems.add(orderItem);
            }

            Order order = new Order();
            order.setUserId(userId);
            order.setSubtotal(subtotal);
            order.setTax(tax);
            order.setShippingCost(shippingCost);
            order.setTotal(total);
            order.setShippingAddress(shippingAddress);
            order.setShippingCity(shippingCity);
            order.setShippingState(shippingState);
            order.setShippingZip(shippingZip);
            order.setPaymentMethod(paymentMethod);
            order.setNotes(notes != null ? notes : "");
            order.setStatus("PENDING");
            order.setItems(orderItems);

            int orderId = orderDAO.create(order);

            for (CartItem cartItem : cartItems) {
                productDAO.updateStock(cartItem.getProductId(), cartItem.getQuantity());
            }

            cartDAO.clearCart(userId);
            session.setAttribute("cartCount", 0);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Order placed successfully.");
            result.put("orderId", orderId);
            result.put("orderNumber", order.getOrderNumber());
            result.put("total", total);

            JsonUtil.sendJsonResponse(response, 201, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
