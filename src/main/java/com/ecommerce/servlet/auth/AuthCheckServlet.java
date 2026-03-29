package com.ecommerce.servlet.auth;

import com.ecommerce.model.User;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@WebServlet("/api/auth/check")
public class AuthCheckServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            HttpSession session = request.getSession(false);
            if (session == null || session.getAttribute("user") == null) {
                JsonUtil.sendError(response, 401, "Not authenticated.");
                return;
            }

            User user = (User) session.getAttribute("user");
            Integer cartCount = (Integer) session.getAttribute("cartCount");

            Map<String, Object> userResponse = new HashMap<>();
            userResponse.put("id", user.getId());
            userResponse.put("name", user.getName());
            userResponse.put("email", user.getEmail());
            userResponse.put("phone", user.getPhone());
            userResponse.put("address", user.getAddress());
            userResponse.put("city", user.getCity());
            userResponse.put("state", user.getState());
            userResponse.put("zipCode", user.getZipCode());
            userResponse.put("role", user.getRole());
            userResponse.put("active", user.isActive());
            userResponse.put("cartCount", cartCount != null ? cartCount : 0);

            Map<String, Object> result = new HashMap<>();
            result.put("authenticated", true);
            result.put("user", userResponse);

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
