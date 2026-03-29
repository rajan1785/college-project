package com.ecommerce.servlet.admin;

import com.ecommerce.dao.OrderDAO;
import com.ecommerce.dao.ProductDAO;
import com.ecommerce.dao.UserDAO;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@WebServlet("/api/admin/dashboard")
public class AdminDashboardServlet extends HttpServlet {

    private final ProductDAO productDAO = new ProductDAO();
    private final OrderDAO orderDAO = new OrderDAO();
    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            Map<String, Object> result = new HashMap<>();
            result.put("totalProducts", productDAO.countAll(null, null, false));
            result.put("totalOrders", orderDAO.countAll(null));
            result.put("totalRevenue", orderDAO.getTotalRevenue());
            result.put("totalUsers", userDAO.countAll());
            result.put("ordersByStatus", orderDAO.getOrderCountsByStatus());
            result.put("recentOrders", orderDAO.findAll(1, 5, null));
            result.put("topProducts", productDAO.findTopSelling(5));

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
