package com.ecommerce.servlet.admin;

import com.ecommerce.dao.OrderDAO;
import com.ecommerce.model.Order;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/admin/orders/*")
public class AdminOrderServlet extends HttpServlet {

    private final OrderDAO orderDAO = new OrderDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            String pathInfo = request.getPathInfo();

            if (pathInfo != null && !pathInfo.equals("/")) {
                String idStr = pathInfo.substring(1);
                int orderId;
                try {
                    orderId = Integer.parseInt(idStr);
                } catch (NumberFormatException e) {
                    JsonUtil.sendError(response, 400, "Invalid order ID.");
                    return;
                }

                Order order = orderDAO.findById(orderId);
                if (order == null) {
                    JsonUtil.sendError(response, 404, "Order not found.");
                    return;
                }

                JsonUtil.sendJsonResponse(response, 200, order);
            } else {
                int page = 1;
                int pageSize = 10;
                String status = request.getParameter("status");

                try {
                    String pageParam = request.getParameter("page");
                    if (pageParam != null) page = Integer.parseInt(pageParam);
                } catch (NumberFormatException ignored) {
                }

                try {
                    String sizeParam = request.getParameter("size");
                    if (sizeParam != null) pageSize = Integer.parseInt(sizeParam);
                } catch (NumberFormatException ignored) {
                }

                List<Order> orders = orderDAO.findAll(page, pageSize, status);
                int total = orderDAO.countAll(status);
                int totalPages = (int) Math.ceil((double) total / pageSize);

                Map<String, Object> result = new HashMap<>();
                result.put("orders", orders);
                result.put("total", total);
                result.put("page", page);
                result.put("totalPages", totalPages);

                JsonUtil.sendJsonResponse(response, 200, result);
            }
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            String pathInfo = request.getPathInfo();
            if (pathInfo == null || pathInfo.equals("/")) {
                JsonUtil.sendError(response, 400, "Order ID is required.");
                return;
            }

            int orderId;
            try {
                orderId = Integer.parseInt(pathInfo.substring(1));
            } catch (NumberFormatException e) {
                JsonUtil.sendError(response, 400, "Invalid order ID.");
                return;
            }

            Order order = orderDAO.findById(orderId);
            if (order == null) {
                JsonUtil.sendError(response, 404, "Order not found.");
                return;
            }

            Map<String, Object> body = JsonUtil.parseRequestBody(request);

            if (body.containsKey("status")) {
                orderDAO.updateStatus(orderId, (String) body.get("status"));
            }
            if (body.containsKey("paymentStatus")) {
                orderDAO.updatePaymentStatus(orderId, (String) body.get("paymentStatus"));
            }

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Order updated successfully.");

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
