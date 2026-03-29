package com.ecommerce.servlet.auth;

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

@WebServlet("/api/auth/register")
public class RegisterServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            Map<String, Object> body = JsonUtil.parseRequestBody(request);
            String name = (String) body.get("name");
            String email = (String) body.get("email");
            String password = (String) body.get("password");
            String phone = (String) body.get("phone");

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

            User newUser = new User();
            newUser.setName(name);
            newUser.setEmail(email);
            newUser.setPasswordHash(hashedPassword);
            newUser.setPhone(phone != null ? phone : "");
            newUser.setRole("CUSTOMER");
            newUser.setActive(true);

            userDAO.create(newUser);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Registration successful. Please log in.");

            JsonUtil.sendJsonResponse(response, 201, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
