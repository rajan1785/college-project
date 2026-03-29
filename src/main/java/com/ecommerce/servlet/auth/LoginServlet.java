package com.ecommerce.servlet.auth;

import com.ecommerce.dao.CartDAO;
import com.ecommerce.dao.UserDAO;
import com.ecommerce.model.User;
import com.ecommerce.util.JsonUtil;
import com.ecommerce.util.PasswordUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@WebServlet("/api/auth/login")
public class LoginServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();
    private final CartDAO cartDAO = new CartDAO();

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            Map<String, Object> body = JsonUtil.parseRequestBody(request);
            String email = (String) body.get("email");
            String password = (String) body.get("password");

            if (email == null || email.isEmpty() || password == null || password.isEmpty()) {
                JsonUtil.sendError(response, 400, "Email and password are required.");
                return;
            }

            User user = userDAO.findByEmail(email);
            if (user == null) {
                JsonUtil.sendError(response, 401, "Invalid email or password.");
                return;
            }

            if (!PasswordUtil.checkPassword(password, user.getPasswordHash())) {
                JsonUtil.sendError(response, 401, "Invalid email or password.");
                return;
            }

            if (!user.isActive()) {
                JsonUtil.sendError(response, 403, "Your account has been deactivated. Please contact support.");
                return;
            }

            HttpSession session = request.getSession(true);
            session.setAttribute("user", user);

            int cartCount = cartDAO.getCartCount(user.getId());
            session.setAttribute("cartCount", cartCount);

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
            userResponse.put("cartCount", cartCount);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Login successful.");
            result.put("user", userResponse);

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
