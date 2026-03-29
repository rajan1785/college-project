package com.ecommerce.servlet.order;

import com.ecommerce.dao.OrderDAO;
import com.ecommerce.model.Order;
import com.ecommerce.model.User;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/orders/*")
public class OrderServlet extends HttpServlet {

    private final OrderDAO orderDAO = new OrderDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            User user = (User) request.getSession().getAttribute("user");
            String pathInfo = request.getPathInfo();

            if (pathInfo == null || pathInfo.equals("/")) {
                int page = 1;
                int pageSize = 10;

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

                List<Order> orders = orderDAO.findByUserId(user.getId(), page, pageSize);
                int total = orderDAO.countByUserId(user.getId());
                int totalPages = (int) Math.ceil((double) total / pageSize);

                Map<String, Object> result = new HashMap<>();
                result.put("orders", orders);
                result.put("total", total);
                result.put("page", page);
                result.put("totalPages", totalPages);

                JsonUtil.sendJsonResponse(response, 200, result);
            } else {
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

                String role = user.getRole();
                if (order.getUserId() != user.getId()
                        && !"ADMIN".equals(role) && !"SUPERADMIN".equals(role)) {
                    JsonUtil.sendError(response, 403, "Access denied.");
                    return;
                }

                JsonUtil.sendJsonResponse(response, 200, order);
            }
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
