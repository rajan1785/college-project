package com.ecommerce.servlet.user;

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
import java.util.Map;

@WebServlet("/api/user/password")
public class PasswordServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            User user = (User) request.getSession().getAttribute("user");

            Map<String, Object> body = JsonUtil.parseRequestBody(request);
            String currentPassword = (String) body.get("currentPassword");
            String newPassword = (String) body.get("newPassword");

            if (currentPassword == null || currentPassword.isEmpty()
                    || newPassword == null || newPassword.isEmpty()) {
                JsonUtil.sendError(response, 400, "Current password and new password are required.");
                return;
            }

            User dbUser = userDAO.findById(user.getId());
            if (dbUser == null) {
                JsonUtil.sendError(response, 404, "User not found.");
                return;
            }

            if (!PasswordUtil.checkPassword(currentPassword, dbUser.getPasswordHash())) {
                JsonUtil.sendError(response, 401, "Current password is incorrect.");
                return;
            }

            String hashedNewPassword = PasswordUtil.hashPassword(newPassword);
            userDAO.updatePassword(user.getId(), hashedNewPassword);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Password updated successfully.");

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
