package com.ecommerce.servlet.superadmin;

import com.ecommerce.dao.UserDAO;
import com.ecommerce.model.User;
import com.ecommerce.util.JsonUtil;
import com.ecommerce.util.PasswordUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/superadmin/admins/*")
public class AdminManagementServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            List<User> admins = userDAO.findByRole("ADMIN");

            Map<String, Object> result = new HashMap<>();
            result.put("admins", admins);

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            Map<String, Object> body = JsonUtil.parseRequestBody(request);
            String name = (String) body.get("name");
            String email = (String) body.get("email");
            String password = (String) body.get("password");

            if (name == null || name.isEmpty() || email == null || email.isEmpty()
                    || password == null || password.isEmpty()) {
                JsonUtil.sendError(response, 400, "Name, email, and password are required.");
                return;
            }

            User existing = userDAO.findByEmail(email);
            if (existing != null) {
                JsonUtil.sendError(response, 409, "An account with this email already exists.");
                return;
            }

            String hashedPassword = PasswordUtil.hashPassword(password);

            User admin = new User();
            admin.setName(name);
            admin.setEmail(email);
            admin.setPasswordHash(hashedPassword);
            admin.setPhone(body.get("phone") != null ? (String) body.get("phone") : "");
            admin.setRole("ADMIN");
            admin.setActive(true);

            userDAO.create(admin);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Admin created successfully.");

            JsonUtil.sendJsonResponse(response, 201, result);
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
                JsonUtil.sendError(response, 400, "Admin user ID is required.");
                return;
            }

            int adminId;
            try {
                adminId = Integer.parseInt(pathInfo.substring(1));
            } catch (NumberFormatException e) {
                JsonUtil.sendError(response, 400, "Invalid user ID.");
                return;
            }

            User admin = userDAO.findById(adminId);
            if (admin == null) {
                JsonUtil.sendError(response, 404, "User not found.");
                return;
            }

            Map<String, Object> body = JsonUtil.parseRequestBody(request);

            if (body.containsKey("role")) {
                userDAO.updateRole(adminId, (String) body.get("role"));
            }
            if (body.containsKey("active")) {
                boolean active = (Boolean) body.get("active");
                if (active != admin.isActive()) {
                    userDAO.toggleActive(adminId, active);
                }
            }

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Admin updated successfully.");

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            String pathInfo = request.getPathInfo();
            if (pathInfo == null || pathInfo.equals("/")) {
                JsonUtil.sendError(response, 400, "Admin user ID is required.");
                return;
            }

            int adminId;
            try {
                adminId = Integer.parseInt(pathInfo.substring(1));
            } catch (NumberFormatException e) {
                JsonUtil.sendError(response, 400, "Invalid user ID.");
                return;
            }

            User admin = userDAO.findById(adminId);
            if (admin == null) {
                JsonUtil.sendError(response, 404, "User not found.");
                return;
            }

            userDAO.toggleActive(adminId, false);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Admin deactivated successfully.");

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
