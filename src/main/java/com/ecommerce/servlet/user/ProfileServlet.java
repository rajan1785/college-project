package com.ecommerce.servlet.user;

import com.ecommerce.dao.UserDAO;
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

@WebServlet("/api/user/profile")
public class ProfileServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            HttpSession session = request.getSession();
            User sessionUser = (User) session.getAttribute("user");

            User user = userDAO.findById(sessionUser.getId());
            if (user == null) {
                JsonUtil.sendError(response, 404, "User not found.");
                return;
            }

            session.setAttribute("user", user);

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

            JsonUtil.sendJsonResponse(response, 200, userResponse);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            HttpSession session = request.getSession();
            User sessionUser = (User) session.getAttribute("user");

            Map<String, Object> body = JsonUtil.parseRequestBody(request);

            User user = userDAO.findById(sessionUser.getId());
            if (user == null) {
                JsonUtil.sendError(response, 404, "User not found.");
                return;
            }

            if (body.containsKey("name")) user.setName((String) body.get("name"));
            if (body.containsKey("phone")) user.setPhone((String) body.get("phone"));
            if (body.containsKey("address")) user.setAddress((String) body.get("address"));
            if (body.containsKey("city")) user.setCity((String) body.get("city"));
            if (body.containsKey("state")) user.setState((String) body.get("state"));
            if (body.containsKey("zipCode")) user.setZipCode((String) body.get("zipCode"));

            userDAO.update(user);
            session.setAttribute("user", user);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Profile updated successfully.");

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
