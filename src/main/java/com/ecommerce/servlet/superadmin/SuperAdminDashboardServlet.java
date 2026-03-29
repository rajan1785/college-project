package com.ecommerce.servlet.superadmin;

import com.ecommerce.dao.OrderDAO;
import com.ecommerce.dao.ProductDAO;
import com.ecommerce.dao.SettingsDAO;
import com.ecommerce.dao.UserDAO;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@WebServlet("/api/superadmin/dashboard")
public class SuperAdminDashboardServlet extends HttpServlet {

    private final ProductDAO productDAO = new ProductDAO();
    private final OrderDAO orderDAO = new OrderDAO();
    private final UserDAO userDAO = new UserDAO();
    private final SettingsDAO settingsDAO = new SettingsDAO();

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
            result.put("totalAdmins", userDAO.countByRole("ADMIN"));
            result.put("settings", settingsDAO.getAll());

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
